# 0018. The Flisk Platform course tests the products

Status: Accepted (2026-12-24). The owner asked for it. The whole plan is [.github ADR 0006](https://github.com/flisk-sh/.github/blob/main/docs/adr/0006-the-platform-course-finds-our-bugs.md); this is Learn's part. Extends [0013](0013-short-cloud-courses.md) and [0010](0010-a-lab-never-leaves-you-stuck.md).

## Context

Flisk has about 100 products and nobody knows which of them work. The Platform course had three lessons and no lab.

## Decision

1. **Five parts, a lab in each** (72 to 76), and a short course for business owners with lab 77. The labs use more than 30 products.
2. **A step can name a `product`.** The command only uses that product, and the learner has nothing to write, so a failure points at the product.
3. **A failure is reported to Flisk Traces**, without a key (connectors ADR 0149): by itself when a check fails, and with two buttons, *It failed* and *I could not try*. Every word in the row comes from the lab file. No output, website, name or free text is sent.
4. **The buttons need no sign-in**, because most products are tried without one. 60 a day for one visitor, 1000 for everybody.
5. **A failure never blocks the learner.** The buttons mark the step as done by them.
6. **One project for all labs:** `project.env` with a website and a repository. When Platform's shared project exists, it takes this place.
7. **No step deploys, pays or makes an account.** Those are by hand and can be skipped.

## Options

- **A box for free text.** Rejected: people paste private things into it, and a row must hold none.
- **Report every answer, also "it worked".** Rejected for now: Traces keeps only problems, and each row costs a database write.
- **A request id through all services** (point 2 of ADR 0006). Later: Platform has to pass it on first.

## Consequences

Good: each month CI runs these commands too, so a broken product shows up with no learners at all.

Bad: a lab that calls live products turns red when one of them is down. That is what it is for, but a pull request that changes a lab may have to wait. A learner with a wrong website in `project.env` can cause a false report.
