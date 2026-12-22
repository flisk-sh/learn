grep -q "No parcel with the id P999" "$OUTPUT" && ! grep -q Traceback "$OUTPUT"
