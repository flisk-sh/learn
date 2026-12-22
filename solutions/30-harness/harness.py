"""An agent with rules in a file, a question before it writes, a budget and a log."""
import argparse
import json
import os
import time
from pathlib import Path

from openai import OpenAI

HERE = Path.cwd().resolve()
LOG = Path("transcript.jsonl")
TEXT = {"type": "string"}


def inside(path):
    """The model chooses the path, so never let it leave this folder or read the keys."""
    full = (HERE / path).resolve()
    if not full.is_relative_to(HERE) or full.name.startswith(".env"):
        raise PermissionError(f"{path} is not allowed")
    return full


def list_dir(path="."):
    return "\n".join(sorted(p.name for p in inside(path).iterdir() if not p.name.startswith(".")))


def read_file(path):
    return inside(path).read_text()[:4000]


def write_file(path, text):
    inside(path).write_text(text)
    return f"wrote {path}"


# name: (function, description, arguments, ask a person first?)
TOOLS = {
    "list_dir": (list_dir, "List the files in a folder. Use . for this folder.", {"path": TEXT}, False),
    "read_file": (read_file, "Read a text file.", {"path": TEXT}, False),
    "write_file": (write_file, "Write a text file.", {"path": TEXT, "text": TEXT}, True),
}


def schemas(tools):
    return [
        {"type": "function", "function": {"name": name, "description": about, "parameters": {"type": "object", "properties": arguments, "required": list(arguments)}}}
        for name, (_, about, arguments, _) in tools.items()
    ]


def yes(question):
    try:
        return input(f"{question} [y/n] ").strip().lower() == "y"
    except EOFError:  # nobody is there to answer, so the answer is no
        return False


def log(message, tokens=0):
    with LOG.open("a") as f:
        f.write(json.dumps({"time": time.time(), "tokens": tokens, "message": message}) + "\n")


def run_tool(tools, name, arguments, confirm):
    """Every mistake and every refusal goes back to the model as text."""
    try:
        function, _, known, needs_a_person = tools[name]
        # Models invent extra arguments. Only the ones that the tool has get through.
        chosen = {key: value for key, value in json.loads(arguments or "{}").items() if key in known}
        if needs_a_person and not confirm(f"Run {name}({json.dumps(chosen)})?"):
            return "refused: the user said no"
        return str(function(**chosen))
    except Exception as error:
        return f"error: {type(error).__name__}: {error}"


def run(task, tools=None, confirm=yes, max_turns=8, max_tokens=20_000, system=None, meter=None):
    """Give a dict as meter to get the tokens and the cost of the run in it."""
    tools = tools or TOOLS
    client = OpenAI(base_url=os.environ.get("BASE_URL", "https://openrouter.ai/api/v1"), api_key=os.environ["OPENROUTER_API_KEY"])
    messages = [{"role": "system", "content": system or Path("SYSTEM.md").read_text()}, {"role": "user", "content": task}]
    for message in messages:
        log(message)
    spent, done = 0, []
    for _ in range(max_turns):
        reply = client.chat.completions.create(model=os.environ["MODEL"], messages=messages, tools=schemas(tools))
        spent += reply.usage.total_tokens
        if meter is not None:
            meter["tokens"] = spent
            meter["cost"] = meter.get("cost", 0) + (getattr(reply.usage, "cost", None) or 0)
        message = reply.choices[0].message.model_dump(exclude_none=True)
        messages.append(message)
        log(message, reply.usage.total_tokens)
        calls = message.get("tool_calls") or []
        if not calls:
            return message.get("content", "")
        if spent >= max_tokens:
            return f"Stopped: the budget of {max_tokens} tokens ran out ({spent} used). Tools run so far: {', '.join(done) or 'none'}."
        for call in calls:
            name, arguments = call["function"]["name"], call["function"]["arguments"]
            result = {"role": "tool", "tool_call_id": call["id"], "content": run_tool(tools, name, arguments, confirm)}
            done.append(name)
            messages.append(result)
            log(result)
    return f"Stopped: the limit of {max_turns} turns was reached ({spent} tokens used). Tools run so far: {', '.join(done)}."


if __name__ == "__main__":
    options = argparse.ArgumentParser()
    options.add_argument("task")
    options.add_argument("--max-tokens", type=int, default=20_000)
    options.add_argument("--max-turns", type=int, default=8)
    chosen = options.parse_args()
    print(run(chosen.task, max_turns=chosen.max_turns, max_tokens=chosen.max_tokens))
