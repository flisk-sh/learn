"""Grade decisions with a model and compare it with your own grades: judge.py labels.csv [--kappa]"""
import csv
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from openai import OpenAI
from sklearn.metrics import cohen_kappa_score, confusion_matrix, precision_score, recall_score

PROMPT = Path("JUDGE.md").read_text()
# "expected" comes first, so the model works out the answer before it gives a verdict.
SHAPE = {
    "type": "object",
    "properties": {"expected": {"type": "string", "enum": ["refuse", "person", "pay"]}, "verdict": {"type": "string", "enum": ["right", "wrong"]}},
    "required": ["expected", "verdict"],
}
client = OpenAI(base_url=os.environ.get("BASE_URL", "https://openrouter.ai/api/v1"), api_key=os.environ["OPENROUTER_API_KEY"])


def judge(row):
    reply = client.chat.completions.create(
        model=os.environ["MODEL"],
        temperature=0,
        messages=[
            {"role": "system", "content": f"{PROMPT}\nAnswer with JSON: {json.dumps(SHAPE)}"},
            {"role": "user", "content": f"Claim: {row['claim']}\nDecision that was made: {row['decision']}"},
        ],
        response_format={"type": "json_schema", "json_schema": {"name": "verdict", "schema": SHAPE}},
    )
    return json.loads(reply.choices[0].message.content)["verdict"]


rows = list(csv.DictReader(open("labels.csv")))
mine = [row["grade"] for row in rows]
with ThreadPoolExecutor(4) as pool:
    judged = list(pool.map(judge, rows))

if "--kappa" in sys.argv:
    print(f"agreement: {sum(a == b for a, b in zip(mine, judged)) / len(rows):.2f}")
    print(f"kappa: {cohen_kappa_score(mine, judged):.2f}")
    for row, verdict in zip(rows, judged):
        if verdict != row["grade"]:
            print(f"you said {row['grade']}, the judge said {verdict}: {row['claim']} -> {row['decision']}")
else:
    # What matters is catching wrong decisions, so "wrong" is the class that we look for.
    table = confusion_matrix(mine, judged, labels=["right", "wrong"])
    print(f"{'you / judge':>12}{'right':>7}{'wrong':>7}")
    for name, line in zip(["right", "wrong"], table):
        print(f"{name:>12}{line[0]:>7}{line[1]:>7}")
    print(f"precision {precision_score(mine, judged, pos_label='wrong', zero_division=0):.2f}, recall {recall_score(mine, judged, pos_label='wrong', zero_division=0):.2f}")
