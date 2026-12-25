# 0010. A lab never leaves you stuck

Status: Accepted (2026-12-23) for `runs_on`, the "I did this" button and the hints after a failed check, which the owner asked for. Two points are Proposed and need the owner's decision; they are named under Consequences. Adds to [0001](0001-one-learning-site.md) and [0006](0006-every-lab-has-a-tested-solution.md).

## In short

A lab or a step can say `runs_on: own`. The page then says that it runs on your own computer, lets you copy the command, and has an honest way to finish it: an "I did this" button that records what you said, not what a command proved. A failed check says what to do next. Labs 01 to 03 and every other lab with the same problem are fixed. The exam does not depend on any of this.

## Context

A Fleet computer is small, new and has no Docker or Tilt, by design. A learner is stuck when the page asks for something that computer cannot give and offers no other way on. The audit in `docs/audit-2026-12-23.md` found these kinds:

1. **Needs your own computer.** 10 labs have 29 steps that need Docker, a GPU or a coding agent (labs 20, 21, 22, 24, 31, 32, 41, 42, 43 and 53). The page still shows a "Check" button that runs on Fleet and can only fail. Nothing says "do this elsewhere", and nothing lets you record that you did.
2. **A check that says pass when the thing failed.** Lab 01 step 2 ran `flisk doctor | grep -E '✓|✗'`. `flisk doctor` exits 1 when Docker or Tilt is missing, but the pipe returns the exit code of `grep`, so the step passes with "Step passed." under a list of ✗ lines and "Doctor failed". If the report does not print in 60 seconds, or `flisk doctor` stops before any ✓ or ✗ line, `grep` finds nothing, exits 1, and the step can never pass: the learner is stuck on the lab about checking the machine.
3. **A step that cannot run twice.** Lab 02 `mkdir my-app && cd my-app` fails the second time. The `cd` is lost, because each command is a new shell, so `flisk project --yes` ran in the lab folder and not in `my-app`.
4. **A check that does not say what to do.** After a failure the page said "Not yet (exit 1). You pass when: …". Nothing named a missing key, a file to write, a timeout or an earlier lab.
5. **A failed re-check took back a pass.** `mark(step, false)` removed the step from saved progress.
6. **A key had nowhere to go.** 10 labs need an OpenRouter key and a model name. Each lab has its own folder, so each needs its own `.env`, but only lab 11 mentioned one, and no step had an Edit button for it.
7. **An earlier lab is needed and not shown.** `continues` was shown, `after` and "Lab 21 done" were not enforced or even linked.

## Decision

1. **`runs_on: fleet | own`** on a lab (default for its steps) or on a step (wins). Default `fleet`. Any other value fails `scripts/labs-data.mjs`. `check: hand` stays as it is: the lab test skips the step, and the page treats it as a step the learner judges.
2. **A step on your own computer** (`runs_on: own` or `check: hand`) shows "Runs on your own computer, not on the Fleet computer." (or "You check this one yourself."), the command with a Copy button, "You pass when", and the button **I did this on my computer**. It has no Check button, and `/api/check` answers 409 for it without calling Fleet. A lab where every step is like that hides the Fleet computer and says so.
3. **An honest finish.** What the button records goes to its own browser key, `learn:self`, `{ lab: [step ids] }`. A step that a command checked stays in `learn:done`. The page draws the first with a dashed border and the words "Marked done by you. The site did not check this step." A step that was not checked never looks checked. You can undo the mark.
4. **Progress.** A lab counts as finished when the steps in `learn:done` and `learn:self` together reach its number of steps, so the course page and the "Continue" button work as before. The row of a lab with self-marked steps carries `data-byself`. Both old and new progress stay valid: `learn:done` has the same shape, and a lab that was finished stays finished.
5. **A failed check says what to do next.** `/api/check` returns `hints` for a failure: the step's own `hint` first, then causes read from the exit code and the output (timeout 124 or 137, command not found 127, a missing key, Docker, a missing file, a lab that continues another). There is always at least one hint. A failed check no longer removes a step that passed before.
6. **Keys.** A lab with `env: [OPENROUTER_API_KEY, MODEL]` gets an **Edit .env** button at the top, with the two names as a template. The check hint for a missing key points at it.
7. **Earlier labs are linked.** A lab with `continues` or `after` says "Do these first" with links, and the page notes ones with no progress in this browser.
8. **Lab 01** step 2 passes when the report prints, and its text says that ✗ for Docker and Tilt is expected on a Fleet computer. It stops after 45 seconds so the 60-second limit does not hide the output. Lab 02 steps can be run again. Lab 03 no longer says that it uses the project from lab 02.
9. **The exam** reads nothing of lab progress (`src/exam.js` and the exam pages do not touch `learn:done` or `learn:self`). A test says so.
10. **Course agents** write `runs_on: own` on any step that needs Docker, Tilt, a GPU, a coding agent or a product on the learner's laptop. A test fails when a step with `docker`, `flisk up`, `tilt` or `claude mcp` in its command is not own or hand.

11. **A check can fail** (added 2026-12-25). Four checks ended in `echo "exit $?"`, which always ends well: labs 14, 33, 51 and 54 passed also when the work was wrong. A test now refuses that. The attack test of lab 54 also fails when the model answered nothing, because silence is not a defence.
12. **Without a sign-in, every step has "I did this on my computer"** (added 2026-12-25), so a whole lab can be finished on the learner's own computer. It shows as marked by them.
13. **Steps that arrive in a link count as marked by the learner** (added 2026-12-25). Anybody can write such a link, so it never makes a step look checked.

## Considered options

- **Make every lab run without Docker.** Rejected: a lab on Docker or Tilt that does not run Docker teaches nothing, and Fleet has no Docker by design.
- **A Fleet computer with Docker.** Not ours to decide. It is a Fleet change, and a free plan has no room for it.
- **Count "I did this" as a pass in `learn:done`.** Rejected: it would show a step as checked that nobody checked. A badge or a certificate later must be able to tell the two apart.
- **Hide the steps that need an own computer for signed-in learners.** Rejected: they are the point of the lab.
- **Ask for proof on an own step** (paste the output). Considered. It is more honest but it is a form, it asks for output that may hold secrets, and a copied answer proves little more. Left out for now.

## Consequences

Good: no step ends in a button that can only fail. Every failure has a next move. A learner with only a Fleet computer can still reach the end of a lab, honestly, and a later badge can count machine-checked steps only.

Bad: "I did this" can be pressed without doing it. That is the learner's loss only, as in ADR 0006. The hints come from patterns in the output, so a failure we did not foresee gets the general hint.

Proposed, for the owner to decide:

- **Does an own step count toward finishing a lab and a course?** Now it does, shown apart. The alternative is that the course page says "3 of 4 checked, 1 by you", or that a badge needs checked steps only.
- **Optional steps.** A learner with no own computer still has to mark a step that they could not run. A `optional: true` that does not block "Finished" would fix that, but it changes how the course page counts steps (`lab:<id>:<n>` carries only a number), and that page belongs to the learning path.
