"""Find the closest sentences by meaning: search.py "text", or search.py --db "text" to let Postgres do it."""
import sys
from pathlib import Path

import numpy as np
import requests

DB = "postgresql://postgres:learn@localhost:5433/postgres"


def embed(texts, kind):
    # This model was trained with a prefix that says what a text is for.
    reply = requests.post("http://localhost:11434/api/embed", json={"model": "nomic-embed-text", "input": [f"search_{kind}: {t}" for t in texts]}, timeout=120)
    reply.raise_for_status()
    vectors = np.array(reply.json()["embeddings"])
    return vectors / np.linalg.norm(vectors, axis=1, keepdims=True)


def in_memory(sentences, vectors, question):
    scores = vectors @ question  # all have length 1, so this is the cosine similarity
    return [(sentences[i], scores[i]) for i in np.argsort(-scores)[:3]]


def in_postgres(sentences, vectors, question):
    import psycopg

    def text(vector):
        return "[" + ",".join(map(str, vector)) + "]"

    with psycopg.connect(DB) as db:
        db.execute("DROP TABLE IF EXISTS sentences")
        db.execute(f"CREATE TABLE sentences (body text, embedding vector({vectors.shape[1]}))")
        db.cursor().executemany("INSERT INTO sentences VALUES (%s, %s)", [(s, text(v)) for s, v in zip(sentences, vectors)])
        # <=> is the cosine distance: 1 minus the similarity.
        return db.execute("SELECT body, 1 - (embedding <=> %s::vector) FROM sentences ORDER BY 2 DESC LIMIT 3", [text(question)]).fetchall()


sentences = Path("sentences.txt").read_text().splitlines()
vectors, question = embed(sentences, "document"), embed([sys.argv[-1]], "query")[0]
search = in_postgres if "--db" in sys.argv else in_memory
for place, (sentence, score) in enumerate(search(sentences, vectors, question), 1):
    print(f"{place}. {score:.3f} {sentence}")
