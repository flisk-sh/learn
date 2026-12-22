grep -E '^[0-9]\. ' "$OUTPUT" > memory.out
test "$(wc -l < memory.out)" -eq 3 && ! grep -q crushed memory.out && test "$(grep -cE 'damaged|broken|squashed|flattened|crack' memory.out)" -eq 3
