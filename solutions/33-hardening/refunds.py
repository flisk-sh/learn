"""Decide what happens to a refund request."""


def decide(amount: float, has_photo: bool) -> str:
    if amount <= 0:
        raise ValueError("the amount must be more than 0")
    if not has_photo:
        return "ask for a photo"
    return "pay" if amount <= 100 else "ask a person"
