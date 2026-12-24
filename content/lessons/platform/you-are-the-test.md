---
title: You are the test
minutes: 5
icons: [platform, traces]
sources:
  - [Flisk Platform, https://platform.flisk.si]
  - [How this course finds our bugs (ADR 0006), https://github.com/flisk-sh/.github/blob/main/docs/adr/0006-the-platform-course-finds-our-bugs.md]
---
**Flisk is about 100 products**, and one small group makes all of them. Some work well. Some break in ways that nobody has seen yet. In this course you use them for real, and when one breaks, your lab step tells us.

So a failed step is not your mistake to hide. It is the most useful thing that can happen here.

## The chain

1. You do a lab step. It uses one Flisk product, often through [Flisk Platform](https://platform.flisk.si).
2. The product answers, or it does not.
3. If it does not, Learn writes one row to [Flisk Traces](https://traces.flisk.si): the product, the lab and the step.
4. We see which product fails, how often, and since when. Then we fix it.

## What we record, and what we never do

A row says something like *Citable: the step "citable" of lab 73 failed, exit 1*. It has no name, no website, no command output and nothing that you typed. It is deleted after 14 days.

## Two buttons on every product step

- **It failed**: the product gave an error, a wrong answer or nothing.
- **I could not try**: you have no account for it, or it is not open to you.

Both let you go on. A broken product never blocks this course.

## Your project

Every lab here starts with a small file, `project.env`. It names one website and one public GitHub repository. Put your own in, and each product works on *your* project. Leave it as it is, and you test Flisk's own site.
