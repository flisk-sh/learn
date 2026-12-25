# 0013. Three short courses on Cloudflare, sandboxes and Flisk Platform

Status: Accepted (2026-12-23). The owner asked for these three courses. Decisions 2 to 5 are the working rules of whoever wrote them, and can be changed by a pull request. Adds to [0002](0002-courses-follow-datacamp.md). For courses about Flisk services, [0021](0021-the-learner-sets-everything-up.md) replaces the rule against accounts and deploys.

## In short

Three courses of 3 to 4 short lessons each: **Cloudflare Workers** and **Sandboxes for agents** in the new track *Tools and Clouds*, and **Flisk Platform** in *Flisk Ecosystem*. Two labs go with them: a local Worker and a first sandbox. Where a lesson would list providers or limits, it links to the live source and states a date, instead of keeping a table that goes stale.

## Context

- Flisk runs on a Cloudflare free plan, and the most common surprise for new users is the daily limit. Nothing on this site explains Workers.
- Fleet offers 20 sandbox providers, Host lists free places to run your own pod host, and people mix the two up. The existing lesson [Get a computer from Fleet](/courses/agents/a-computer-from-fleet) explains the calls, not the choice.
- Flisk Platform has no course, although a person meets it first, before any other product.
- Lists of providers and prices change weekly. Fleet's own README already refuses to repeat them ("so this README does not repeat it and cannot go stale"). A course that copies a table would be wrong within a month, and a learner who trusts it would pay the wrong provider.

## Decision

1. **Three courses.**
   - `cloudflare` (track `tools`): what a Worker is and a first one run locally, static assets and why Flisk pages are static, where to keep data (KV, D1, Durable Objects, R2), and the free plan with what happens when it is used up. Lab 70, a local Worker with no account.
   - `sandboxes` (track `tools`): what a sandbox is, E2B step by step, how to choose among Fleet's providers, and Host against Fleet. Lab 71, with its two key steps done by hand.
   - `platform` (track `ecosystem`): check a site without signing in, projects, connections and code, and deploy through Ship with what the platform may do in your name.
2. **In and out.**
   - In: reading and running things on your own computer, with the vendor's or repository's own current page as the source of every number.
   - Out: any step that creates an account, enters a real key, deploys or spends money. A lesson says "you do this yourself, in your browser", and a lab marks the step `check: hand`. The labs and the courses never ask for a key, and a script in a lab must read keys from the environment.
   - Out: Docker and Tilt (decided in 0012), Cloudflare products that are not about Workers, a ranking of providers, and exam questions (the owner approves those).
   - Out of Cloudflare lessons: anything from Flisk's own account that is not a general lesson. Account ids, visitor numbers, names of Workers and the rules that were set stay in the gel repository.
3. **How lists stay correct.**
   - A lesson that needs the list of Fleet providers, their states or their prices **sends the learner to the live source**: `GET https://fleet.flisk.si/v1/prices` (no key) and `https://fleet.flisk.si/pricing`. Lab 71 prints that list, so the learner sees today's.
   - The lesson explains **how to read it**: what Working, Untested and Blocked mean (Fleet's README defines them) and how to choose. It may carry one **dated snapshot** (2026-12-23), written as a snapshot, so that the learner sees what the states look like.
   - Host's catalog is read the same way, from `https://host.flisk.si/v1/hosts-catalog`.
   - Limits and prices of Cloudflare and E2B appear with the date they were read, and the page they came from is in the lesson's Sources. A lesson never says a number that its Source does not.
   - The snapshot and the dated numbers are the only copies. A reviewer who touches a lesson refreshes them. A scheduled check could compare them with the live pages (see below).
4. **Labs are tested without keys (ADR 6).**
   - Lab 70 runs on the test machine: `wrangler dev` needs no account, and `wrangler deploy --dry-run` needs none either. The lab is `runs_on: own`, because it needs Node and a local runtime that a Fleet computer was never checked for.
   - Lab 71's first three steps run on the test machine and need only the public price list. The steps that need a Fleet key or a provider key are `check: hand`. The script that the learner writes was run against a stand-in server on 2026-12-23, and its key handling is checked by the lab: it must read the key from the environment and must not hold one.
5. **Icons** come from `web/assets/icons`. No vendor logo is added: Cloudflare uses `websites`, sandboxes use `fleet`, and the platform uses `platform`.

## Considered options

- **A table of providers in the lesson.** Rejected: it is wrong within weeks, and the live list is one command away.
- **No snapshot at all.** Rejected: a learner who has not yet run the command cannot see what Working, Untested and Blocked look like. A dated snapshot is honest, and the lesson says it will differ.
- **A test that fetches the live pages.** Rejected for now: a test that needs the network fails when a provider's site is down, and blocks unrelated changes. See *Consequences* for the cheaper check.
- **One big course on all three.** Rejected: they have different readers. The platform is for anyone, the others for people who write code.
- **Real deploys in the labs.** Rejected: they need an account, and the rule is that a lab never asks for one.

## Consequences

Good: a learner can read about Workers and sandboxes and run something real in under an hour, without an account or a key. Prices and limits have a date and a link.

Bad:

- The dated snapshot and the dated limits **will go stale**. The scheduled job that compares them with the live pages does not exist. **The owner decides** whether to ask for it. A cheap version compares the list of provider ids in `GET /v1/prices` with the ids named in the lesson, weekly, and opens an issue when they differ.
- The Cloudflare lab was run only on macOS with Node 22 and Wrangler 4. Nobody has run it on a Fleet computer, so it says `runs_on: own`.
- E2B's own steps (lesson 2 of sandboxes) could not be run by me, because that needs an account and a key. They follow E2B's quickstart and say that its page wins.
- The lab 71 steps that touch Fleet and a provider are checked by hand, so they can break unseen.

The owner decides: the scheduled freshness check above, and whether the tools track needs a `parts.yaml` entry for the two labs (none was added, and nothing needs one now).
