grep -Eq "^(ACCEPT|REJECT): " "$OUTPUT" && grep -qx 0 "$OUTPUT"
