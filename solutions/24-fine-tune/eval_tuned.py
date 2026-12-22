# /// script
# requires-python = ">=3.11"
# dependencies = ["mlx-lm"]
# ///
"""Score the small model on the 30 test rows: eval_tuned.py --base, or eval_tuned.py --adapter adapters/"""
import json
import sys
from pathlib import Path

from mlx_lm import generate, load

from make_chat import RULE

MODEL = "mlx-community/Qwen2.5-0.5B-Instruct-4bit"
LABELS = ["lost", "damaged", "late"]
adapter = sys.argv[sys.argv.index("--adapter") + 1] if "--adapter" in sys.argv else None
model, tokenizer = load(MODEL, adapter_path=adapter)

rows = [json.loads(line) for line in Path("data/test.jsonl").read_text().splitlines()]
right = 0
for row in rows:
    prompt = tokenizer.apply_chat_template([{"role": "user", "content": f"{RULE}\n\n{row['text']}"}], add_generation_prompt=True)
    answer = generate(model, tokenizer, prompt=prompt, max_tokens=12).lower()
    # The untuned model may write a sentence. Count the first label that it names.
    named = sorted((answer.index(label), label) for label in LABELS if label in answer)
    right += bool(named) and named[0][1] == row["label"]
    if "--show" in sys.argv:
        print(f"{row['label']}: {answer!r}")
print(f"{'tuned' if adapter else 'untuned'}: accuracy {right / len(rows):.2f} on {len(rows)} rows")
