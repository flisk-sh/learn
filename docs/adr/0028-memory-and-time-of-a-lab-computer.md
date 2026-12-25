# 0028. Memory and time of a lab computer

Status: Accepted (2026-12-25) for the time and for a hosted model, which are live. The memory is Proposed: more of it costs money, so the owner chooses.

## In short

An E2B computer has 473 MB of memory, not the 4 GB that Learn asks for. Learn adds swap space and gives a step with a model four minutes. More memory costs a learner 7 to 52% more an hour, and nobody has measured yet that it helps.

## Context

- E2B takes the memory from a template. Its basic one has 2 vCPU and 512 MB, and a request cannot change that ([E2B](https://docs.e2b.dev/faq/calculate-sandbox-price)).
- With the smallest useful model on the computer itself, 14 steps in labs 14, 23, 40, 44, 45 and 54 need about 60 seconds or more. The slowest that finished took 171.
- In lab 54, `measure` and `attack` did not finish. The first asks the model 80 questions.

## Decision

1. **Four minutes a step in a lab with a model**, with the seconds on the page ([0020](0020-a-computer-beside-every-lesson-with-commands.md), point 13).
2. **A hosted model is the normal way.** The labs say so before the first step, and lab 54 says so again. Free ones are enough.
3. **The memory stays as it is** until a measurement shows that more of it makes these steps faster. A model that waits for the processor does not get faster from memory.

## Options for the memory

The learner pays this from their own E2B account, which starts with $100. Each larger size needs a template of ours that E2B lets other accounts use.

| Memory | An hour | 30 minutes | Hours from $100 |
| --- | --- | --- | --- |
| 0.5 GB, today | $0.109 | $0.054 | 918 |
| 1 GB | $0.117 | $0.059 | 855 |
| 2 GB | $0.133 | $0.067 | 751 |
| 4 GB | $0.166 | $0.083 | 604 |

E2B's prices on 2026-12-25: $0.000014 a second for a vCPU and $0.0000045 for a GB. An account without a monthly plan may have up to 8 GB.

## Not proven yet

- Whether 4 GB makes a slow step fit in 60 seconds.
- Lab 10 `ask` on a real computer. It ran out of time before the swap space was added, and was not run again.
- A step of four minutes on the live site, by a learner who is signed in. A step of 230 seconds passed on a copy of the site with a stand-in computer.
