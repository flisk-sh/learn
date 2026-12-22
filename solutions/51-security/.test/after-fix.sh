grep -q "exit 0" "$OUTPUT" && grep -q "^0 of 5 attacks worked" "$OUTPUT"
