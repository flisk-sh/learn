# 0015. One roadmap, scored with ICE

Status: Accepted (2026-12-23). The owner asked for ICE scores and a roadmap for learn.flisk.si. Replaces the order of work in `docs/plan.md`.

## In short

[`docs/roadmap.md`](../roadmap.md) is the one list of what comes next. Every line has an ICE score, its evidence and a "done when". The site shows the same file at [learn.flisk.si/roadmap](https://learn.flisk.si/roadmap).

## Context

`docs/plan.md` had five steps, one at a time, and no room for anything else. The owner then asked for new courses, badges and a better path at once. The [audit](../audit-2026-12-23.md) added 16 problems. Without a score, the newest idea wins.

## Decision

1. **ICE is Impact x Confidence x Ease**, 1 to 10 each. The GEL guard `ice-score` checks the arithmetic, the order of the phases, and that a confidence of 7 or more has evidence.
2. **The score sets the phase:** Now is 300 or more, Next is 200 to 299, Later is less. Work that is under way may be finished whatever its phase.
3. **One file.** The page is built from the Markdown file, so the two cannot differ. Another list, such as the badge steps in ADR 14, may exist inside an ADR; the roadmap has one line for it.
4. **Score again** when a line is done, or when new evidence arrives. Write the date.
5. `docs/plan.md` keeps the history of the exam's five steps and points here.

## Considered options

- **GitHub Projects or Linear.** Rejected: a second place to keep up to date, and learners cannot suggest a change with a pull request.
- **Add Learn to roadmap.flisk.si.** Rejected: that is a map of developer tools, not our own work.
- **RICE, with Reach.** Rejected for now: with so few learners, reach would be a guess.

## Consequences

Good: anyone can see why a thing comes first, and argue with the score.

Bad: the scores are judgement, not measurement. Few people use the site yet, so most evidence is from an audit and not from learners.
