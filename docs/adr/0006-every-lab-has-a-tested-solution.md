# 0006. Every lab has a worked solution, and a test runs it

Status: Accepted (2026-12-22). Adds to [0001](0001-one-learning-site.md).

## In short

Each lab gets a worked solution in `solutions/<lab id>`. A test copies it to an empty folder and runs the lab's own commands on it. A lab whose commands do not work fails the test before a learner meets it.

## Context

A lab tells the learner which files to write and which command checks them. It has no starter files, so nobody could run a lab without writing it first, and most were never run.

- Labs 1, 2 and 3 were run on a real Fleet computer on 2026-12-22. Two of the three failed, and #116 fixed them.
- Lab 52 is the first with a solution. Its published commands failed on a correct answer: `uv run pytest` does not find the learner's `gateway.py`. This pull request fixes them.
- Labs build on each other (54 needs seven others), but each lab has its own folder on the computer, and no lab says how to bring the earlier files.

So 25 labs have never been checked, and we should expect more of them to be broken.

## Decision

1. **A solution for each lab** in `solutions/<lab id>`, with exactly the files that the lab asks for.
2. **The test uses the lab's own commands.** `bun scripts/test-labs.mjs` reads them from `content/labs`, so the two cannot differ. A step passes when its command ends without an error and the files it names exist. `bun scripts/real-labs.mjs` sends the same commands to a real Fleet computer, as the page does, with its 60 seconds a step. It needs one click of a person, so it is run by hand.
3. **It runs on a GitHub runner,** which has Docker, so the seven Docker labs are tested too. It runs when a lab or a solution changes, for those labs only, and for all of them once a month.
4. **No keys.** Labs that call a model use a small local one in the test. The test proves that the commands work, not that the model answers well.
5. **What a runner cannot do is checked by hand,** and the lab's file says when: lab 24 (needs a Mac or a GPU), lab 31 (needs your own coding agent) and the inspector steps of lab 32.
6. **A lab that continues another says so,** with the command that copies the earlier files.
7. **A product that is down does not block a change** (2026-12-24). The Platform course calls more than 20 live products. A step that gets a clear "down" or "busy" answer is tried three times; then a pull request gets a warning, and the monthly run fails.
   The monthly run also tells Flisk Traces which product failed, through the same open address as the "It did not work" button. Trace watch then files it with the product. It runs on the 3rd at 04:41 UTC, when the free AI allowance is fresh.
8. **Learners can see the solution** at the end of the lab. A solution of up to 8,000 characters opens on the page itself (since 2026-12-28); a bigger one is a link to GitHub.
9. **What a lab says about Windows is run on Windows.** Lab 70 says that its commands work in PowerShell, so a Windows runner runs them (since 2026-12-28).

## Considered options

- **Run every lab by hand on Fleet.** Rejected: it costs money on a provider account each time, has no Docker, and is out of date after the next change.
- **Check only that the commands are valid.** Rejected: lab 52's commands were valid, and still could not work.
- **Give starter files instead.** That changes what a learner practises. A solution to compare with keeps the exercise.

## Consequences

Good: a broken lab is found by us. A learner who is stuck can look.

Bad: 25 more solutions have to be written, and someone can copy an answer without trying. Labs prove nothing to anyone else, so that is their loss only.
