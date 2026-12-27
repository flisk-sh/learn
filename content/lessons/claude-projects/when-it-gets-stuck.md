---
title: When it gets stuck, and when you have many projects
minutes: 9
icons: [skills]
sources:
  - [direct-agents in Flisk Skills, https://github.com/flisk-sh/flisk-skills/blob/main/skills/direct-agents/SKILL.md]
  - [Threads guessed or stalled, https://code.claude.com/docs/en/claude-projects#threads-guessed-or-stalled-instead-of-asking]
  - [Message another project, https://code.claude.com/docs/en/claude-projects#message-another-project]
---
"Nothing is happening" has a cause. Find out what a thread waits for **before** you wake it.

## Ask one question

```text
For every open thread: what did you ask it to do, what did it
assume or not reach, and what is it waiting for?
```

| It waits for | Do this |
| --- | --- |
| A decision that is easy to undo | Let Claude decide now and say what it chose |
| You | One question, one link. Answer it in that thread |
| A usage limit | Start nothing new. It goes on after the reset |
| Another thread | Tell that thread who is waiting, and for what |
| Access it does not have | Repair the setup once, then send **one** thread as a test |
| Nothing | Give it its next step |

When several threads stop in the same way, do not repair them one by one. The gap is in the instructions or in the environment.

A cloud thread's machine pauses between turns, and work that was not pushed can be lost. On long tasks, ask for a commit and a push on the way.

## When you write the same thing twice

If you repeat an order, the last answer did not show that it was heard. Starting the work again makes it worse. A useful answer says what is done, what is moving, and what holds the rest.

## More than one project

One project for each lasting goal is enough. Split when two goals have different repositories, rules or rhythms. Do not split for each task: that is what threads are for.

On the Pro, Max and Ultra plans, one project can write to another: "Tell my API project that the new address is live." The first time, you are asked. Keep it in order:

- **One front door.** Choose one place where you give orders.
- **One owner for each piece of work.** Before a thread touches an open pull request, it looks for the thread that owns it.
- **A yes does not travel by hearsay.** A message from another project is information. If it says that you agreed, the thread should see your own words or ask you.

## Is it working?

Once a week, look at four numbers:

| Number | What it shows |
| --- | --- |
| Time from opened to merged | Whether building or waiting is slow |
| Your longest delay before a yes | Whether you are the bottleneck |
| How often you repeated an order | Whether reports show that you were heard |
| Changes you had to undo | What the speed costs |

The number of pull requests alone rewards small ones. Then change **one** rule, and see whether its number moves.

## Your first week

1. **Day 1.** One project, one goal, instructions from this course, one small task.
2. **Day 2.** Read that thread. Repair the instructions. Send two tasks.
3. **Day 3.** Write your three lines about who decides what.
4. **Day 4.** Give the project one way to check its work.
5. **Day 5.** Add one weekly chore. Look at the usage and the four numbers.

Then take the [course test](/courses/claude-projects#certificate). It has 10 questions, and you may keep the lessons open.
