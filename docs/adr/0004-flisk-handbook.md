# 0004. The Flisk Handbook: a four-page PDF

Status: Proposed (2026-12-22). Study text for [0003](0003-flisk-certification.md).

## In short

One short PDF explains the whole ecosystem: what to use when, how the parts fit, and the rules for changing them. The first edition is written: [flisk-handbook.pdf](../handbook/flisk-handbook.pdf).

## Context

Each product has its own README. No single page says how they fit together, which is what Foundations tests. The model is the *Solutions Architect's Handbook* (Shrivastava and Srivastav, Packt, 3rd edition, 2024): about 580 pages that go from the role, through design choices, to complete designs. We want its order, at a size people will finish.

## Decision

1. **Four A4 pages. That is the limit.** To add something, take something out.

   | Page | Question it answers |
   | --- | --- |
   | 1 | What is Flisk, and what are its parts? |
   | 2 | Which product do I use? |
   | 3 | How do the parts work together? Three designs, each with what it costs you |
   | 4 | How do I change something safely, and what is in the exam? |

2. **Structure only.** No text, figure or example comes from the book. Its name is not used on ours.
3. **AWS names appear as a comparison**, for readers who know AWS. Each is the closest idea, not an equal.
4. **The source is one HTML file** in [`docs/handbook/`](../handbook/), printed to PDF by Chrome with `sh docs/handbook/build.sh`. The script fails if the result is not four pages.
5. **It follows the exam.** When an exam area or a product's purpose changes, the handbook changes in the same pull request.
6. It is free, and linked from the certification page.

## Considered options

- **A full book.** Rejected: it would be out of date before it was finished.
- **Only web pages.** Lessons will be web pages. A PDF can also be read offline, printed and sent to someone.
- **Markdown turned into PDF by a new tool.** Rejected: one more thing to install, and less control over the page.

## Consequences

Good: a newcomer can read the whole ecosystem in about 15 minutes.

Bad: a PDF does not update itself once someone has downloaded it, so it carries its date. Four pages leave out most products by name; flisk.si has the full list.
