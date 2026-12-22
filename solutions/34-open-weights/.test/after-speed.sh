test "$(grep -c "^eval rate:" "$OUTPUT")" -eq 2 || exit 1
# The numbers for QUANT.md.
grep -E "^eval rate:|instruct-q" "$OUTPUT"
ollama list | grep instruct-q
