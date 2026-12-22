# Plan for Flisk Learn

One step at a time, in this order. The next step starts when the one before is done.

| # | Step | Done when | Decision |
| --- | --- | --- | --- |
| 1 | Make every lab work (done on 2026-12-22) | Each lab has a solution and its test passes | [ADR 6](adr/0006-every-lab-has-a-tested-solution.md) |
| 2 | First 20 exam questions (done on 2026-12-22) | The owner has read and approved them | [ADR 7](adr/0007-exam-without-the-invitation.md) |
| 3 | The other 100 questions (done on 2026-12-23) | All 120 are approved | ADR 7 |
| 4 | The exam | People can take it and see their score | ADR 7 and [ADR 9](adr/0009-exam-storage-without-a-database.md) |
| 5 | The badge | A pass shows on badges.flisk.si | An ADR in `flisk-sh/connectors` |

Steps 1 to 3 are done. Some steps are checked by hand, because a test machine cannot do them: `check: hand` marks them in `content/labs`.

**Not in this plan:** asking contributors for anything, Flisk Builder, more books, a dark theme. A new idea goes on this list, not into the current step.
