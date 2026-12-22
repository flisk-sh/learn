"""An agent in one file. --once stops after one tool, --trace prints every step."""
import json
import os
import sys
from pathlib import Path

from openai import OpenAI

MAX_TURNS = 8
HERE = Path.cwd().resolve()
client = OpenAI(base_url=os.environ.get("BASE_URL", "https://openrouter.ai/api/v1"), api_key=os.environ["OPENROUTER_API_KEY"])


def inside(path):
    """The model chooses the path, so never let it leave this folder."""
    full = (HERE / path).resolve()
    if not full.is_relative_to(HERE):
        raise PermissionError(f"{path} is outside this folder")
    return full


def list_dir(path="."):
    return "\n".join(sorted(p.name + ("/" if p.is_dir() else "") for p in inside(path).iterdir() if not p.name.startswith(".")))


def read_file(path):
    text = inside(path).read_text()
    return f"{len(text.splitlines())} lines\n{text[:4000]}"


TOOLS = {"list_dir": list_dir, "read_file": read_file}


def schema(name, description):
    path = {"type": "string", "description": "A path inside this folder. Use . for the folder itself."}
    return {"type": "function", "function": {"name": name, "description": description, "parameters": {"type": "object", "properties": {"path": path}, "required": ["path"]}}}


SCHEMAS = [schema("list_dir", "List the files in a folder."), schema("read_file", "Read a text file. The first line says how many lines it has.")]


def run_tool(call):
    # Every mistake goes back to the model as text, so that it can try something else.
    try:
        return TOOLS[call.function.name](**json.loads(call.function.arguments or "{}"))
    except Exception as error:
        return f"error: {type(error).__name__}: {error}"


def agent(question, once=False, trace=False):
    messages = [{"role": "system", "content": "Use the tools to look at the files. Never guess."}, {"role": "user", "content": question}]
    step = 0
    for turn in range(MAX_TURNS):
        # With --once the model gets its tools for the first turn only, so the second turn has to be the answer.
        tools = {} if once and turn else {"tools": SCHEMAS}
        reply = client.chat.completions.create(model=os.environ["MODEL"], messages=messages, **tools)
        message = reply.choices[0].message
        calls = message.tool_calls or []
        step += 1
        if trace:
            print(f"{step}. model, {', '.join(c.function.name for c in calls) or 'answer'}, {reply.usage.total_tokens} tokens")
        if not calls:
            return message.content
        messages.append(message.model_dump(exclude_none=True))
        for call in calls:
            result = run_tool(call)
            step += 1
            if trace or once:
                print(f"{step}. tool, {call.function.name}({call.function.arguments}), {result.splitlines()[0] if result else 'empty'}")
            messages.append({"role": "tool", "tool_call_id": call.id, "content": result})
    return f"Stopped after {MAX_TURNS} turns without an answer."


flags = {a for a in sys.argv[1:] if a.startswith("--")}
question = next(a for a in sys.argv[1:] if not a.startswith("--"))
print(agent(question, once="--once" in flags, trace="--trace" in flags))
