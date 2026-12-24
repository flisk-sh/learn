# 0004. The Flisk Handbook: a short PDF

Status: Accepted (2026-12-22). Study text for [0003](0003-flisk-certification.md).

## In short

One short PDF explains the whole ecosystem: what to use when, how the parts fit, and the rules for changing them. The third edition is written: [flisk-handbook.pdf](../handbook/flisk-handbook.pdf).

## Context

Each product has its own README. No single page says how they fit together, which is what Foundations tests. The model is the *Solutions Architect's Handbook* (Shrivastava and Srivastav, Packt): hundreds of pages that go from the role, through design choices, to complete designs. We want its order, at a size people will finish.

The first edition here had no product logos, and its flows were rows of plain boxes. The owner sent the cover of the book's first edition (2020) as the look to follow. Its sample pages show how it teaches: an architecture diagram with service icons inside named boundaries, a numbered caption under every figure and table, and a "how to select" table.

## Decision

1. **A cover and six A4 pages. That is the limit.** To add something, take something out.

   | Page | Question it answers |
   | --- | --- |
   | Cover | |
   | 1 | What is Flisk, and what are its parts? The product map from the Flisk bar |
   | 2 | Which product do I use? A table with each product's icon |
   | 3 | What is it called in AWS, Google Cloud and Vercel? |
   | 4, 5 | How do the parts work together? Three designs, each with what it costs you |
   | 6 | What happens between a change and a live site? |

2. **Structure and layout only.** The cover has the same three bands: dark with a bold white title, a thin coloured line for the subtitle, a picture. Ours is Flisk green, and the picture is made of our own product icons. No text, photo, figure or example comes from the book. Its name is not used on ours.
3. **AWS, Google Cloud and Vercel names appear as a comparison**, for readers who come from there. Each is the closest idea, not an equal. A dash means we found no honest match. The names live in one file, [`compare.js`](../handbook/compare.js), checked on each vendor's own site. `platform.flisk.si` shows the same file. (Changed on 2026-12-22: edition 2 had only AWS, and one page fewer.)
4. **The source is one HTML file** in [`docs/handbook/`](../handbook/), printed to PDF by Chrome with `sh docs/handbook/build.sh`. The script fails if the result is not seven pages. Icons and the map are the synced files in `web/assets/`, so the book and the site show the same ones.
5. **It follows the exam.** When an exam area or a product's purpose changes, the handbook changes in the same pull request.
6. It is free, and linked from the home page and every footer.

## Considered options

- **A full book.** Rejected: it would be out of date before it was finished.
- **Only web pages.** Lessons will be web pages. A PDF can also be read offline, printed and sent to someone.
- **Markdown turned into PDF by a new tool.** Rejected: one more thing to install, and less control over the page.

## Consequences

Good: a newcomer can read the whole ecosystem in about 15 minutes.

Bad: a PDF does not update itself once someone has downloaded it, so it carries its edition. A few pages leave out most products by name; flisk.si has the full list.
