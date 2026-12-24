# 0018. The Flisk Platform course is one client project

Status: Accepted (2026-12-24). The owner asked for real tasks, as in AWS courses. Learn's part of [.github ADR 0006](https://github.com/flisk-sh/.github/blob/main/docs/adr/0006-the-platform-course-finds-our-bugs.md). Extends [0013](0013-short-cloud-courses.md) and [0010](0010-a-lab-never-leaves-you-stuck.md). [0021](0021-the-learner-sets-everything-up.md) replaces point 6 for the Node and React course, and takes four products out of this one.

## Context

The Platform course had three lessons and no lab. A first draft had labs that called 36 products one after another. The owner refused it: a list of products teaches nothing, and a learner is not a tester.

## Decision

1. **One project, five days.** The learner builds, ships and launches a website for a client, Salon Lena (labs 72 to 76). Each lab continues with the files of the one before. The learner writes the files, and a product is used where the job needs it: 24 products in all.
2. **The text speaks about the learner's work:** building, shipping, clients, a portfolio. It does not ask learners to test Flisk.
3. **A step can name a `product`.** When such a step does not work, Learn reports the product, the lab, the step and the exit code to Flisk Traces (connectors ADR 0149): by itself, or with the buttons *It did not work* and *Skip this step*. The page and PRIVACY.md say so in plain words. No output, website, name or free text is sent.
4. **Exit 3 means "your file is not ready yet".** Such a step is not reported. In the monthly run, where the files are our solution, it gives a warning in the run: the product answers in another form, or the solution is old.
5. **The buttons need no sign-in** and never stop the learner. 60 a day for one visitor, 1000 for everybody.
6. **Nothing is published, paid or signed up for by a command.** Those steps are by hand, and Ship is optional.
7. **A short course for business owners** (lab 77), with no code.

## Options

- **A tour of all products.** Rejected by the owner. Products that this project does not need can come with a second client.
- **A box for free text.** Rejected: people paste private things into it.
- **A request id through all services.** Later: Platform has to pass it on first.

## Consequences

Good: a learner ends with a live website and a portfolio page. CI runs the project with a worked solution each month, so a product that stops working is noticed without learners. That holds for the 15 steps that a machine can run. Studio, Flisk Chat, Ship, Flisk Business and Grow have only steps by hand, so this run does not see them.

Bad: a pull request that changes these labs can be red because a product is down. A learner with a broken `tool.mjs` that still parses can cause a false report.
