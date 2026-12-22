"""The harness with a memory: assistant.py --customer ana "a message" """
import argparse

import memory
from harness import TEXT, TOOLS, run

RULES = """You talk to one customer of Parcel Desk, a small courier.
When the customer tells you a wish or a fact about themselves, call remember.
Before you answer a question about the customer or their deliveries, call recall.
If recall finds nothing, say that you do not know."""

options = argparse.ArgumentParser()
options.add_argument("--customer", required=True)
options.add_argument("message")
chosen = options.parse_args()

# The program sets the customer. The model never sees it as an argument, so it cannot ask for somebody else's facts.
tools = {
    "remember": (lambda fact: memory.remember(chosen.customer, fact), "Store one fact about this customer.", {"fact": TEXT}, False),
    "recall": (lambda question: memory.recall(chosen.customer, question), "Find what is known about this customer.", {"question": TEXT}, False),
}
print(run(chosen.message, tools=tools, system=RULES))
