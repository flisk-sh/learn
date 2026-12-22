grep -q "= 20 claims" "$OUTPUT" && grep -q "(4 in flight)" "$OUTPUT" && ! grep -q "(5 in flight)" "$OUTPUT"
