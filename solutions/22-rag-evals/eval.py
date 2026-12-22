"""How often does the search find the right page? eval.py evalset.jsonl [--label after]"""
import json
import sys
from pathlib import Path

import psycopg

from ingest import DB, embed

# Only a file in this folder, whatever path was typed.
evalset = next(path for path in Path().glob("*.jsonl") if path.name == sys.argv[1])
rows = [json.loads(line) for line in evalset.read_text().splitlines()]
label = sys.argv[sys.argv.index("--label") + 1] if "--label" in sys.argv else "before"
found, ranks = 0, 0.0
with psycopg.connect(DB) as db:
    for row, vector in zip(rows, embed([r["question"] for r in rows], "query")):
        files = [f for (f,) in db.execute("SELECT file FROM chunks ORDER BY embedding <=> %s::vector LIMIT 4", [vector])]
        if row["file"] in files:
            found += 1
            ranks += 1 / (files.index(row["file"]) + 1)
        else:
            print(f"missed: {row['question']} (in {row['file']}, got {', '.join(files)})")
print(f"{label}: recall@4 {found / len(rows):.2f}, mean reciprocal rank {ranks / len(rows):.3f}")
