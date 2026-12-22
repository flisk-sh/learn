# Parcel Desk refunds

Run these before every commit. The commit hook runs them too.

- `uv run ruff check .`
- `uv run pyright`
- `uv run pytest --cov --cov-fail-under=80`
