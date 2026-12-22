"""The harness with a memory: assistant.py --customer ana "a message" """
import argparse

import memory
from harness import TEXT, TOOLS, run

RULES = """You talk to one customer of Parcel Desk, a small courier.
You forget everything after this answer. Only the tool remember keeps a fact.
So when the customer tells you a wish or a fact, first call remember, then answer.
Example: the customer writes "Remember that I have a dog". You call remember with the fact "Has a dog".
Use what is known about the customer when you answer. Call recall to look for more.
If nothing is known, say that you do not know."""

options = argparse.ArgumentParser()
options.add_argument("--customer", required=True)
options.add_argument("message")
chosen = options.parse_args()

stored = []


def remember(fact):
    stored.append(fact)
    return memory.remember(chosen.customer, fact)


# The program sets the customer. The model never sees it as an argument, so it cannot ask for somebody else's facts.
tools = {
    "remember": (remember, "Store one fact about this customer.", {"fact": TEXT}, False),
    "recall": (lambda question: memory.recall(chosen.customer, question), "Find what is known about this customer.", {"question": TEXT}, False),
}
# A small model often forgets to look. So the program looks once, before the model says anything.
known = memory.recall(chosen.customer, chosen.message)
print(run(chosen.message, tools=tools, system=f"{RULES}\n\nKnown about this customer:\n{known}"))
# A small model sometimes says "I will remember" and stores nothing. So check what it did, not what it said.
if chosen.message.lower().startswith("remember") and not stored:
    remember(chosen.message)
