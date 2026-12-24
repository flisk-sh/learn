# 0016. A new badge page appears within about 6 hours, because a timer that keeps time starts the build

Status: Accepted (2026-12-23). The owner said yes to the hourly timer and to the token's access. The code is in flisk-sh/flisk-cli; the 7 days of measuring have not started. Changed the same day: the owner found hourly too frequent, so the build starts **every 6 hours**. It keeps the design of [0014](0014-badges-people-can-share.md) and changes only what starts the build of badges.flisk.si.

## In short

- **Problem:** after "Make public", a person waits hours for the page they want to share on LinkedIn.
- **Plan:** the hourly Cloudflare timer that already starts two other Flisk jobs also starts the badges build, every 6 hours. The page then appears in about 3 hours on average, and in about 6 at worst, instead of up to 21.
- **Cost:** no new Worker, no new timer, no new secret, no money. One existing token gets access to one more repository.

## Context

What we measured on 2026-12-23:

| What | Result |
| --- | --- |
| Badges build, scheduled every 30 minutes by GitHub | Last 40 scheduled runs, since 2026-12-10: 3.2 hours apart at best, 6.5 in the middle, 21.4 at worst |
| Cilytics, started every hour by the Worker `flisk-discord-bot-trigger` | Last 60 starts, since 2026-12-21: never more than 1.0 hour apart, at minute 17 |
| Time of one badges build and publish, last 30 runs | About 3 minutes in the middle, 16 at worst |

GitHub does not promise that a schedule runs on time. A more frequent schedule in the same file would still be GitHub's to skip.

The Worker is in flisk-sh/flisk-cli, `workers/discord-bot-trigger`. It was made for this same problem: it starts the Discord bot every 5 hours and Cilytics every hour. The account's 5 free timers are all in use, so a new one is not possible, and this one has room.

The wait matters most in the first minutes: a person passes, is pleased, and wants to post. It matters too when somebody makes a badge private, because the old copy stays until the next build.

## Decision

1. **`flisk-discord-bot-trigger` also starts `badges.yml` in flisk-sh/badges, every 6 hours** (UTC hours 00, 06, 12, 18). It is a third start next to the two it has. Each start stands alone, so a failure in one does not stop the others.
2. **GitHub's own schedule stays, also every 6 hours,** as the second chance, for when the token has expired or the Worker is down. The builds wait for each other already (`concurrency`), so two starts do no harm.
3. **Learn still calls nobody.** It gets no GitHub token. A token there would sit in a Worker that anyone on the internet can call.
4. **The words change last.** The share panel and `PRIVACY.md` say "usually within a few hours, sometimes longer" until a week of real runs shows better. Then they say "usually within 6 hours".

## Considered options

| Option | Wait | Why or why not |
| --- | --- | --- |
| **The existing hourly timer, every 6 hours (chosen)** | About 3 hours, 6 at worst | Proven, a few lines of code, nothing new to run |
| Learn starts the build when somebody presses "Make public" | About 3 minutes | Needs a GitHub token in a public Worker, and an ADR in flisk-sh/connectors first. Worth another look if many people earn badges |
| Learn serves the page itself | None | The best answer for speed. Every view and every bot would run the Worker, on an account near its daily limit; 0014 rejected it for that reason. The address would change too |
| The badges build starts its own next run | About 30 minutes | No token needed, but one failed run ends the chain without a sound, and GitHub's late schedule is then the only thing that restarts it |
| A more frequent GitHub schedule | Unknown | GitHub skips the one we have |
| Leave it | 6.5 hours in the middle, 21 at worst | The person has left by then |

## Plan

ICE = Impact x Confidence x Ease, 1 to 10 each.

| # | Step | Where | Done when | I | C | E | ICE |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Allow the token `GITHUB_DISPATCH_TOKEN` on flisk-sh/badges (Actions: read and write) | GitHub settings of the token's owner | The token's page lists three repositories | 8 | 6 | 9 | 432 |
| 2 | Start the badges build every 6 hours, with tests for the address, the hour and a failed start. A merge deploys the Worker, which was done by hand | flisk-sh/flisk-cli, `workers/discord-bot-trigger` | Tests pass, the Worker is deployed, and a build started at 00, 06, 12 or 18 UTC, minute 17, is green | 8 | 6 | 8 | 384 |
| 3 | Measure for 7 days | flisk-sh/badges run list | No gap over about 6 hours; the result is written in this file | 6 | 6 | 9 | 324 |
| 4 | Change the words in the share panel and `PRIVACY.md`, and in the shared notice on flisk.si | flisk-sh/learn, flisk-sh/flisk.si | They say "usually within 6 hours" | 6 | 6 | 8 | 288 |

Step 1 comes first: without it GitHub refuses the start and step 2 logs an error every hour.

## Consequences

Good:
- A new badge page, and a take-down, are never more than about 6 hours away. Before, they could take 21.
- Contributor pages on badges.flisk.si become fresh as well.

Bad:
- About 4 builds a day from the timer, plus the few GitHub's own schedule starts. The repository is public, so they are free.
- One token now starts three jobs, and it expires. When it does, the badges build falls back to GitHub's schedule and nobody is told. The rotator in flisk-sh/secrets does not look after this token; moving it there is a separate change.
- Six hours is still not "now". The panel keeps saying what to expect.

## Decisions of the owner

On 2026-12-23 the owner accepted both:

1. The hourly timer starts the badges build, every 6 hours (changed from every hour the same day).
2. The existing token gets access to flisk-sh/badges (Actions: read and write).
