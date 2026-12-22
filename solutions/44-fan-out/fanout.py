"""Work through a folder of claims, a few at a time: fanout.py claims/ --max 4 [--chaos 0.2] [--summary]"""
import argparse
import json
import os
import random
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from openai import OpenAI

from extract import SYSTEM, Claim

TRIES = 3
options = argparse.ArgumentParser()
options.add_argument("folder")
options.add_argument("--max", type=int, default=4)
options.add_argument("--chaos", type=float, default=0, help="the share of calls that fail on purpose")
options.add_argument("--summary", action="store_true")
chosen = options.parse_args()

client = OpenAI(base_url=os.environ.get("BASE_URL", "https://openrouter.ai/api/v1"), api_key=os.environ["OPENROUTER_API_KEY"], max_retries=0)
lock, in_flight = threading.Lock(), 0


def call(email):
    """One request. Returns the claim and what it cost, or raises."""
    if random.random() < chosen.chaos:
        raise ConnectionError("failed on purpose")
    shape = {"type": "json_schema", "json_schema": {"name": "claim", "schema": Claim.model_json_schema()}}
    messages = [{"role": "system", "content": SYSTEM}, {"role": "user", "content": email}]
    reply = client.chat.completions.create(model=os.environ["MODEL"], messages=messages, response_format=shape)
    return Claim.model_validate_json(reply.choices[0].message.content or ""), getattr(reply.usage, "cost", None) or 0


def work(path):
    """Never raises: a claim always comes back as done or failed, so none is lost."""
    global in_flight
    with lock:
        in_flight += 1
        print(f"start {path.stem} ({in_flight} in flight)")
    result = {"id": path.stem, "status": "failed", "tries": 0, "cost": 0}
    for number in range(1, TRIES + 1):
        result["tries"] = number
        try:
            claim, result["cost"] = call(path.read_text())
            result |= {"status": "done", "claim": claim.model_dump()}
            break
        except Exception as error:
            result["error"] = type(error).__name__
            if number < TRIES:
                time.sleep(2 ** (number - 1) + random.random())  # about 1 second, then about 2
    with lock:
        in_flight -= 1
    return result


started = time.time()
# The size of the pool is the cap: there are never more than --max claims at work.
with ThreadPoolExecutor(chosen.max) as pool:
    results = list(pool.map(work, sorted(Path(chosen.folder).glob("*.txt"))))

failed = [r["id"] for r in results if r["status"] == "failed"]
done = len(results) - len(failed)
if chosen.summary:
    retried = sum(r["tries"] > 1 for r in results)
    print(f"done {done}, retried {retried}, failed {len(failed)}, cost ${sum(r['cost'] for r in results):.6f}")
    print(f"failed for good: {', '.join(failed) or 'none'}")
else:
    for r in results:
        print(json.dumps(r))
    print(f"{done} done + {len(failed)} failed = {len(results)} claims in {time.time() - started:.1f} s")
