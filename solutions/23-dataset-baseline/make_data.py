"""Write 300 made-up claim emails with a label, and split them. Replace this with real emails when you have them."""
import itertools
import json
import random
from pathlib import Path

ITEMS = ["lamp", "book", "phone", "vase", "jacket", "keyboard", "guitar", "mirror", "teapot", "camera"]
TEXTS = {
    "lost": [
        "My {item} never arrived and nobody can find it.",
        "The driver says he left the {item} at the door, but there is nothing here.",
        "It has been three weeks. Where is my {item}? I think it is gone.",
        "Tracking for the {item} stopped in the depot and never moved again.",
        "You sent my {item} to the wrong city and now it has disappeared.",
    ],
    "damaged": [
        "The {item} arrived broken.",
        "I opened the box and the {item} was in pieces.",
        "The parcel was wet and the {item} is ruined.",
        "There is a deep scratch on the {item}, the box had a hole in it.",
        "My {item} came on time, but it does not work after the fall.",
    ],
    "late": [
        "The {item} came six days after the date you promised.",
        "I paid for express and the {item} arrived a week later.",
        "The {item} is here now, but the birthday was on Monday.",
        "Again a delay! I got the {item} on Friday and not on Tuesday.",
        "I had to buy another {item}, because yours took too long.",
    ],
}
ENDINGS = ["Please refund me.", "What can you do about this?"]

rows = [
    {"text": f"{text.format(item=item)} {ending}", "label": label}
    for label, texts in TEXTS.items()
    for text, item, ending in itertools.product(texts, ITEMS, ENDINGS)
]
random.Random(7).shuffle(rows)  # a fixed seed: the same split every time
data = Path("data")
data.mkdir(exist_ok=True)
for name, part in {"all": rows, "train": rows[:240], "valid": rows[240:270], "test": rows[270:]}.items():
    (data / f"{name}.jsonl").write_text("".join(json.dumps(r) + "\n" for r in part))
