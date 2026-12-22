test "$(grep -cE ': [0-9]+ tokens per second, [0-9]+ MB in memory$' "$OUTPUT")" -eq 2 || exit 1
# The sizes for QUANT.md.
ollama list | grep instruct-q
