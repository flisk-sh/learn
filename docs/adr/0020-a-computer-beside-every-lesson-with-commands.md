# 0020. A Fleet computer beside every lab, and every lesson with commands

Status: Accepted (2026-12-24). The owner asked for it, for the terminal lesson and then for every page like it. Adds to [0001](0001-one-learning-site.md) and [0010](0010-a-lab-never-leaves-you-stuck.md).

## In short

A lab has the learner's Fleet computer on the right: a terminal and an editor. A lesson had none, also when it was about the terminal. Now a lesson that shows a command, or names a file to write, has the same computer, and a **Run** button on its commands. The few pages that need Docker, Tilt or the learner's own sign-in say so.

## Context

- "The terminal, and your first command" asked a beginner to open a terminal and gave none. The page looked as if the computer had been removed.
- It had not been removed. When Learn became static pages on 2026-12-22 (0001), only the lab page was given the panel.
- On a phone, a lab's panel was below all of its steps, so it looked missing there too.

## Decision

1. **The content decides, not a list.** The build reads each lesson. A `bash` command that a Fleet computer can run, or `files:` in the front matter, gives the page the panel. A new lesson gets it without anybody remembering.
2. **The exceptions are said on the page.** A command that needs Docker, Tilt, a running stack, a local server or a coding agent is marked "Runs on your own computer". A lesson with only such commands has no panel and says why. `computer: own` in the front matter does the same for a lesson that needs the learner's own sign-in.
3. **Labs keep the rule of 0010.** Every lab with at least one Fleet step has the panel. Six labs have none, because every step needs the learner's own computer: 42, 43, 60, 61, 70 and 77.
4. **`cd` works in a lesson.** Each command is a new shell on the computer. A lesson teaches `cd`, so the folder is remembered between commands, and a file opens where the learner is. A course has one folder, `lessons/<course>`, so a file from one lesson is there in the next. Labs do not change: a check needs a folder that is always the same.
5. **Run is for commands that work as they are.** One with a key, an id or a path to fill in has only Copy.
6. **A first command is quick.** In a lesson, `uv` and `flisk` are installed only when the command names them.
7. **On a phone the computer is above the text**, for labs and lessons.
8. **The computer looks like one terminal window** (added 2026-12-24, after the owner found the first design odd). The prompt is inside the output and shows the folder, which is what a lesson about `cd` needs. Files open as tabs in the same place, and text that is not saved stays there. Help is under "About this computer".
9. **A stopped computer is replaced, not reported** (added 2026-12-24, after the owner met "That computer has stopped" on the live site). A provider stops a computer after about an hour and the page cannot know. The next command opens a new one, puts the saved files back and runs there, once. Only a second failure is shown.
10. **The browser tests run on every pull request.** They were written and never ran in CI, and their computers only pretended. Now lesson commands run in a real shell, and one test takes the computer away in the middle. 
11. **Every Run button was pressed on a real computer** (2026-12-24, E2B, `scripts/real-check.mjs`). The first run found what no stand-in could: E2B's computers have Node 20.9 and Flisk needs 22.12, so every `flisk` command failed. A newer Node was put in the learner's home first, in about 7 seconds. Since Flisk 1.4.92 runs on Node 20.9, this happens only on a computer with an older Node than that.
12. **Every lab step that a computer can do was run on a real one too** (2026-12-25, E2B, `scripts/real-labs.mjs`). The first run passed 74 of 105 steps. E2B's basic computer has 473 MB of memory, not the 4 GB that Fleet asks for, so Linux killed even the smallest model. Learn now makes 3 GB of swap space first when memory is under 2 GB, which takes a tenth of a second. Lab 44 used `time`, which its plain shell does not have, and lab 54 did not ask for the model key that it needs.
13. **A step of a lab with a model may run for four minutes, and the page counts the seconds** (2026-12-25). With the smallest useful model on the computer itself, up to 14 steps in labs 14, 23, 40, 44, 45 and 54 need more than 60 seconds; the slowest that finished took 171. A silent request was cut off in a five-minute run, so four is the most. The lab says before the first step that a hosted model is faster. A provider that waits for less keeps its own limit.

Fleet does not change. The computer is still the learner's own, from the provider they connected, and signing in is still needed to open one. Reading needs neither.

## Considered options

- **The panel on every lesson.** Rejected: a lesson with nothing to type would ask for a sign-in for no reason.
- **A list of lessons in `courses.yaml`.** Rejected: a list is what somebody forgets, and that is how this happened.
- **A real terminal over a WebSocket.** Better for programs that ask questions, such as `node` with no file. Fleet runs one command at a time, so it is a Fleet change first.
- **A pretend terminal in the browser**, with no sign-in. Easier to start, but it teaches a computer that does not exist.

## Consequences

Good: the first lesson of the first course can be done on the page. Tests fail when a lesson with commands has neither the computer nor the reason.

Bad: a beginner still has to sign in and paste a provider's key before the first `pwd`. That is the largest step left, and it needs a decision about who pays for a first computer. A web page made on the computer cannot be opened from it yet. The rule reads commands with a pattern, so a new kind of command that cannot run there needs a word added to `src/lesson-computer.js`.
