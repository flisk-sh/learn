# Roadmap of Flisk Learn

What we build next, best first. Last scored on 2026-12-23.

ICE = Impact x Confidence x Ease, each from 1 to 10. Impact: how much it helps a learner. Confidence: how sure we are, and 7 or more needs evidence. Ease: how little work it is. **Now** is 300 or more, **Next** is 200 to 299, **Later** is less.

| Phase | What | I | C | E | ICE | Evidence | Done when |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Now | Short courses on Docker and Tilt, starting with how to install them | 8 | 7 | 7 | 392 | A learner was stopped at "Tilt is missing" ([audit, row 2](audit-2026-12-23.md)) | Both courses are live and their labs pass |
| Now | On a phone, show the computer and the sign-in link above the steps | 6 | 8 | 8 | 384 | Measured at 375 px: the panel starts at 1648 px ([audit, row 12](audit-2026-12-23.md)) | "Open a computer" is on the first screen of a lab at 375 px |
| Now | Send people who install Flisk to the first course | 9 | 6 | 7 | 378 | Nobody has finished the exam yet ([live count](https://learn.flisk.si/api/exam/count)) | The Flisk CLI quickstart links to the course, and 10 people have finished a lesson in a month |
| Now | Run every lab once on a real Fleet computer, and fix what breaks | 9 | 8 | 5 | 360 | No lab was run there for the audit ([rows 8, 9 and 14](audit-2026-12-23.md)) | A dated list says for each lab: passed, or needs your own computer |
| Now | Old progress links must not count as checked steps | 4 | 9 | 9 | 324 | A link can write steps into the "checked" list ([audit, row 13](audit-2026-12-23.md)) | Imported steps show as marked by you |
| Next | Let learners who are signed out mark steps they did on their own computer | 6 | 7 | 7 | 294 | They cannot record a Fleet step today ([audit, row 10](audit-2026-12-23.md)) | A whole course can be finished without signing in, shown as marked by you |
| Next | The Foundations badge: public page, preview and LinkedIn buttons | 7 | 6 | 6 | 252 | Design accepted in [ADR 14](adr/0014-badges-people-can-share.md) | A person makes a pass public, and somebody else opens it from LinkedIn |
| Next | Review the open pull requests from contributors | 5 | 7 | 7 | 245 | [Open pull requests](https://github.com/flisk-sh/learn/pulls) | Each one is merged, or closed with a reason |
| Later | A weekly check that provider lists and limits in lessons are still right | 4 | 6 | 7 | 168 | [ADR 13](adr/0013-short-cloud-courses.md) names it as missing | An issue opens by itself when a number changes |
| Later | Commands that run longer than 60 seconds | 7 | 7 | 3 | 147 | Downloads are cut off ([audit, row 8](audit-2026-12-23.md)) | A first model download finishes with one press |
| Later | Practice questions for Docker, Tilt, Cloudflare, sandboxes and Platform | 5 | 5 | 5 | 125 |  | Each new course has practice questions, and the owner has approved any that enter the exam |
| Later | "Labs passed" badges, for labs that a computer checked | 6 | 5 | 4 | 120 | [ADR 14](adr/0014-badges-people-can-share.md), part 1 | One course gives the badge |
| Later | Pages on Docker, Tilt and the clouds in the handbooks | 4 | 5 | 4 | 80 |  | Every course in Tools and Clouds points to a handbook page |
| Later | Badges that other systems can check (Open Badges 3.0) | 5 | 5 | 3 | 75 | [ADR 14](adr/0014-badges-people-can-share.md), part 7 | A badge passes the 1EdTech validator |
| Later | Flisk Builder, the hands-on exam | 7 | 3 | 2 | 42 | Waits until five people have passed Foundations ([ADR 7](adr/0007-exam-without-the-invitation.md)) | Decided after that |

## Done

| Date | What | Decision |
| --- | --- | --- |
| 2026-12-23 | One path from course to lab, exam and book, and three categories | [ADR 11](adr/0011-one-path-from-course-to-book.md) |
| 2026-12-23 | A lab never leaves you stuck | [ADR 10](adr/0010-a-lab-never-leaves-you-stuck.md) |
| 2026-12-23 | Courses on Cloudflare, sandboxes and Flisk Platform | [ADR 13](adr/0013-short-cloud-courses.md) |
| 2026-12-23 | The Flisk Foundations exam opened | [ADR 9](adr/0009-exam-storage-without-a-database.md) |

Is something missing? [Open an issue](https://github.com/flisk-sh/learn/issues).
