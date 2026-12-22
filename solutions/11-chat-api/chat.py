"""Talk to a model: chat.py "a question", or chat.py --chat for a conversation."""
import os
import sys

from openai import OpenAI

client = OpenAI(base_url=os.environ.get("BASE_URL", "https://openrouter.ai/api/v1"), api_key=os.environ["OPENROUTER_API_KEY"])
MODEL = os.environ["MODEL"]
SYSTEM = {"role": "system", "content": "You answer in at most three short sentences."}
# Dollars per million tokens, in and out. Copy your model's prices from its page; a free model costs 0.
PRICE = (float(os.environ.get("PRICE_IN", 0)), float(os.environ.get("PRICE_OUT", 0)))
# An example of a paid price, to compare with. Replace it with the prices of a paid model that you name.
PAID = ("a model at $3 in and $15 out", (3, 15))


def cost(usage, price):
    return (usage.prompt_tokens * price[0] + usage.completion_tokens * price[1]) / 1_000_000


def ask(messages):
    reply = client.chat.completions.create(model=MODEL, messages=messages)
    text, usage = reply.choices[0].message.content, reply.usage
    print(text)
    print(f"tokens: {usage.prompt_tokens} prompt, {usage.completion_tokens} completion")
    print(f"cost: ${cost(usage, PRICE):.6f} (with {PAID[0]}: ${cost(usage, PAID[1]):.6f})")
    return text


if sys.argv[1:] == ["--chat"]:
    messages = [SYSTEM]
    for line in sys.stdin:  # one line is one turn; Ctrl+D ends the chat
        messages.append({"role": "user", "content": line.strip()})
        # The model remembers nothing, so every turn sends the whole list again.
        messages.append({"role": "assistant", "content": ask(messages)})
else:
    ask([SYSTEM, {"role": "user", "content": sys.argv[1]}])
