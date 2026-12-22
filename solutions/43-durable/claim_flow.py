"""A claim that survives a restart: claim_flow.py start --thread t1 --amount 250, then claim_flow.py resume --thread t1 --approve"""
import argparse
from typing import TypedDict

import psycopg
from langgraph.checkpoint.postgres import PostgresSaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

DB = "postgresql://postgres:learn@localhost:5433/postgres"
LIMIT = 100


class Claim(TypedDict, total=False):
    thread: str
    amount: float
    decision: str


def intake(claim):
    if claim["amount"] <= 0:
        raise ValueError("the amount must be more than 0")
    return {}


def decide(claim):
    return {"decision": "pay" if claim["amount"] <= LIMIT else "ask a person"}


def approve(claim):
    if claim["decision"] == "pay":
        return {}
    # The run stops here and its state stays in Postgres. resume gives interrupt() its value, days later if need be.
    return {"decision": "pay" if interrupt(f"approve {claim['amount']} euros?") else "refused"}


def pay(claim):
    if claim["decision"] == "pay":
        with psycopg.connect(DB) as db:
            # The thread is the key, so a second try changes nothing. This is what makes it pay once.
            db.execute("INSERT INTO payments VALUES (%s, %s) ON CONFLICT DO NOTHING", (claim["thread"], claim["amount"]))
    return {}


def build(saver):
    graph = StateGraph(Claim)
    steps = [intake, decide, approve, pay]
    for step in steps:
        graph.add_node(step.__name__, step)
    names = [START, *(step.__name__ for step in steps), END]
    for before, after in zip(names, names[1:]):
        graph.add_edge(before, after)
    return graph.compile(checkpointer=saver)


options = argparse.ArgumentParser()
options.add_argument("command", choices=["start", "resume"])
options.add_argument("--thread", required=True)
options.add_argument("--amount", type=float, default=0)
options.add_argument("--approve", action="store_true")
chosen = options.parse_args()

with psycopg.connect(DB) as db:
    db.execute("CREATE TABLE IF NOT EXISTS payments (thread text PRIMARY KEY, amount numeric)")

with PostgresSaver.from_conn_string(DB) as saver:
    saver.setup()
    flow, config = build(saver), {"configurable": {"thread_id": chosen.thread}}
    if chosen.command == "start":
        flow.invoke({"thread": chosen.thread, "amount": chosen.amount}, config)
    elif flow.get_state(config).next:
        flow.invoke(Command(resume=chosen.approve), config)
    else:
        print("Nothing to resume: this claim is finished.")
    state = flow.get_state(config)

with psycopg.connect(DB) as db:
    paid = db.execute("SELECT count(*) FROM payments WHERE thread = %s", [chosen.thread]).fetchone()[0]
status = "waiting for approval" if state.next else state.values["decision"]
print(f"{chosen.thread}: {status}, payments: {paid}")
