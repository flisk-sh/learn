# 0005. Two longer books: the Extended Edition and the Product Guide

Status: Proposed (2026-12-22). Adds to [0004](0004-flisk-handbook.md), which stays as it is.

## In short

Two new PDFs stand beside the short handbook.

| | [The Flisk Handbook](../handbook/flisk-handbook.pdf) | [Extended Edition](../handbook/flisk-handbook-extended.pdf) | [Product Guide](../handbook/flisk-product-guide.pdf) |
| --- | --- | --- | --- |
| Question | What is Flisk? | How do I choose, and how do I build it? | What does this product do? |
| Reader | New to Flisk | About to build something, or to take the exam | Anyone who needs one product |
| Read it | From start to end | One chapter at a time | One entry at a time |
| Size | Cover and 6 pages | 20 pages | 28 pages |
| Order | Parts, then designs | Parts, exam areas, five complete designs | The areas of the product map |
| Products | The main ones | The ones that a design needs | All of them |
| Sources | In the lessons | [One list](../handbook/extended/sources.md), claim by claim | In [`products.js`](../handbook/products/products.js), and printed in the book |

## Context

ADR 4 limited the handbook to a few pages and a cover, and rejected a full book because it would be out of date before it was finished. The owner likes the short book, and asked for a bigger one of about 20 pages in the same style. Products were then missing from it: Browser, Learn, Code, Maps, Search, Library, Traces, Analytics. A book about choices cannot also be a list of 49 products, so the list is a book of its own.

For the layout we looked at the first edition (2020) of the *Solutions Architect's Handbook* in the [Google Books preview](https://books.google.com/books?id=2lnYDwAAQBAJ&printsec=frontcover).

## Decision

1. **Two separate books with a fixed size.** The Extended Edition is exactly 20 pages: to add something, take something out. The Product Guide grows only when a new product needs a page, and then the number changes in its `build.sh` and in the test.
2. **Names.** *The Flisk Handbook, Extended Edition* says that it is the longer one of a pair. *The Flisk Product Guide* says that you look something up in it.
3. **Every product on the map has an entry in the guide.** `check.mjs` compares the guide with `web/assets/flisk-map.js`. The build and the tests fail when an entry or its source is missing. Products from the catalog of flisk.si that people use directly are in too. Templates, examples, MCP servers and plugins are in tables at the end.
4. **Every entry has the same parts:** what it does, when to use it, when to use something else, one example, the cost and limits, and what it works with. An entry says so when a product is experimental, paused or not open to everyone.
5. **Layout from the real book, content our own.** We took: the three-band cover, a large chapter number and title on the right, an italic page heading, the page number between two lines, a framed diagram followed by a paragraph that walks through it, and "this versus that" tables. No text, photo, figure or example comes from the book.
6. **One set of layout code for both,** in [`docs/handbook/shared/`](../handbook/shared/). `print.sh` fails if the page count is wrong, if something does not fit on its page, or if an icon is missing. Icons and the map are the synced files in `web/assets/`.
7. **Three other clouds.** All three books compare Flisk with AWS, Google Cloud and Vercel. The names are in one file, [`compare.js`](../handbook/compare.js), so they cannot disagree.
8. **Staying up to date.** A pull request that changes an exam area, or a lesson that a book uses, changes the book too. The covers carry the month. If nobody has checked the sources for six months, take that book off the site and keep the short one.

## Considered options

- **Make the short handbook longer.** Rejected: its value is that people finish it.
- **One book of 45 pages.** Rejected: it would be read neither from start to end nor as a list.
- **Move the short handbook to the shared code.** Not now. It can move at a later edition.
- **Web pages instead.** The lessons and flisk.si already do that. A PDF can be printed, read offline and sent.

## Consequences

Good: a reader who asks "why is my product missing?" now gets a failed build instead.

Bad: a change to a product can touch three books. When the map gets a product, the sync fails the tests until somebody writes its entry. Until the short book moves over, the drawing code exists twice.
