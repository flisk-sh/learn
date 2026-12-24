#!/bin/bash
# Says if a website is up: bash status.sh https://example.com
code=$(curl -s --proto '=https' -o /dev/null -m 10 -w '%{http_code}' -- "$1")
if [[ "$code" = 200 ]]; then
  echo "up: $1"
else
  echo "down: $1 answered $code"
  exit 1
fi
