#!/bin/sh
# The Extended Edition is exactly 20 pages (docs/adr/0005).
cd "$(dirname "$0")" && exec sh ../shared/print.sh extended.html 20 flisk-handbook-extended
