grep -Eq "^(pay|person|refuse): .* because of .*\.md" "$OUTPUT"
# The rules about money, without a model: a large claim waits, and approving it twice pays once.
uv run --no-build --with openai --with pydantic python - <<'PY'
import claim_desk
claim = {"parcel": "P-1", "amount": 380.0, "decision": "person", "page": "damage.md", "reason": "x"}
assert claim_desk.settle("t", claim) == 0
assert claim_desk.settle("t", claim, approved=True) == 1
assert claim_desk.settle("t", claim, approved=True) == 1
PY
