"""Let a model improve a prompt, and trust only held-back data: improve.py --baseline, then --propose, then --decide"""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from openai import OpenAI

DECISIONS = ["pay", "person", "refuse"]
CURRENT, CANDIDATE, SCORES, LOG = Path("prompts/current.md"), Path("prompts/candidate.md"), Path("baseline.json"), Path("improver.log")
client = OpenAI(base_url=os.environ.get("BASE_URL", "https://openrouter.ai/api/v1"), api_key=os.environ["OPENROUTER_API_KEY"])


def call(messages, shape):
    schema = {"type": "object", "properties": shape, "required": list(shape)}
    messages = [*messages[:-1], {**messages[-1], "content": f"{messages[-1]['content']}\nAnswer with JSON: {json.dumps(schema)}"}]
    reply = client.chat.completions.create(model=os.environ["MODEL"], messages=messages, response_format={"type": "json_schema", "json_schema": {"name": "answer", "schema": schema}})
    return json.loads(reply.choices[0].message.content)


def load(name):
    return [json.loads(line) for line in Path(f"{name}.jsonl").read_text().splitlines()]


def decide(prompt, rows):
    def one(row):
        return call([{"role": "system", "content": prompt}, {"role": "user", "content": row["claim"]}], {"decision": {"type": "string", "enum": DECISIONS}})["decision"]

    with ThreadPoolExecutor(4) as pool:
        return list(pool.map(one, rows))


def score(prompt, rows):
    return sum(guess == row["decision"] for guess, row in zip(decide(prompt, rows), rows)) / len(rows)


def three_scores(prompt):
    return [score(prompt, load("heldout")) for _ in range(3)]


def baseline():
    scores = three_scores(CURRENT.read_text())
    SCORES.write_text(json.dumps(scores))
    print(f"current prompt: {scores}, spread {max(scores) - min(scores):.2f}")


def propose():
    """The improver sees the 40 examples in dev.jsonl and nothing else. Every word it gets is in the log."""
    prompt, rows = CURRENT.read_text(), load("dev")
    failures = [f"- {row['claim']}\n  it said {guess}, right is {row['decision']}" for row, guess in zip(rows, decide(prompt, rows)) if guess != row["decision"]]
    task = f"This prompt makes mistakes:\n\n{prompt}\n\nMistakes:\n" + "\n".join(failures[:20])
    task += "\n\nWork out the rules behind the right answers. Write a better prompt that states them, and say in one sentence what you changed."
    answer = call([{"role": "user", "content": task}], {"change": {"type": "string"}, "prompt": {"type": "string"}})
    with LOG.open("a") as log:
        log.write(json.dumps({"sent": task, "answer": answer}) + "\n")
    CANDIDATE.write_text(answer["prompt"])
    print(f"{len(failures)} mistakes in {len(rows)}. Change: {answer['change']}")


def verdict():
    before, after = json.loads(SCORES.read_text()), three_scores(CANDIDATE.read_text())
    gain, noise = (sum(after) - sum(before)) / 3, max(before) - min(before)
    print(f"{'ACCEPT' if gain > noise else 'REJECT'}: {sum(before) / 3:.2f} before, {sum(after) / 3:.2f} after, noise {noise:.2f}")


{"--baseline": baseline, "--propose": propose, "--decide": verdict}[sys.argv[1]]()
