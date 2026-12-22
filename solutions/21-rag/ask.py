"""Answer from our own pages, and name the page: ask.py "a question" """
import json
import os
import sys

import psycopg
from openai import OpenAI

from ingest import DB, embed

RULES = """Answer the question only with the pages below. If they do not answer it, set file to null.
Otherwise set file to the page that holds the answer."""


def closest(question, limit=4):
    with psycopg.connect(DB) as db:
        return db.execute("SELECT file, body FROM chunks ORDER BY embedding <=> %s::vector LIMIT %s", [embed([question], "query")[0], limit]).fetchall()


def ask(question):
    found = closest(question)
    files = sorted({file for file, _ in found})
    # The model can only name a page that we really gave it, or none.
    shape = {
        "type": "object",
        "properties": {"answer": {"type": "string"}, "file": {"anyOf": [{"type": "string", "enum": files}, {"type": "null"}]}},
        "required": ["answer", "file"],
    }
    pages = "\n\n".join(f"--- {file}\n{body}" for file, body in found)
    client = OpenAI(base_url=os.environ.get("BASE_URL", "https://openrouter.ai/api/v1"), api_key=os.environ["OPENROUTER_API_KEY"])
    reply = client.chat.completions.create(
        model=os.environ["MODEL"],
        temperature=0,
        messages=[{"role": "system", "content": f"{RULES}\nAnswer with JSON: {json.dumps(shape)}\n\n{pages}"}, {"role": "user", "content": question}],
        response_format={"type": "json_schema", "json_schema": {"name": "answer", "schema": shape}},
    )
    return json.loads(reply.choices[0].message.content), files


if __name__ == "__main__":
    result, files = ask(sys.argv[1])
    print(f"{result['answer']}\nSource: {result['file']}" if result["file"] else "The documents do not cover this.")
    print(f"(looked in {', '.join(files)})")
