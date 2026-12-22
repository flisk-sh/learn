"""Time models on the same prompt: speed.py <model> <model>"""
import json
import sys
from urllib.request import Request, urlopen

RUNS = 3


def ollama(path, body=None):
    request = Request(f"http://localhost:11434/api/{path}", json.dumps(body).encode() if body else None)
    with urlopen(request, timeout=300) as reply:
        return json.load(reply)


for model in sys.argv[1:]:
    tokens = seconds = 0
    for _ in range(RUNS):
        # num_predict is the longest answer. A tiny model can repeat itself for many minutes without it.
        answer = ollama("generate", {"model": model, "prompt": "Write a haiku about parcels", "stream": False, "options": {"num_predict": 100}})
        tokens += answer["eval_count"]
        seconds += answer["eval_duration"] / 1e9
    memory = next(m["size"] for m in ollama("ps")["models"] if m["name"] == model)
    print(f"{model}: {tokens / seconds:.0f} tokens per second, {memory / 1e6:.0f} MB in memory")
    ollama("generate", {"model": model, "keep_alive": 0})  # free the memory: a small machine cannot hold both
