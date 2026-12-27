---
title: Done means checked
minutes: 7
icons: [skills]
sources:
  - [verify-change in Flisk Skills, https://github.com/flisk-sh/flisk-skills/blob/main/skills/verify-change/SKILL.md]
  - [steward-pr in Flisk Skills, https://github.com/flisk-sh/flisk-skills/blob/main/skills/steward-pr/SKILL.md]
  - [Review a thread's pull request, https://code.claude.com/docs/en/claude-projects#review-a-threads-pull-request]
  - [Boris Cherny on how he uses Claude Code (December 2026), https://x.com/bcherny/status/2135821781680509089]
---
You cannot watch ten threads. So each thread must be able to see for itself whether its work is right. Boris Cherny has given this advice for a year and still calls it relevant: **give Claude a way to check its work**.

## Look at the thing itself

Passing tests show that the tests pass. They do not show that the page works.

| You changed | The check |
| --- | --- |
| A page | Open it, use it, look at phone width and desktop width |
| A command | Run it with real values, read the output |
| An API | Send a real request, read the status **and** the answer |
| A scheduled job | Run it and read the log. A green run may have skipped the step |

Then show that the check can fail: run it once without the change. A check that is always green proves nothing.

If there is no way to check, that is the first task. One command that starts the app with test data helps every later thread.

## Four words that are not the same

Ask for these words in reports, and accept each one only after it was confirmed:

1. **Sent**: the order is with a thread.
2. **Started**: the thread is working.
3. **Merged**: the change is in the main branch.
4. **Live**: users have it, and somebody looked.

Many misunderstandings are one of these words used for another. "Done" can mean all four.

## From open to merged

A cloud thread that opens a pull request also watches it: it repairs failing checks and answers review comments. A pull request is ready when three things are true:

- All checks passed.
- No review comment is unresolved.
- Nobody still asks for a change.

Let Claude review the code too, in a **new** thread that did not write it. The writer repeats its own assumptions.

Two things a thread must never do to get to green: skip a test, or weaken a check.

## Read less, but read the right part

Look yourself at what is hard to undo: the structure, the data, money, access, and what users see. For the rest, ask what was run and what was seen. "I could not check this part, because..." is a good report. "Should work" is not.

## Try it

Write one sentence for your project: "A change is done when ...". Put it into the instructions.

<details><summary>An example</summary>

"A change is done when it is live, you opened the changed page on a phone and a computer width, and you wrote down what you saw."

</details>
