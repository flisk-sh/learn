grep -q "t1: pay, payments: 1" "$OUTPUT" || exit 1
uv run --no-build --with langgraph --with langgraph-checkpoint-postgres --with "psycopg[binary]" claim_flow.py resume --thread t1 --approve | grep -q "t1: pay, payments: 1"
