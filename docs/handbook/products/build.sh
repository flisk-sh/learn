#!/bin/sh
# The Product Guide (docs/adr/0005). When a product adds a page, change the number here and in test/site.test.js.
cd "$(dirname "$0")" && bun check.mjs && exec sh ../shared/print.sh guide.html 28 flisk-product-guide
