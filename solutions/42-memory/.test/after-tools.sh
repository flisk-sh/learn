# The memory itself, without a model: a fact comes back for its customer and for nobody else.
uv run --no-build --with qdrant-client --with requests python - <<'PY'
import memory
memory.remember("test-a", "Wants the parcel left with the neighbour")
assert "neighbour" in memory.recall("test-a", "Where do I leave the parcel?")
assert "nothing is known" in memory.recall("test-b", "Where do I leave the parcel?")
PY
# The model really stored it, and did not only say so.
uv run --no-build --with qdrant-client --with requests python -c 'import memory; assert "6" in memory.recall("ana", "When should you deliver?")' || { cat transcript.jsonl; exit 1; }
