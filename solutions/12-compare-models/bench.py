"""Ask three models the same five things. Then score blind.md in scores.csv and run: bench.py --summary"""
import csv
import json
import os
import random
import sys
import time
from collections import defaultdict
from pathlib import Path

FIELDS = ["id", "model", "prompt", "seconds", "tokens_in", "tokens_out", "cost"]


def models():
    """(where, url, key, model) for one local model and the two hosted ones in HOSTED_MODELS, separated by a comma."""
    hosted = os.environ["HOSTED_MODELS"].split(",")
    url = os.environ.get("BASE_URL", "https://openrouter.ai/api/v1")
    return [("local", "http://localhost:11434/v1", "ollama", os.environ.get("LAB_MODEL", "llama3.2"))] + [
        ("hosted", url, os.environ["OPENROUTER_API_KEY"], m.strip()) for m in hosted
    ]


def bench():
    from openai import OpenAI

    prompts = [json.loads(line)["prompt"] for line in Path("prompts.jsonl").read_text().splitlines()]
    rows, answers = [], []
    for where, url, key, model in models():
        client = OpenAI(base_url=url, api_key=key)
        for number, prompt in enumerate(prompts, 1):
            start = time.time()
            reply = client.chat.completions.create(model=model, messages=[{"role": "user", "content": prompt}], max_tokens=200)
            usage = reply.usage
            row_id = len(rows) + 1
            # OpenRouter puts the price of the call in usage.cost. A local model has none, so it costs 0.
            rows.append([row_id, f"{where}:{model}", number, round(time.time() - start, 1), usage.prompt_tokens, usage.completion_tokens, getattr(usage, "cost", None) or 0])
            answers.append((row_id, prompt, reply.choices[0].message.content))
    with open("results.csv", "w", newline="") as f:
        csv.writer(f).writerows([FIELDS, *rows])
    # You score these without the model's name: mixed up, and only the id says which row it was.
    random.shuffle(answers)
    Path("blind.md").write_text("".join(f"## {i}\n\n**{p}**\n\n{a}\n\n" for i, p, a in answers))
    with open("scores.csv", "w", newline="") as f:
        csv.writer(f).writerows([["id", "score"], *([i, ""] for i, _, _ in answers)])


def summary():
    scores = {row["id"]: row["score"] for row in csv.DictReader(open("scores.csv"))}
    if not all(scores.values()):
        sys.exit("Give every answer in blind.md a score from 1 to 5 in scores.csv first.")
    by_model = defaultdict(list)
    for row in csv.DictReader(open("results.csv")):
        by_model[row["model"]].append(row)
    for model, rows in by_model.items():
        score = sum(int(scores[r["id"]]) for r in rows) / len(rows)
        seconds = sum(float(r["seconds"]) for r in rows) / len(rows)
        print(f"{model}: score {score:.1f}, {seconds:.1f} s, ${sum(float(r['cost']) for r in rows):.6f} in total")


summary() if "--summary" in sys.argv else bench()
