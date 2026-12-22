"""Turn the rows of lab 23 into chat lines: the email in, the label out."""
import json
from pathlib import Path

RULE = "Is this parcel lost, damaged or late? Answer with one word."

if __name__ == "__main__":
    for name in ["train", "valid"]:
        rows = [json.loads(line) for line in Path(f"data/{name}.jsonl").read_text().splitlines()]
        lines = [{"messages": [{"role": "user", "content": f"{RULE}\n\n{r['text']}"}, {"role": "assistant", "content": r["label"]}]} for r in rows]
        Path(f"data/{name}.chat.jsonl").write_text("".join(json.dumps(line) + "\n" for line in lines))
