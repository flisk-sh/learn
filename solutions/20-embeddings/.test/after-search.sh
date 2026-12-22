grep -E '^[0-9]\. ' "$OUTPUT" > memory.out; test "$(wc -l < memory.out)" -eq 3 && ! grep -q crushed memory.out
