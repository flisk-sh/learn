# 0028. Memory and time of a lab computer

Status: Accepted (2026-12-25) for the time and for a hosted model, which are live. The memory is Proposed: more of it costs money, so the owner chooses.

## In short

An E2B computer has 473 MB of memory, not the 4 GB that Learn asks for. Learn adds swap space and gives a step with a model four minutes. More memory costs a learner 7 to 52% more an hour. By our measurements it would save some seconds, but not enough for the slowest steps, so we recommend leaving it as it is.

## Context

- E2B takes the memory from a template. Its basic one has 2 vCPU and 512 MB, and a request cannot change that ([E2B](https://docs.e2b.dev/faq/calculate-sandbox-price)).
- With the smallest useful model on the computer itself, 14 steps in labs 14, 23, 40, 44, 45 and 54 need about 60 seconds or more. The slowest that finished took 171.
- In lab 54, `measure` and `attack` did not finish. The first asks the model 80 questions.

## Measured on 2026-12-26

On E2B computers of 0.5 GB with qwen2.5:0.5b. No computer of 4 GB was started, so what it would save is an estimate.

| What | Result |
| --- | --- |
| Lab 10 `ask`, with its own smaller model | Passed twice, in 4 and 2 seconds |
| Two answers of 200 tokens | 14 and 15 seconds. The disk took about 3% of the processor time, so the model waits for the processor |
| Lab 14 `extract`, ten samples | 63 seconds. It read about 5 GB back from swap space, and the processor waited for the disk for at most 18 of those seconds |
| One thread or two, 150 tokens | 12 to 13 a second with one, which Ollama chooses by itself, and 20 to 21 with two |

- 4 GB would take away the wait for the disk. A step of 63 seconds could then fit in 60. At the same rate, the slowest step, of 171 seconds, would still need about two minutes.
- Two threads made the writing about 1.6 times as fast and cost nothing. It was measured on plain text, not on a lab step.

## Decision

1. **Four minutes a step in a lab with a model**, with the seconds on the page ([0020](0020-a-computer-beside-every-lesson-with-commands.md), point 13).
2. **A hosted model is the normal way.** The labs say so before the first step, and lab 54 says so again. Free ones are enough.
3. **The memory stays as it is** (recommended). Four minutes already covers every step that finished, and a hosted model does not use this memory. If a small model on the computer itself becomes common, try two threads first, because they are free.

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

- How fast a slow step is on a computer that really has 4 GB, or with two threads.
- A step of four minutes on the live site, by a learner who is signed in. A step of 230 seconds passed on a copy of the site with a stand-in computer.
