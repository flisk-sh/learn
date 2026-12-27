---
title: Decide who decides
minutes: 8
icons: [skills]
sources:
  - [direct-agents in Flisk Skills, https://github.com/flisk-sh/flisk-skills/blob/main/skills/direct-agents/SKILL.md]
  - [Unblock a thread, https://code.claude.com/docs/en/claude-projects#unblock-a-thread-waiting-on-approval]
  - [Auto mode, https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode]
---
Flisk is built with many projects and one owner. This is our experience, not a measurement: agents often build faster than the owner can answer. **Then the time goes on waiting for a yes**, on asking for the same yes twice, and on reports that do not show whether an order was heard. More agents do not fix that. Clear rules do.

## Three kinds of change

| Change | Who says yes |
| --- | --- |
| Easy to undo, inside the agreed goal | The thread or the coordinator. It tells you what it chose |
| Small, tested, can be undone, and goes live | You, each time, or a **standing yes** that you gave |
| Money, access, secrets, privacy, deleting, public releases | You, each time |

A standing yes is a sentence such as "Merge fixes when all checks pass and no comment is open". Only you can give it. Claude must not guess it from "ok". Write it into the instructions, so that no thread asks again.

## Where a yes must be given

A thread that waits for a **permission prompt** waits inside that thread. "Go on" in the project conversation does not answer it. Open **Overview**, look under **Waiting on you**, and answer there.

## Auto mode is not a wall

Threads run in auto mode when it is available. A second model checks actions before they run and blocks the ones that look risky, so you are not asked about each command. Boris Cherny works this way too.

It lowers the number of questions. It does not promise safety. Put the hard limits where no model can talk its way past them:

- In GitHub, require checks to pass before a merge to the main branch.
- Keep work that waits for you as a **draft** pull request.
- Give a thread only the access that its work needs.

An instruction such as "at most two threads" is a request. A branch rule is a limit.

## Ask well, answer well

A good question to you has one decision, a recommended answer, and what happens in each case. When you get five questions in one message, ask for that form.

When you answer, say what your yes covers. "Yes, merge the two text fixes, not the price change" saves the next question.

## Try it

Write three lines for your own project: what Claude may decide alone, what has your standing yes, and what always waits for you.

<details><summary>An example</summary>

- Alone: texts, colours, tests, and which of two tools to use, as long as it can be undone.
- Standing yes: merge fixes when all checks pass and no comment is open.
- Always me: prices, emails to customers, deleting data, new accounts.

</details>
