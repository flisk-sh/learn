---
title: Let the chores run, and know what they cost
minutes: 7
icons: [skills]
sources:
  - [Scheduled tasks, https://code.claude.com/docs/en/routines]
  - [Usage and cost of projects, https://code.claude.com/docs/en/claude-projects#usage-and-cost]
  - [weekly-upkeep in Flisk Skills, https://github.com/flisk-sh/flisk-skills/blob/main/skills/weekly-upkeep/SKILL.md]
  - [optimize-to-target in Flisk Skills, https://github.com/flisk-sh/flisk-skills/blob/main/skills/optimize-to-target/SKILL.md]
---
Some work is never urgent and always gets worse: dead code, slow checks, old documents, tests that fail now and then. Give it to a schedule.

## A scheduled task

Ask in the project conversation, for example:

```text
Every Monday morning, find the slowest step of our CI from the last
week. If it takes more than 3 minutes, bring it under 3 minutes. Open
at most two pull requests. Write the time before and after in each.
If every step is under 3 minutes, change nothing and say so.
```

It runs in the cloud as a thread of the project. The shortest interval is one hour. What it does with your GitHub account or your connectors appears under **your** name.

A good chore has four things:

- **A result**, not a list of steps.
- **A number** before and after, measured the same way.
- **A cap**, such as two pull requests.
- **Permission to do nothing.** Otherwise it invents work.

The saved text is an order, but it is not your yes. A run on Monday has no more rights than a thread on Friday, so merging and deleting still need the approval you agreed on.

If a fixed rule can do it, such as formatting or version updates, use a CI job. Keep Claude for what needs judgement.

## A number as the goal

"Make it faster" never ends. "Under 500 ms, measured on the live page, keep trying until you are there" does. Claude can measure, change one thing and measure again.

## What uses your plan

- **Each running thread** is a full session. So three threads that work for an hour use about as much as three sessions of an hour, and the conversation comes on top.
- **The conversation** costs too: the coordinator reads the reports.
- **A watched pull request** wakes its thread when a check fails or a comment comes.
- **An idle project** uses nothing until something wakes it.

At the limit, threads wait and by default go on when the limit resets.

## Use less

- Run fewer threads at a time.
- Choose a smaller model or a lower effort for simple work.
- For **new** work, start a new thread. A thread that has been quiet for long must read its whole conversation again. For a **follow-up** to work that a thread has just done, use the same thread: it still knows the case.
- Start chores weekly, not hourly. If most runs find nothing, make them rarer.

**Project settings**, then **Usage**, shows the tokens for each thread.

## Try it

Name one thing in your work that gets slowly worse. Write the order for a weekly chore with a number, a cap and permission to do nothing.

<details><summary>An example</summary>

"Every Monday, check all links on our site. Repair the broken ones in one pull request. Write how many you checked and how many were broken. If none is broken, change nothing and say so."

</details>
