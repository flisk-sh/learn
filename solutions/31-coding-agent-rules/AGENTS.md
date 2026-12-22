# Parcel Desk

A small Python service that answers questions about parcels and claims.

## Commands

- Test: `uv run pytest -q`
- Lint: `uv run ruff check .`

## Rules

1. Show a plan that names the files before you edit.
2. Every change comes with a test that fails without it.
3. Never read or print `.env`.

## Known traps

- Amounts are in cents, not euros. `refund(100)` pays back 1 euro.
- The tests need no network. If one asks for a key, the test is wrong.
