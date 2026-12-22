uv run --no-build --with requests --with "psycopg[binary]" ingest.py docs/ > again.out
test "$(grep 'rows in total' "$OUTPUT")" = "$(grep 'rows in total' again.out)"
