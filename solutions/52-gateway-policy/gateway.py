"""One door for every tool: call() decides from policy.yaml, writes the decision down, and only then runs the tool."""
import json
from pathlib import Path

import yaml

HERE = Path(__file__).parent
RULES = yaml.safe_load((HERE / "policy.yaml").read_text())
AUDIT = HERE / "audit.jsonl"

# The names start with an underscore because nothing outside this file should use them.
_TOOLS = {
    "lookup_parcel": lambda parcel: f"{parcel}: out for delivery",
    "refund": lambda amount: f"refunded {amount}",
}


def decide(role, tool, args):
    for rule in RULES:
        if rule["tool"] != tool or rule.get("role", role) != role:
            continue
        if "over" in rule and args.get("amount", 0) <= rule["over"]:
            continue
        return rule["decision"], rule["name"]
    return "deny", "no-rule"


def call(who, role, tool, **args):
    decision, rule = decide(role, tool, args)
    with AUDIT.open("a") as log:
        log.write(json.dumps({"who": who, "tool": tool, "decision": decision, "rule": rule}) + "\n")
    return {"decision": decision, "result": _TOOLS[tool](**args) if decision == "allow" else None}
