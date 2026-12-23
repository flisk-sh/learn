grep -qx "version two" "$OUTPUT" && grep -q "1 File Changed: \[message.txt\]" "$OUTPUT"
