# Every lab on a real Fleet computer

Run on 2026-12-25 with `scripts/real-labs.mjs`, on E2B computers with 2 vCPU and 512 MB, with our own solutions as the learner's files. 115 of 117 steps passed. Labs that need a model used a very small one on the computer itself (qwen2.5:0.5b), because the script has no key for a hosted one.

Some steps passed only after a fix, or with more than 60 seconds, which the site now allows ([ADR 20](adr/0020-a-computer-beside-every-lesson-with-commands.md), [ADR 28](adr/0028-memory-and-time-of-a-lab-computer.md)). The checks of labs 14 `retry`, 33 `prove`, 51 `fix` and 54 `attack` could not fail then ([ADR 10](adr/0010-a-lab-never-leaves-you-stuck.md), point 11), and were not run again since. The script's own test after each step did look at their output. Lab 10 `ask` passed in a run of its own on 2026-12-26, twice, in 4 and 2 seconds.

| Lab | Result | Steps passed | Steps for your own computer |
| --- | --- | --- | --- |
| 01-installed | Passed | 2 of 2 | 0 |
| 02-scaffold | Passed | 2 of 2 | 0 |
| 03-backend | Passed | 2 of 2 | 0 |
| 10-local-model | Passed | 3 of 3 | 0 |
| 11-chat-api | Passed | 4 of 4 | 0 |
| 12-compare-models | Passed | 4 of 4 | 0 |
| 13-tool-loop | Passed | 4 of 4 | 0 |
| 14-structured-output | Passed | 4 of 4 | 0 |
| 20-embeddings | Passed | 2 of 2 | 2 |
| 21-rag | Passed | 1 of 1 | 3 |
| 22-rag-evals | Passed | 2 of 2 | 2 |
| 23-dataset-baseline | Passed | 4 of 4 | 0 |
| 24-fine-tune | Passed | 1 of 1 | 3 |
| 30-harness | Passed | 4 of 4 | 0 |
| 31-coding-agent-rules | Passed | 1 of 1 | 3 |
| 32-mcp-server | Passed | 3 of 3 | 1 |
| 33-hardening | Passed | 4 of 4 | 0 |
| 34-open-weights | Passed | 3 of 3 | 0 |
| 40-evals-judge | Passed | 4 of 4 | 0 |
| 41-tracing | Passed | 1 of 1 | 3 |
| 42-memory | Needs your own computer | 0 of 0 | 4 |
| 43-durable | Needs your own computer | 0 of 0 | 4 |
| 44-fan-out | Passed | 4 of 4 | 0 |
| 45-self-improve | Passed | 4 of 4 | 0 |
| 50-discovery | Passed | 4 of 4 | 0 |
| 51-security | Passed | 4 of 4 | 0 |
| 52-gateway-policy | Passed | 4 of 4 | 0 |
| 53-deploy | Passed | 1 of 1 | 4 |
| 54-capstone | Not proven: `measure`, `attack` | 2 of 4 | 0 |
| 60-docker-first-container | Needs your own computer | 0 of 0 | 7 |
| 61-tilt-first-tiltfile | Needs your own computer | 0 of 0 | 8 |
| 70-local-worker | Needs your own computer | 0 of 0 | 5 |
| 71-first-sandbox | Passed | 3 of 3 | 3 |
| 72-salon-build | Passed | 8 of 8 | 0 |
| 73-salon-ready | Passed | 6 of 6 | 1 |
| 74-salon-receptionist | Passed | 6 of 6 | 1 |
| 75-salon-ship | Passed | 7 of 7 | 2 |
| 76-salon-launch | Passed | 3 of 3 | 3 |
| 77-one-repair | Needs your own computer | 0 of 0 | 6 |
| 80-first-program | Passed | 4 of 4 | 0 |
| 90-tracker-api | Needs your own computer | 0 of 0 | 8 |
| 91-tracker-page | Needs your own computer | 0 of 0 | 5 |
| 92-tracker-one-app | Needs your own computer | 0 of 0 | 6 |
| 93-tracker-ship | Needs your own computer | 0 of 0 | 8 |
| 94-tracker-measure | Needs your own computer | 0 of 0 | 5 |
| 95-tracker-change | Needs your own computer | 0 of 0 | 7 |
