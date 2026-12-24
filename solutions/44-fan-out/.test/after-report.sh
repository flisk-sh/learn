grep -Eq "^done [0-9]+, retried [0-9]+, failed [0-9]+, cost" "$OUTPUT" && grep -q "^failed for good:" "$OUTPUT"
