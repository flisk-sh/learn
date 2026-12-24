# 0007. The exam: questions first, no invitation

Status: Accepted (2026-12-22). Replaces the "Steps" table of [0003](0003-flisk-certification.md). The rest of 0003 stays.

## In short

ADR 3 waited for ten contributors to take the practice exam before we wrote more. The owner decided on 2026-12-22 not to ask them for now. So the exam is built without them, and the attempts are kept in a small database.

## Decision

### 1. New order

| # | Step | Done when |
| --- | --- | --- |
| 1 | Private repository with the first 20 exam questions | The owner has approved or changed each one |
| 2 | The other 100, in groups of 20, and the weekly source check | All 120 are approved |
| 3 | The exam: 40 questions, sign-in, graded on the server | A test person passes and fails correctly |
| 4 | The badge, only if the person says yes | It shows on badges.flisk.si |
| 5 | Decide on Flisk Builder | Five people have passed Foundations |

The lessons for weak areas come after step 3, when real results show which areas are weak.

### 2. Where attempts are kept

[ADR 9](0009-exam-storage-without-a-database.md) replaces this section: a Durable Object and Workers KV.

In a Cloudflare D1 database that belongs to the Learn Worker, on the free plan. The rules of ADR 3 (3 days between attempts, valid for 12 months) need a record per person, and a cookie could be deleted to get round them.

- One row per attempt: GitHub id (the number, because a name can pass to someone else), GitHub login, date, exam version, score per area. No answers and no email address.
- A person can see and delete their rows. `PRIVACY.md` says so before the exam opens. Deleting a pass removes the badge. The date of the last attempt stays for 3 days, so deleting does not allow an early retake.
- If the database does not answer, the exam says it is closed. The lessons, labs and practice exam do not use it.

### 3. The badge needs its own decision

Learn has to tell badges.flisk.si that someone passed. That is one service calling another, so it needs an ADR in `flisk-sh/connectors`, reviewed before any code. Step 3 does not depend on it.

## Considered options

- **Wait until the contributors can be asked.** Rejected: nothing else depends on their answers.
- **Workers KV instead of D1.** Rejected: it can return an old value for a while, so the 3-day rule could be skipped.
- **No storage, and a signed certificate only.** Simplest, but then nothing stops a person from trying again until they pass.

## Consequences

Good: the work can start now.

Bad: nobody outside has tested the questions, so the first people who take the exam will find the unclear ones. Learn gets its first database, and with it personal data to look after.
