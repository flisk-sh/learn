# Roadmap of Flisk Learn

What we build next, best first. Last scored on 2026-12-25.

ICE = Impact x Confidence x Ease, each from 1 to 10. Impact: how much it helps a learner. Confidence: how sure we are, and 7 or more needs evidence. Ease: how little work it is. **Now** is 300 or more, **Next** is 200 to 299, **Later** is less.

| Phase | What | I | C | E | ICE | Evidence | Done when |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Now | Send people who install Flisk to the first course | 9 | 6 | 7 | 378 | Nobody has finished the exam yet ([live count](https://learn.flisk.si/api/exam/count)) | The Flisk CLI quickstart links to the course, and 10 people have finished a lesson in a month |
| Next | A first computer without a provider key | 9 | 5 | 6 | 270 | Four steps come before the first `pwd` ([ADR 27](adr/0027-a-first-computer-without-a-key.md)) | The owner has picked an option, and a new learner runs `pwd` with only a GitHub sign-in |
| Next | The Foundations badge: public page, preview and LinkedIn buttons | 7 | 6 | 6 | 252 | Design accepted in [ADR 14](adr/0014-badges-people-can-share.md) | A person makes a pass public, and somebody else opens it from LinkedIn |
| Next | Review the open pull requests from contributors | 5 | 7 | 7 | 245 | [Open pull requests](https://github.com/flisk-sh/learn/pulls) | Each one is merged, or closed with a reason |
| Later | Open a web page that runs on the lab computer | 6 | 6 | 5 | 180 | Named as missing in [ADR 20](adr/0020-a-computer-beside-every-lesson-with-commands.md) | A learner sees their own page from the lab in a browser tab |
| Later | A weekly check that provider lists and limits in lessons are still right | 4 | 6 | 7 | 168 | [ADR 13](adr/0013-short-cloud-courses.md) names it as missing | An issue opens by itself when a number changes |
| Later | Practice questions for Docker, Tilt, Cloudflare, sandboxes and Platform | 5 | 5 | 5 | 125 |  | Each new course has practice questions, and the owner has approved any that enter the exam |
| Later | "Labs passed" badges, for labs that a computer checked | 6 | 5 | 4 | 120 | [ADR 14](adr/0014-badges-people-can-share.md), part 1 | One course gives the badge |
| Later | Pages on Docker, Tilt and the clouds in the handbooks | 4 | 5 | 4 | 80 |  | Every course in Tools and Clouds points to a handbook page |
| Later | Badges that other systems can check (Open Badges 3.0) | 5 | 5 | 3 | 75 | [ADR 14](adr/0014-badges-people-can-share.md), part 7 | A badge passes the 1EdTech validator |
| Later | Flisk Builder, the hands-on exam | 7 | 3 | 2 | 42 | Waits until five people have passed Foundations ([ADR 7](adr/0007-exam-without-the-invitation.md)) | Decided after that |
| Later | More memory for a lab computer | 2 | 4 | 5 | 40 | Measured in [ADR 28](adr/0028-memory-and-time-of-a-lab-computer.md): some seconds faster, not enough for the slowest steps | Learners often run a small model on the lab computer, and the owner accepts the price |

## Done

| Date | What | Decision |
| --- | --- | --- |
| 2026-12-25 | Every lab run once on a real Fleet computer, [with a list](real-labs.md) | [ADR 20](adr/0020-a-computer-beside-every-lesson-with-commands.md) |
| 2026-12-25 | A step in a lab with a model may run for four minutes | [ADR 28](adr/0028-memory-and-time-of-a-lab-computer.md) |
| 2026-12-25 | Learners who are not signed in mark their steps, and a link never makes a step look checked | [ADR 10](adr/0010-a-lab-never-leaves-you-stuck.md) |
| 2026-12-24 | Node and React: a course where the learner builds an app, sets up every service and ships it | [ADR 21](adr/0021-the-learner-sets-everything-up.md) |
| 2026-12-24 | A Fleet computer beside every lesson with commands, and first on a phone | [ADR 20](adr/0020-a-computer-beside-every-lesson-with-commands.md) |
| 2026-12-23 | Short courses on Docker and Tilt, starting with how to install them | [ADR 12](adr/0012-short-docker-and-tilt-courses.md) |
| 2026-12-23 | One path from course to lab, exam and book, and three categories | [ADR 11](adr/0011-one-path-from-course-to-book.md) |
| 2026-12-23 | A lab never leaves you stuck | [ADR 10](adr/0010-a-lab-never-leaves-you-stuck.md) |
| 2026-12-23 | Courses on Cloudflare, sandboxes and Flisk Platform | [ADR 13](adr/0013-short-cloud-courses.md) |
| 2026-12-23 | The Flisk Foundations exam opened | [ADR 9](adr/0009-exam-storage-without-a-database.md) |

Is something missing? [Open an issue](https://github.com/flisk-sh/learn/issues).
