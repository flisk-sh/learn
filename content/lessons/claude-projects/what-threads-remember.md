---
title: What threads know, and where to write it down
minutes: 8
icons: [skills]
sources:
  - [Give a project standing context, https://code.claude.com/docs/en/claude-projects#give-a-project-standing-context]
  - [What threads pick up from your repositories, https://code.claude.com/docs/en/claude-projects#what-threads-pick-up-from-your-repositories]
  - [save-learnings in Flisk Skills, https://github.com/flisk-sh/flisk-skills/blob/main/skills/save-learnings/SKILL.md]
  - [project-principles in Flisk Skills, https://github.com/flisk-sh/flisk-skills/blob/main/skills/project-principles/SKILL.md]
---
A thread ends, and the next one starts without its conversation. If you correct the same mistake twice, the first correction was written in the wrong place.

## Which place for what

| What you know | Where it goes |
| --- | --- |
| A rule for every thread of this project | **Project instructions** |
| A decision or a trap found on the way | **Project memory**. Say "remember this" |
| How to build and test one repository | `CLAUDE.md` in that repository, a text file that Claude reads first |
| A procedure with several steps | A **skill**, a file with instructions that Claude opens when the task fits |
| A mistake that a machine can find | A **test**, or a check in **CI**, the computer that tests each change on GitHub |
| Why you chose A and not B | A short **decision record** in the repository: one page with the choice and the reason |

Choose the strongest place that fits. A test catches a mistake every time. A note only helps when somebody reads it.

## Memory is notes, not truth

Each cloud thread reads the index of the project memory when it starts, and opens the other notes when it needs them. So:

- Keep each note short, and give it a name that says when to read it.
- Write the date beside a fact that can change.
- Delete a note that is no longer true. An old note misleads with confidence.
- Never store a password or a key there.

You can read and delete the notes in **Project settings**, under **Memory**.

## What does not come along

From a repository, a cloud thread loads `CLAUDE.md` and the skills. It does **not** load three other things from it:

- **Hooks**: commands that Claude Code runs by itself at a fixed moment, for example before each commit.
- **Permission rules**: the list of what Claude may do without asking.
- **MCP servers** from `.mcp.json`: connections to other services, such as your calendar or your database. Connect those to your claude.ai account instead.

If a hook stops bad commits on your computer, it does not stop them in a cloud thread. Do the same check in CI.

## Write your principles down

A model that does not know your principles uses its own. Boris Cherny keeps short files about the product, the design and the security in the repository. Our skill `project-principles` writes the same three:

- `PRODUCT.md`: who it is for, and what you do not build.
- `DESIGN.md`: how a screen should feel, and which parts to reuse.
- `SECURITY.md`: what you protect, and **what you accept**. Without the last part, an agent adds sign-ins and warnings that nobody wanted.

Link them from `CLAUDE.md` and say when to read each one. A file that nothing links to is not read.

## Try it

Think of the last thing you had to tell an AI twice. Find its row in the table, and write it there.

<details><summary>An example</summary>

"Our prices are without tax." It is true for the whole project, so it goes into the project instructions. Better still is a test that fails when a page shows a price without the words "plus tax", because a machine can find that.

</details>
