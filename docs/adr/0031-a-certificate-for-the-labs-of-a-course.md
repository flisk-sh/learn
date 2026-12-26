# 0031. A certificate for the labs of a course

Status: Accepted (2026-12-26). The owner chose certificates for all courses, and labs checked by the server as the way for courses that have them. Changes part 1 of [0014](0014-badges-people-can-share.md), which had no badge for a course. The words and the look are those of [0030](0030-a-course-certificate-is-not-the-certification.md); storage is that of [0009](0009-exam-storage-without-a-database.md).

## In short

- When you press **Check** and a lab step passes, Learn's server writes that down for you. When every step of a course that Learn can check has passed, you have its course certificate. There is nothing to ask for.
- **Nine courses** get one. In three of them Learn checks every step. In six it cannot see some steps, and the certificate says how many.
- The progress in your browser does not count, because anybody can type it.

| Course | Steps checked | Not checked |
| --- | --- | --- |
| first-code | 4 | 0 |
| run | 6 | 0 |
| models | 19 | 0 |
| platform | 30 | 7 |
| deliver | 17 | 4 |
| harness | 15 | 4 |
| reliable | 13 | 11 |
| knowledge | 10 | 10 |
| sandboxes | 3 | 3 |

The numbers come from the labs, so they change when a lab changes.

## Context

0014 wanted a fact that a server has seen. `/api/check` is one: Learn runs the lab's own command on the learner's Fleet computer and reads the exit code. Until now it told the browser and forgot it.

A step marked `runs_on: own` or `check: hand` ([0010](0010-a-lab-never-leaves-you-stuck.md)) runs on the learner's own computer, or is judged by the learner. Learn cannot see it.

## Decision

1. **What counts.** Every step that is not `own` and not `hand`. `src/lab-certificates.js` works this out from the labs, so no list is kept by hand.
2. **Mixed courses.** The certificate needs all steps that Learn can check, and says "10 of 20 lab steps were checked by a command. The other 10 were not checked."
3. **Where it is kept.** In the person's Durable Object: `labs`, a time for each step, and the certificate beside the one of 0022. No new binding and no new route. A check that passes asks the store once more, inside the same request to Learn.
4. **A step that was not saved** still passes. The page says so and asks for one more press.
5. **It stays.** A certificate that is there does not change when a lab gets more steps. It says how many were checked on its day.
6. **Earlier work.** Steps that passed before this change were never written down on the server, so they need one more Check. The page says so.
7. **Deleting.** "Delete my results" takes the steps and the certificate. A person who has only lab steps sees the button too. The time of the delete stays for a short while (10 minutes, or up to 3 days with the date of the last exam), so a check that is running then is not stored after it.
8. **Public.** Only after "Make public": what 0022 shows, with the two numbers in place of the repository and the app.

## What it does not prove

The computer belongs to the learner, who could change a program so that a command ends well. A learner can also copy the solution. The certificate says "not supervised", and a course certificate is not the certification (0030). A stronger check would need a computer that the learner does not control.

## Considered options

| Option | Good | Bad |
| --- | --- | --- |
| **All steps that Learn can check, with the numbers (chosen)** | Honest, and nobody needs Docker or a GPU for it | "10 of 20" looks half done, and in a way it is |
| Only courses where every step is checked | The simplest sentence | Three courses |
| Count "I did this" too | Every course with a lab | Nobody can believe it (0010, 0014) |
| A button "Get my certificate" | One place that decides | One more thing to find. It is there only when a lab lost a step later |

## Consequences

Good: the work is seen once and counts at once, and a learner can start on one computer and finish on another.

Bad: Learn now keeps which lab steps a person passed, which it did not before; `PRIVACY.md` says so. A lab step that breaks for everybody also blocks the certificate, so the monthly run of all labs matters more.
