grep -q "= 20 claims" "$OUTPUT" && ! grep -q "(2 in flight)" "$OUTPUT"
