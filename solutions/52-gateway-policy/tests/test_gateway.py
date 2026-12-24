import json

import gateway


def test_a_tool_runs_only_when_the_gateway_allows_it(monkeypatch):
    ran = []
    monkeypatch.setitem(gateway._TOOLS, "refund", lambda amount: ran.append(amount))
    gateway.call("ana", "support", "refund", amount=20)
    assert ran == []
    gateway.call("li", "finance", "refund", amount=20)
    assert ran == [20]


def test_the_module_offers_no_other_way_to_a_tool():
    public = {n for n, v in vars(gateway).items() if callable(v) and not n.startswith("_") and getattr(v, "__module__", "") == "gateway"}
    assert public == {"call", "decide"}


def test_every_call_is_written_down():
    gateway.call("ana", "support", "refund", amount=5)
    last = json.loads(gateway.AUDIT.read_text().splitlines()[-1])
    assert last == {"who": "ana", "tool": "refund", "decision": "deny", "rule": "support-cannot-pay"}
