#!/bin/sh
# Print handbook.html to flisk-handbook.pdf with the installed Chrome, and fail unless it is four pages.
set -eu
cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
"$CHROME" --headless=new --disable-features=MacAppCodeSignClone --no-pdf-header-footer \
  --print-to-pdf="$PWD/flisk-handbook.pdf" "file://$PWD/handbook.html" 2>/dev/null
if ! LC_ALL=C grep -a -q '/Count 4$' flisk-handbook.pdf; then
  echo "flisk-handbook.pdf is not four pages" >&2
  exit 1
fi
echo "flisk-handbook.pdf: 4 pages"
