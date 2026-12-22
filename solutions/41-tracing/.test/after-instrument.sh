# Ask Langfuse itself: the model calls must have arrived, with their tokens.
uv run --no-build --with langfuse python - <<'PY'
import time
from langfuse import get_client

for _ in range(24):
    seen = get_client().api.observations.get_many(fields="core,basic,usage,metrics", limit=50).data
    if any(str(row.type).endswith("GENERATION") for row in seen):
        for row in seen:
            print(row.model_dump(exclude_none=True, include={"type", "name", "latency", "usage_details", "total_cost"}))
        break
    time.sleep(5)
else:
    raise SystemExit("no model call arrived in Langfuse")
PY
