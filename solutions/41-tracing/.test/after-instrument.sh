for _ in $(seq 24); do
  curl -s -u "$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY" "$LANGFUSE_HOST/api/public/observations?limit=20" > seen.json
  grep -q '"type":"GENERATION"' seen.json && python3 -c 'import json
for o in json.load(open("seen.json"))["data"]: print(o["type"], o["name"], o.get("latency"), (o.get("usage") or {}).get("total"))' && exit 0
  sleep 5
done
cat seen.json; exit 1
