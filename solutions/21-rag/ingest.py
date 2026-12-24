"""Cut every page into chunks and store them with their file name: ingest.py docs/"""
import os
import sys
from pathlib import Path

import psycopg
import requests

DB = "postgresql://postgres:learn@localhost:5433/postgres"
WORDS = int(os.environ.get("CHUNK_WORDS", 60))


def embed(texts, kind):
    """One vector per text, as Postgres reads it. kind is document or query: the model was trained with both prefixes."""
    reply = requests.post("http://localhost:11434/api/embed", json={"model": "nomic-embed-text", "input": [f"search_{kind}: {t}" for t in texts]}, timeout=120)
    reply.raise_for_status()
    return [str(vector) for vector in reply.json()["embeddings"]]


def chunks(page):
    """Whole paragraphs, joined until a chunk has about WORDS words. Each one starts with the title of its page."""
    title, *paragraphs = page.strip().split("\n\n")
    parts, current = [], []
    for paragraph in paragraphs:
        if current and len(" ".join([*current, paragraph]).split()) > WORDS:
            parts.append(current)
            current = []
        current.append(paragraph)
    return ["\n\n".join([title, *part]) for part in [*parts, current]]


def main(folder):
    with psycopg.connect(DB) as db:
        db.execute("CREATE EXTENSION IF NOT EXISTS vector")
        db.execute("CREATE TABLE IF NOT EXISTS chunks (file text, body text, embedding vector(768))")
        db.execute("DELETE FROM chunks")  # start again each time, so a second run does not double the rows
        for path in sorted(Path(folder).glob("*.md")):
            parts = chunks(path.read_text())
            db.cursor().executemany("INSERT INTO chunks VALUES (%s, %s, %s)", [(path.name, p, v) for p, v in zip(parts, embed(parts, "document"))])
            print(f"{path.name}: {len(parts)} chunks")
        print(f"{db.execute('SELECT count(*) FROM chunks').fetchone()[0]} rows in total")


if __name__ == "__main__":
    main(sys.argv[1])
