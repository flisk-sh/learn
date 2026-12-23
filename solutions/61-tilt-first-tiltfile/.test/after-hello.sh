grep -q "hello from tilt" "$OUTPUT" && grep -q "SUCCESS. All workloads are healthy." "$OUTPUT"
