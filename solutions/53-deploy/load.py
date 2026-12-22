"""Send questions and work out what one costs: load.py --n 50"""
import argparse
import os
import time
from concurrent.futures import ThreadPoolExecutor

import requests

options = argparse.ArgumentParser()
options.add_argument("--n", type=int, default=50)
count = options.parse_args().n
# Dollars per million tokens. Used only when the provider does not report a price, as with a model of your own.
PRICE = float(os.environ.get("PRICE", 0))


def ask(_):
    reply = requests.post("http://localhost:8080/ask", json={"question": "In one sentence: what are your rules?"}, timeout=240)
    return reply.json() if reply.ok else None


start = time.time()
with ThreadPoolExecutor(4) as pool:
    answers = [answer for answer in pool.map(ask, range(count)) if answer]
if not answers:
    raise SystemExit("no request was answered: look at docker logs pd")
seconds = sum(a["seconds"] for a in answers) / len(answers)
tokens = sum(a["tokens"] for a in answers) / len(answers)
cost = sum(a["cost"] or a["tokens"] * PRICE / 1_000_000 for a in answers) / len(answers)
print(f"{len(answers)} of {count} answered in {time.time() - start:.0f} s")
print(f"average: {seconds:.1f} s, {tokens:.0f} tokens, ${cost:.6f}")
print(f"1,000 requests a day cost ${cost * 30_000:.2f} a month")
