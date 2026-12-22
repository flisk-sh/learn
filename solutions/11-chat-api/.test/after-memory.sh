set -- $(sed -nE 's/^tokens: ([0-9]+) prompt.*/\1/p' "$OUTPUT")
test $# -eq 2 && test "$2" -gt "$1"
