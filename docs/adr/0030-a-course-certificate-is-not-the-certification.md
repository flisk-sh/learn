# 0030. A course certificate is not the certification

Status: Accepted (2026-12-26). The owner asked for a clear difference between a course and the real exam, and for certificates in every course. Changes [0003](0003-flisk-certification.md), [0014](0014-badges-people-can-share.md) and [0022](0022-a-certificate-for-a-working-app.md) where the table under "What changes" says so.

## In short

There are two levels, and nobody should mistake one for the other.

| | **Course certificate** | **Certification** |
| --- | --- | --- |
| Says | "I finished this course" | "I know the whole Flisk ecosystem" |
| How many | One for each course | **One: Flisk Foundations** |
| How you get it | The course's own check: a live app, lab steps, or a short course test | The exam: 40 questions from a private set, 60 minutes, pass mark 70% |
| Trying again | At once, or after a short wait | After 3 days, with other questions |
| Ends | Never. It says what happened on one day | After 12 months, because the products change |
| Look | Green and silver | Gold. Nothing else is gold |
| Name on LinkedIn | `Course: Node.js and React on Flisk` | `Flisk Foundations Certification` |

**No public score.** Both say "Passed". The certification also says what the pass mark was. The score stays private.

## Context

Until now one course had a certificate, and it looks better than the badge for the exam: a printed A4 sheet with a gold seal and the words "VERIFIED PROJECT", against a small green picture. Soon every course has a certificate. Without a rule, 18 easy certificates would stand beside one hard exam, and a reader could not tell them apart. Then the exam is worth nothing.

A reader is somebody who opens a link on LinkedIn for ten seconds. They do not know Flisk. So the difference must be in the first words and in the look, not in small print.

## Decision

### 1. Words

| | Course | Exam |
| --- | --- | --- |
| Is called | course certificate, "сертифікат курсу" | certification, "сертифікація" |
| Its questions | course test, "тест курсу" | exam, "іспит" |
| On the seal | `PROJECT CHECKED`, `LABS PASSED` or `TEST PASSED` | `CERTIFIED` |

The words "exam", "certified" and "certification" are never used for a course, on any page, picture or suggested post.

### 2. Every course certificate says what it is

- The line above the name is **COURSE CERTIFICATE**, not "certificate of completion".
- It says how the work was checked, for example "17 of 21 lab steps were checked by a command. The other 4 were not checked."
- It has one more line: "This is a course certificate. The Flisk certification is a separate exam, Flisk Foundations."
- Its public page has the same line, with a link to the exam.

### 3. Gold is for the certification

The same drawing in two sets of colours. The course certificates change from gold to silver, also the Node.js and React ones that people have: the drawing is made when somebody opens it, so nobody has to do anything. A file that somebody downloaded before stays as it was.

The certification gets what the course certificate already has: an A4 sheet to print, a picture for LinkedIn and a seal, in gold, with the date it ends and the pass mark.

### 4. No public score

| Option | Good | Bad |
| --- | --- | --- |
| **"Passed", with the pass mark (chosen)** | A reader gets the answer they need. It is what 0003 and 0014 promise: the score is private | Somebody with 100% looks like somebody with 70% |
| Show the score | More detail | The exam is open book and nobody watches, so 92% looks more exact than it is. People would take it again for a better number and use up the questions. Scores of different versions cannot be compared |
| Levels: passed, good, excellent | Rewards more work | The same problems, and one more thing to explain. With one exam there is nothing to rank |

The person still sees their own score, with the score for each area, because that tells them what to study. If there is ever a second exam (Builder, in 0003), it is another certification, not a higher score.

The page of the certification also lists the course certificates (added 2026-12-27: people looked for them there). At the top, the exam in gold and the names of the course certificates in silver stand side by side, because a link to a list further down was not noticed. Under the exam, a section of their own shows each badge and how you get it.

### 5. One does not become the other

Course certificates never add up to a certification, and the exam does not ask for any. A course page may say "Ready for the exam?", because a course prepares for it.

## What changes

| Where | Now | Then |
| --- | --- | --- |
| 0014, part 1 | No badge for a course | A course certificate, when a server saw the check. How: 0031 for labs; the course tests get their own ADR |
| 0014, part 5 | LinkedIn entry "Flisk Foundations" | "Flisk Foundations Certification" |
| 0022, part 7 | Gold seal, `VERIFIED PROJECT`, "certificate of completion" | Silver, `PROJECT CHECKED`, "course certificate" |
| 0022, LinkedIn entry | "Node.js and React on Flisk" | "Course: Node.js and React on Flisk" |

An entry that somebody already added to LinkedIn keeps its old name; Flisk cannot change it. The page behind it changes.

## Considered options

- **Only small print.** Rejected: nobody reads it in ten seconds.
- **No certificates for courses.** Keeps the exam special, and the owner chose certificates for every course.
- **Three levels, with the live app of Node.js and React in the middle.** It is harder than a lab. But a reader would need the rules explained. Its seal, `PROJECT CHECKED`, and the link to the app already show it.
- **Make the exam harder instead.** Another decision. The difference is needed however hard the exam is.

## Consequences

Good: one glance says which is which, and there is a reason to take the exam after a course.

Bad: a person who has the Node.js and React certificate sees its colour change. And the exam is still open book and not supervised, so "certification" promises only what its page says: this GitHub account passed.

**We will know it worked** when no page, picture or suggested post of a course uses the words of the exam. A test checks that.
