grep -q "exit 0" "$OUTPUT" || exit 1
# A model that never answers with a valid claim: asked twice, then a failure.
uv run --no-build --with pydantic python - <<'PY'
import extract
asked = []
extract.extract.__defaults__ = (lambda messages: asked.append(1) or '{"reason": "stolen"}',)
assert extract.main("samples/") == 1 and len(asked) == 20
PY
