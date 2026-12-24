! grep -qE "^\.env$" "$OUTPUT" && grep -qx 0 "$OUTPUT" && grep -qx app.py "$OUTPUT"
