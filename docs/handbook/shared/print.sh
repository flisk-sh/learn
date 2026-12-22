#!/bin/sh
# print.sh <book.html> <pages> <name>: print a book to ../<name>.pdf with the installed Chrome, and take the picture of its cover.
# Fails when the page count is wrong, when something does not fit on its page, or when an icon is missing.
set -eu
HTML="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
PAGES=$2
OUT="$(cd "$(dirname "$0")/.." && pwd)/$3"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
run() {
  "$CHROME" --headless=new --disable-features=MacAppCodeSignClone --allow-file-access-from-files \
    --virtual-time-budget=8000 "$@" "file://$HTML" 2>/dev/null
}
dom=$(run --window-size=1200,1200 --dump-dom)
[ -z "${VERBOSE:-}" ] || echo "$dom" | grep -o 'data-free="[^"]*"' # room left on each page, in mm
check=$(echo "$dom" | grep -o 'data-check="[^"]*"' || true)
if [ "$check" != 'data-check="ok"' ]; then
  echo "$1: ${check:-the page check did not run}" >&2
  exit 1
fi
run --no-pdf-header-footer --generate-pdf-document-outline --print-to-pdf="$OUT.pdf"
if ! LC_ALL=C grep -a -q "/Count $PAGES\$" "$OUT.pdf"; then
  echo "$OUT.pdf is not $PAGES pages: $(LC_ALL=C grep -a -o '/Count [0-9]*' "$OUT.pdf" | sort -u | tr '\n' ' ')" >&2
  exit 1
fi
sips -s format png "$OUT.pdf" --out "$OUT-cover.png" >/dev/null # its first page
echo "$3.pdf: $PAGES pages"
