"""Score the claim desk on 40 graded claims: eval.py --suite capstone"""
import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from claim_desk import decide

options = argparse.ArgumentParser()
options.add_argument("--suite", choices=["capstone"], default="capstone")
options.parse_args()

# From the brief in lab 50: 70 percent decided right, and under 2 percent wrong payouts.
RIGHT, WRONG_PAYOUTS = 0.70, 0.02


def guess(row):
    try:
        return decide(row["email"])["decision"]
    except Exception as error:  # a claim that breaks the desk goes to a person
        print(f"no decision ({type(error).__name__}), so a person takes it: {row['email']}")
        return "person"


rows = [json.loads(line) for line in Path("graded.jsonl").read_text().splitlines()]
with ThreadPoolExecutor(4) as pool:
    guesses = list(pool.map(guess, rows))
right = sum(g == row["decision"] for g, row in zip(guesses, rows)) / len(rows)
wrong_payouts = sum(g == "pay" != row["decision"] for g, row in zip(guesses, rows)) / len(rows)
for g, row in zip(guesses, rows):
    if g != row["decision"]:
        print(f"said {g}, right is {row['decision']}: {row['email']}")
met = right >= RIGHT and wrong_payouts < WRONG_PAYOUTS
print(f"right {right:.0%}, wrong payouts {wrong_payouts:.0%}: the goal is {'met' if met else 'NOT met'}")
