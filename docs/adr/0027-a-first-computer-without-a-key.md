# 0027. A first computer without a provider key

Status: Decided by the owner (2026-12-26): option A. Options B and C are rejected, and nothing changes.

## In short

A beginner has to sign in with GitHub, open an account at a provider, make a key and paste it before the first `pwd`. We can pay for one short computer for each person, or run the simplest commands in the browser tab for free. The advice is one paid computer a person, with a hard limit of $1 a day.

## Context

- Since [0020](0020-a-computer-beside-every-lesson-with-commands.md) a lesson with commands has a computer beside it. 18 lessons have a Run button. The computer belongs to the learner, on the provider they connected.
- E2B gives a new account $100 once and asks for no card, so the key costs a learner nothing. It costs time and trust, at the moment they know least.
- We do not know how many people stop there. Nothing counts it.

## Options

| | What the learner does first | What it costs us | What works |
| --- | --- | --- | --- |
| A. As today | GitHub, a provider account, a key | $0 | Everything |
| B. A Linux in the browser tab ([linux2wasm](https://github.com/flisk-sh/linux2wasm), which Chat uses) | Nothing, not even sign in | $0 | Shell and Python. No Node, no internet, no Flisk. The first load is up to 16 MB, and files are gone after a reload |
| C. One computer a person, paid by us | GitHub only | $0.054 for 30 minutes on E2B ($0.109 an hour) | Everything, for 30 minutes |

B alone is not enough today: no lesson has only shell commands. The first lesson has four of them, and then asks for `node --version`.

What C can cost at most, with a limit a day that Fleet refuses to pass:

| Limit a day | First computers a day | A month at most |
| --- | --- | --- |
| $1 | 18 | $30 |
| $3 | 55 | $90 |
| $5 | 92 | $150 |

An E2B account without a monthly plan runs 10 computers at once. More at the same moment needs the plan of $150 a month. When the limit is reached, the page asks for the learner's own key, as today.

## Advice

C with $1 a day: one computer for each GitHub account, once, for 30 minutes. It removes the largest step for every lesson, and the worst case is known. Two things have to be true first:

- Fleet counts and refuses by itself, as it does for agents ([agent access](https://github.com/flisk-sh/fleet/blob/main/docs/adr/agent-access.md)). A learner's code could otherwise use our account for something else, such as mining.
- We read E2B's terms on giving computers to other people through our account. This was not done yet.

B is a good second step for a course that needs only a shell or Python.

## Decision

A. A learner connects their own provider, as today. C could cost up to $30 a month, and the budget is $0. Look again when Learn counts how many people stop before their first command.
