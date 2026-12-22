grep -q "exit 1" "$OUTPUT" && grep -q "F401\|E402" "$OUTPUT" && test "$(git log --oneline | wc -l)" -eq 1
