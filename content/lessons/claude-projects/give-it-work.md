---
title: Ask for a result, not for steps
minutes: 7
icons: [skills]
sources:
  - [Boris Cherny on how he uses Claude Code (December 2026), https://x.com/bcherny/status/2135821781680509089]
  - [A summary of that post with examples, https://news.sulat.com/2026/12/24/boris-cherny-claude-code-workflow/]
  - [Your first batch, https://code.claude.com/docs/en/claude-projects#your-first-batch]
---
Boris Cherny created Claude Code at Anthropic. In December 2026 he published how he works with it, and most of that work now happens in projects. One of his habits changes your results at once: **describe the goal, not the steps**.

## The same wish, twice

Too many steps:

```text
Run every test in tests/unit five times. Write the results to
results.txt. Then show me the list so that I can confirm it.
```

A result, in the words of his own example:

```text
fix the root causes for all our flakies. use the data from ci
to find flakes. be exhaustive. do it weekly.
```

(*Flakies* are tests that sometimes pass and sometimes fail with the same code. *CI* is the computer that runs all tests for each change.)

The second one says what must be true at the end, where the evidence is, how far to go and how often. Claude finds the steps.

## The four parts of a good order

| Part | Example |
| --- | --- |
| **Goal** | The checkout page opens in under one second |
| **Done means** | Measured on the live page, before and after |
| **Limits** | Do not remove a feature. At most three pull requests |
| **Yes in advance** | You may merge when all checks pass |

Leave the last one out when you want to look first.

His example is short because his team's rules are already written down. When yours are not, put all four parts into the order:

```text
Fix the root causes of all our flaky tests. Find them in the CI
results of the last two weeks.
Done means: 20 runs in a row pass, and you show me the list.
Limits: do not skip or delete a test. At most three pull requests.
You may merge when all checks pass.
```

## Your first batch

Do not start with ten tasks.

1. Send **one small real task**.
2. Open its thread when it is done. What did it assume? What could it not reach?
3. Put the missing answer into the instructions, not only into that thread.
4. Then send more. At first, ask Claude to propose threads before it starts them and to run two at a time.

You can say such wishes in the conversation: "Reuse the same thread for follow-ups", "Only post when something finishes or is blocked", "Answer that here, do not start a thread". They are requests that Claude keeps to, not hard limits.

## Ask for more than you think is possible

Another of his habits: try a task that seems too hard, and try again some months later if it fails. Not "fix this test" but "fix all of them and keep them fixed".

When a result is wrong, he suggests asking what Claude could not see. The answer is often a tool or a document that a new colleague would also have needed.

## Try it

Take the last request you typed to an AI. Write it again with a goal, a "done means" and one limit.

<details><summary>An example</summary>

Before: "Can you look at the contact form?"

After: "Every message from the contact form reaches our inbox. Done means: you sent three test messages from a phone and a computer, and all three arrived. Do not change the look of the form."

</details>
