# 0009. The exam keeps its attempts without a new database

Status: Accepted (2026-12-23). Replaces section 2 of [0007](0007-exam-without-the-invitation.md), and how the questions reach the Worker in [0003](0003-flisk-certification.md). The rest of both stays.

## In short

ADR 7 puts the attempts in a new Cloudflare D1 database. The free plan allows 10 databases, and Flisk already has 10. So the attempts go into a Durable Object, which has its own small storage and is also free. The questions go into Workers KV, straight from the private repository.

## Decision

### 1. Attempts: one Durable Object for each person

- It is found by the GitHub number, so a new name changes nothing.
- It holds what ADR 7 lists: GitHub login, date, exam version, score per area. While an exam is open, it also holds which questions the person got and when the exam started. That part is deleted when the exam is graded. The ids of the questions stay, so that the next exam has others.
- It answers one request at a time and always with the newest value. So nobody can start two exams at once or get round the 3 days.
- A person can see and delete their rows, as in ADR 7. `PRIVACY.md` says so before the exam opens.

### 2. Questions: Workers KV, written by the private repository

- A workflow in the private repository checks the questions and writes the approved ones to KV as one value. Learn can only be deployed from its public repository, so it never needs access to the private one.
- KV can return the old questions for a short while after a change. That does no harm: an exam that has started keeps its own copy of its questions.
- The right answers stay in the Worker. The browser gets the questions and options in a random order, and after the exam only the score for each area.

### 3. When something does not answer

The exam says that it is closed. Lessons, labs and the practice exam do not use either store.

## Options

| Option | Good | Bad |
| --- | --- | --- |
| **Durable Object and KV (chosen)** | Free, no new database, and about ten Flisk sites already use Durable Objects | No simple way to list all attempts |
| A table in another product's database | Works today | Personal data of Learn sits in another product, and both deploys change one database |
| Delete a database that is not needed | Keeps ADR 7 | All 10 belong to products |
| The paid Cloudflare plan | Many databases | Costs money each month, and the rule is the free plan only |
| Questions inside Learn's own deploy | One store less | The public repository would need a key to the private one |

## Consequences

Good: the exam needs no paid plan and no change in another product.

Bad: to count how many people passed, Learn needs a separate counter. It holds numbers only, no names.
