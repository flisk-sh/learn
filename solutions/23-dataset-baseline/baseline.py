"""Two numbers to beat, on the same 30 test rows: baseline.py for word counts, baseline.py --llm for a hosted model."""
import json
import os
import sys
from pathlib import Path

LABELS = ["lost", "damaged", "late"]


def load(name):
    rows = [json.loads(line) for line in Path(f"data/{name}.jsonl").read_text().splitlines()]
    return [r["text"] for r in rows], [r["label"] for r in rows]


def classic(texts):
    from sklearn.feature_extraction.text import CountVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.pipeline import make_pipeline

    model = make_pipeline(CountVectorizer(), LogisticRegression(max_iter=1000)).fit(*load("train"))
    return list(model.predict(texts)), 0.0


def llm(texts):
    from openai import OpenAI

    client = OpenAI(base_url=os.environ.get("BASE_URL", "https://openrouter.ai/api/v1"), api_key=os.environ["OPENROUTER_API_KEY"])
    guesses, cost = [], 0.0
    for text in texts:
        rule = "Is this parcel lost, damaged or late? Late means that it arrived after the promised day. Answer with one word."
        reply = client.chat.completions.create(model=os.environ["MODEL"], temperature=0, messages=[{"role": "system", "content": rule}, {"role": "user", "content": text}])
        answer = (reply.choices[0].message.content or "").lower()
        guesses.append(next((label for label in LABELS if label in answer), "none"))
        cost += getattr(reply.usage, "cost", None) or 0
    return guesses, cost


def report(name, truth, guesses, cost):
    right = sum(t == g for t, g in zip(truth, guesses))
    print(f"{name}: accuracy {right / len(truth):.2f} on {len(truth)} rows, ${cost:.6f}")
    print(f"{'true / guessed':>15}" + "".join(f"{label:>9}" for label in LABELS))
    for t in LABELS:
        print(f"{t:>15}" + "".join(f"{sum(a == t and b == g for a, b in zip(truth, guesses)):>9}" for g in LABELS))


if __name__ == "__main__":
    texts, truth = load("test")
    name, method = ("hosted model", llm) if "--llm" in sys.argv else ("word counts", classic)
    report(name, truth, *method(texts))
