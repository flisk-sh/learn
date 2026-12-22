# The answer must use the fact. When it does not, show what the model did.
grep -qiE "6 ?(:00)? ?p\.?m|18:00|after (6|six)" "$OUTPUT" || { cat transcript.jsonl; exit 1; }
