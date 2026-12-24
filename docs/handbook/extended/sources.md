# Sources of the Extended Edition

Checked on 2026-12-22. Change this file in the same pull request as the claim. `101/NN` is `docs/101/NN-*.md` in flisk-sh/flisk-cli.

| Chapter | Claim | Source |
| --- | --- | --- |
| 1, 2 | Product names, purposes, groups, roles | [flisk.si](https://flisk.si), `web/assets/flisk-map.js` |
| 1, 2, 4 | Experimental: FliskOS, Code, Flisk Model | [flisk.si](https://flisk.si) |
| 2 | Closest names in AWS, Google Cloud and Vercel | [`compare.js`](../compare.js), checked on the vendors' own sites on 2026-12-22 |
| 3 | `service.json`, kinds of service, languages | 101/03, 101/11 |
| 3 | Commands | 101/01, 02, 05, 06, 08, 09, 13 |
| 3 | Generated files; `config verify`; agents and MCP | 101/09, 101/12 |
| 3 | Without Docker; a worker needs NATS; the CLI does not deploy | `content/exam/foundations-practice-1.json`, run-4 to run-6, and their sources |
| 2 | Everyday apps; Games is experimental | READMEs of [search](https://github.com/flisk-sh/search#readme), [maps](https://github.com/flisk-sh/maps#readme), [library](https://github.com/flisk-sh/library#readme), [videos](https://github.com/flisk-sh/videos#readme), [studio](https://github.com/flisk-sh/studio#readme) and Translate; [flisk.si](https://flisk.si) |
| 3 | A database in Docker beside plain commands | `run-without-docker.md` in flisk-cli's docs |
| 3, 8 | A worker needs `nats` in `featuresEnabled`; the NATS server and queue code are yours; the example | `commands-compared.md`, `service-json.md` and `examples/README.md` in flisk-cli's docs; checked with Flisk CLI 1.4.75 |
| 8 | Trial page for 7 days, download, 10 and 20 tasks a day | [chat](https://github.com/flisk-sh/chat#readme) and its `web/src/App.jsx` |
| 3 | Import and Export | READMEs of [flisk-import](https://github.com/flisk-sh/flisk-import), [flisk-export](https://github.com/flisk-sh/flisk-export) |
| 4 | Pods, order of providers, price, pod ids | [fleet](https://github.com/flisk-sh/fleet#readme) |
| 4 | Browser tab limits | `content/lessons/agents/pick-where-it-runs.md` |
| 4 | 30 requests a minute, 1,024 tokens | [flisk-inference](https://github.com/flisk-sh/flisk-inference#readme) |
| 4 | Job states, public events, no undo | [jobs](https://github.com/flisk-sh/jobs#readme) |
| 4, 8 | Every 5 minutes, saved steps, 60 seconds, 5 actions, 10 tasks a day, pod deleted | [bot](https://github.com/flisk-sh/bot#readme) |
| 4 | One warning, not a lock; local notes | [run-my-agents](https://github.com/flisk-sh/run-my-agents#readme) |
| 4 | Code asks before a change, and has Undo; Browser reads pages as text and acts only after Allow | [code](https://github.com/flisk-sh/code#readme), [browser](https://github.com/flisk-sh/browser#readme) |
| 5 | Publish, private share | [pages](https://github.com/flisk-sh/pages#readme) |
| 5, 8 | Port 3000, Postgres, secrets, 30 minutes, free providers, button | [ship](https://github.com/flisk-sh/ship#readme) |
| 5, 8 | Crawlers, no model, `--min-score` | [citable](https://github.com/flisk-sh/citable#readme) and its `packages/citable` |
| 5 | Score from fixed rules | [readme-score](https://github.com/flisk-sh/readme-score#readme) |
| 6 | Guards, report and block, no network | [gel](https://github.com/flisk-sh/gel#readme) |
| 6 | Deploy, rollback, only-add migrations, rotator | [ADR 1](https://github.com/flisk-sh/.github/blob/main/docs/adr/0001-release-and-rollback.md), [ADR 2](https://github.com/flisk-sh/.github/blob/main/docs/adr/0002-worker-deploys.md) in flisk-sh/.github |
| 6 | 14 days, no prompts; hourly | [traces](https://github.com/flisk-sh/traces#readme), [cilytics](https://github.com/flisk-sh/cilytics#readme) |
| 6 | Traces is for Flisk's own backends and approved people; Analytics has no cookies, and everybody can sign in, for 3 sites and 1,000 page views and events a day | [traces](https://github.com/flisk-sh/traces#readme), [analytics](https://github.com/flisk-sh/analytics#readme), [analytics.flisk.si](https://analytics.flisk.si) |
| 6 | 100,000 requests, error 429 | `content/lessons/change/when-something-breaks.md` |
| 7, 8 | 60-second token, public key | [login](https://github.com/flisk-sh/login#sign-in) |
| 7, 8 | Writes wait 10 minutes; what is live | [connectors](https://github.com/flisk-sh/connectors#readme), [its ADR 5](https://github.com/flisk-sh/connectors/blob/main/docs/adr/0005-write-and-spend-need-approval.md) |
| 9 | Exam areas and shares | [ADR 3](../../adr/0003-flisk-certification.md) |

Where sources disagree, the book follows the product's README: flisk.si says Fleet has "one balance", but the README says you pay each provider yourself. The number of GEL guards also differs between pages, so the book gives none.
