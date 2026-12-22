import gateway


def test_allow_everyone_can_look_up_a_parcel():
    assert gateway.call("ana", "support", "lookup_parcel", parcel="P1") == {"decision": "allow", "result": "P1: out for delivery"}


def test_deny_support_cannot_pay():
    assert gateway.call("ana", "support", "refund", amount=500)["decision"] == "deny"


def test_ask_a_refund_over_100_needs_a_person():
    assert gateway.call("li", "finance", "refund", amount=101) == {"decision": "ask", "result": None}
    assert gateway.call("li", "finance", "refund", amount=100)["decision"] == "allow"


def test_unknown_tool_is_denied():
    assert gateway.call("li", "finance", "delete_customer", name="ben") == {"decision": "deny", "result": None}
