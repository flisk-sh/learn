#!/bin/sh
# Print handbook.html to flisk-handbook.pdf with the installed Chrome, and take the picture of its cover.
# Icons and the product map come from web/assets (scripts/sync-content.mjs). Fails unless the PDF has seven pages.
set -eu
cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
run() {
  "$CHROME" --headless=new --disable-features=MacAppCodeSignClone --allow-file-access-from-files \
    --virtual-time-budget=8000 "$@" "file://$PWD/handbook.html" 2>/dev/null
}
run --no-pdf-header-footer --print-to-pdf="$PWD/flisk-handbook.pdf"
sips -s format png flisk-handbook.pdf --out flisk-handbook-cover.png >/dev/null # its first page
if ! LC_ALL=C grep -a -q '/Count 7$' flisk-handbook.pdf; then
  echo "flisk-handbook.pdf is not seven pages" >&2
  exit 1
fi
echo "flisk-handbook.pdf: 7 pages"
