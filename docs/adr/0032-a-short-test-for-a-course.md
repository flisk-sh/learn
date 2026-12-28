# 0032. A short test for a course that has no labs Learn can check

Status: Accepted (2026-12-26). The owner chose a short final test with a certificate for these courses. Builds on [0030](0030-a-course-certificate-is-not-the-certification.md) (a course certificate is not the certification) and [0031](0031-a-certificate-for-the-labs-of-a-course.md) (labs). Storage is that of [0009](0009-exam-storage-without-a-database.md).

## In short

- Eight courses end with a **course test**: agents, publish, change, identity, business, docker, tilt and cloudflare. With them, all 18 courses give a course certificate.
- 10 questions, 8 right answers to pass, no clock, lessons open. Who does not pass sees which lessons to read again, and can try after an hour.
- It is never called an exam. There is one exam, Flisk Foundations.

**Added 2026-12-27:** a ninth course ends this way, `claude-projects`. It is about a tool that is not ours, Projects in Claude Code. So its first lesson says that Anthropic did not make or check the course, and its lessons link to the official documentation, which changes often.

**Added 2026-12-27:** two learners tried the site and could not find the test, and one never heard how many answers were right. So the test is now a line of its own in the outline of the course and beside each lesson, and a pass shows the number once.

## Context

The first four of these courses have no lab. The labs of the other four run on the learner's own computer or are judged by the learner, so Learn cannot see them (0031).

| | Course test | Flisk Foundations |
| --- | --- | --- |
| About | One course | The whole ecosystem |
| Questions | 10 | 40 |
| To pass | 8 of 10 | 28 of 40 |
| Clock | None | 60 minutes |
| Next try | After 1 hour | After 3 days |
| Who approves a question | Written and reviewed by Claude, each with its lesson | A person, one by one |
| Gives | A course certificate, silver, no end date | The certification, gold, for 12 months |

## Decision

1. **Where the questions are.** 14 for each course, in the private repository flisk-sh/learn-exam, folder `course-tests/`. Its workflow writes them to the KV store of the exam, under the key `course-tests`. Learn's own repository is public, so they cannot be here.
2. **Who approves them.** Nobody approves each one. The rule of [0003](0003-flisk-certification.md) that a person approves every question stays for the real exam, and only for it. Each question here names the lesson that has its answer, and a weekly check says when that lesson has changed.
3. **Graded on the server.** The browser gets the questions and the options in random order. It never gets a right answer, an id, or the lesson of an open question.
4. **Opening again gives the same questions**, for 7 days. So nobody can look through all 14 by opening the page again.
5. **Not passed.** The page shows how many were right, the pass mark and the lessons to read. It does not say which questions were wrong. The next test takes the questions that the person has not had first.
6. **The number of right answers is never public.** After a test that was not passed, it is kept with the lessons to read until the next test starts, so that a lost connection does not hide it. After a pass, the answer to the sent test says it once, with the questions that were not right and the lessons to read again, and it is not kept (the questions since 2026-12-28: the person has no reason to take the test again, so naming them gives nothing away). The certificate prints the pass mark, "8 of 10", and not the number of right answers (0030: no public score).
7. **In English for now.** The lessons of these courses are in English too, except `claude-projects` (since 2026-12-27), whose last Ukrainian lesson says that the questions are in English. The rest of the panel is in both languages.
8. **Deleting.** "Delete my results" takes the tests and certificates. It also takes the hour of waiting; at this level that does no harm.

## What it does not prove

Nobody watches, and the lessons are open. A person can also ask an AI. The certificate says "Open book. Not supervised."

## Considered options

| Option | Good | Bad |
| --- | --- | --- |
| **A short test, graded on the server (chosen)** | A fact that Learn has seen, for every course | Questions to keep up to date |
| A certificate for reading all lessons | No questions | Learn sees only that a page was opened |
| The practice questions of the exam | Written already | Public, with the answers |
| 14 public questions in this repository | Simple | The answers are one search away |

## Consequences

Good: every course ends in the same way, and a learner finds out which lesson to read again.

Bad: 14 questions are few. A person who tries often sees them all. That is good enough for a course certificate, and the reason why the certification is something else.
