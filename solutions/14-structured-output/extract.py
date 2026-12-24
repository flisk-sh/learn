"""Turn emails into claims: extract.py samples/"""
import json
import os
import sys
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field, ValidationError


class Claim(BaseModel):
    parcel_id: str | None = Field(description="Such as P-101. null when the email has none.")
    reason: Literal["lost", "damaged", "late"]
    amount: float = Field(gt=0, description="What the customer asks for, as a number.")
    currency: str = Field(description="Three letters, such as EUR.")


SYSTEM = f"Read the email and answer with JSON only, in this schema. Never invent a parcel id.\n{json.dumps(Claim.model_json_schema())}"


def ask(messages):
    from openai import OpenAI

    client = OpenAI(base_url=os.environ.get("BASE_URL", "https://openrouter.ai/api/v1"), api_key=os.environ["OPENROUTER_API_KEY"])
    shape = {"type": "json_schema", "json_schema": {"name": "claim", "schema": Claim.model_json_schema()}}
    reply = client.chat.completions.create(model=os.environ["MODEL"], messages=messages, response_format=shape, temperature=0)
    return reply.choices[0].message.content or ""


def extract(email, ask=ask):
    messages = [{"role": "system", "content": SYSTEM}, {"role": "user", "content": email}]
    answer = ask(messages)
    try:
        return Claim.model_validate_json(answer)
    except ValidationError as error:
        # One more chance, with the exact mistake. A second failure goes up to the caller.
        messages += [{"role": "assistant", "content": answer}, {"role": "user", "content": f"That is not valid. Fix it:\n{error}"}]
        return Claim.model_validate_json(ask(messages))


def main(folder):
    failed = 0
    for path in sorted(Path(folder).glob("*.txt")):
        try:
            print(extract(path.read_text()).model_dump_json())
        except ValidationError as error:
            failed += 1
            print(f"{path.name}: gave up: {error}", file=sys.stderr)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
