import pytest

from refunds import decide


@pytest.mark.parametrize(
    ("amount", "has_photo", "expected"),
    [(20, True, "pay"), (100, True, "pay"), (101, True, "ask a person"), (20, False, "ask for a photo")],
)
def test_decide(amount: float, has_photo: bool, expected: str) -> None:
    assert decide(amount, has_photo) == expected


def test_an_amount_of_zero_is_an_error() -> None:
    with pytest.raises(ValueError, match="more than 0"):
        decide(0, True)
