grep -q "hello from a container" "$OUTPUT" && grep -qE "^Client .*, server " "$OUTPUT"
