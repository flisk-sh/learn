# Plan for Flisk Learn

The five steps to the exam and its badge.

| # | Step | Done when | Decision |
| --- | --- | --- | --- |
| 1 | Make every lab work (done on 2026-12-22) | Each lab has a solution and its test passes | [ADR 6](adr/0006-every-lab-has-a-tested-solution.md) |
| 2 | First 20 exam questions (done on 2026-12-22) | The owner has read and approved them | [ADR 7](adr/0007-exam-without-the-invitation.md) |
| 3 | The other 100 questions (done on 2026-12-23) | All 120 are approved | ADR 7 |
| 4 | The exam | People can take it and see their score | ADR 7 and [ADR 9](adr/0009-exam-storage-without-a-database.md) |
| 5 | The badge | A pass shows on badges.flisk.si | [ADR 14](adr/0014-badges-people-can-share.md) |

Steps 1 to 3 are done. Some steps are checked by hand, because a test machine cannot do them: `check: hand` marks them in `content/labs`.

This plan is the history of the exam. What comes next, with scores, is in [roadmap.md](roadmap.md) ([ADR 15](adr/0015-one-scored-roadmap.md)). The badge is decided in [ADR 14](adr/0014-badges-people-can-share.md), and needs no ADR in `flisk-sh/connectors` because no service calls another.
