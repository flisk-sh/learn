---
title: What a project is, and when you need one
minutes: 6
icons: [skills]
sources:
  - [Projects in Claude Code, https://code.claude.com/docs/en/claude-projects]
  - [Projects redesigned, https://claude.com/blog/projects-redesigned]
---
A normal session with Claude is one conversation about one task. A **project** is one conversation about a goal, and Claude starts the sessions for you.

This course is by Flisk. Anthropic did not make it or check it. Projects are in beta, so a button can move: when a page here and the [official documentation](https://code.claude.com/docs/en/claude-projects) differ, the documentation is right. We read it in December 2026.

## The four parts

| Part | What it does |
| --- | --- |
| **Project conversation** | You write here. Claude is the **coordinator**: it answers short questions and turns work into threads |
| **Thread** | A worker. A session of its own that does one piece of work and reports back |
| **Standing context** | Instructions, memory, repositories and files that new threads start with |
| **Overview** | The list of threads, and which of them wait for you |

A thread normally runs in the cloud, so it goes on when you close your laptop. Each cloud thread has its own copy of the **repository**, the folder with your code and its history. It works on its own **branch**, a side line of that history, and then opens a **pull request**: it asks to put its change into the main line. Two threads cannot overwrite each other's files, but their pull requests can still conflict, like those of two people who changed the same sentence.

The coordinator sees what threads **report**. It does not see every step they take. The full result is in the thread.

## What you see

This is our own sketch, not a picture of the product. Names and places can differ on your screen:

```text
┌ Threads ─────────────────┬ Project conversation ─────────────────────┐
│ Overview                 │ You:    The booking page is slow, and     │
│                          │         the contact form shows an error.  │
│ Waits for you            │ Claude: Two different things, so I start  │
│   Fix the contact form   │         two threads.                      │
│ Working                  │           > Speed up the booking page     │
│   Speed up booking page  │           > Fix the contact form          │
│ Done                     │                                           │
│   Correct the price      │ [ Write to the project...               ] │
└──────────────────────────┴───────────────────────────────────────────┘
```

On the left, each line is a thread, sorted by whether it needs you. On the right you talk to the coordinator. Open a thread to read its full result and to answer it.

## When a project is right

Use one when the goal lasts longer than one session and new tasks keep coming:

- One change across many repositories.
- One service whose bugs and requests you keep sending.
- A migration or a build that is too big for one session.
- Work without code, such as questions about a folder of documents.

## When something else is better

| You have | Use |
| --- | --- |
| One task, such as one flaky test | One cloud session |
| Work where **every** task needs your own machine | A local session |
| One job on a schedule, with nothing to discuss | A scheduled task alone |
| A team that gives Claude work together in Slack | Claude Tag. A project belongs to one person and cannot be shared |

A project uses up your plan faster than one session. Several threads run at once, and the coordinator reads their reports.

## Not the old projects

In claude.ai you may also have **classic projects**. They group chats and files. They have no threads and no coordinator.

## Try it

Write down one goal of your own that has already needed three or more sessions. You will use it in the next lesson.

<details><summary>An example</summary>

"Our booking site answers fast and has no open errors." It needed a session in October for a slow page, one in November for a broken form, and one last week for a wrong price. The goal stays, and new tasks keep coming.

</details>
