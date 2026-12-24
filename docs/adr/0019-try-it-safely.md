# 0019. "Try it safely": practice is started on Platform, and Learn's own start has no trigger yet

Status: Accepted (2026-12-24). Learn's part of [flisk-sh/connectors ADR 0151](https://github.com/flisk-sh/connectors/blob/main/docs/adr/0151-one-project-a-practice-account-and-switching.md), lane B4.

## In short

- Labs that use Flisk Platform (75 and 76) show **Try it safely** to a signed-in learner. It is a link to `platform.flisk.si/practice`. The learner starts the practice **on Platform**, as themselves. Learn starts nothing and keeps nothing about it.
- Learn can also ask Platform for a 24-hour session with no person, for the course run by a program (ADR 0006). The code is `src/practice.js`: its own daily limit of 20, then Platform's own limit of 100. **Nothing calls it.** No route of this Worker reaches it, and a test says so.

## Decision

1. **The words are about the learner's work.** The box says to get to know Platform before working on the client's project. It says nothing about testing.
2. **The button is hidden until the page knows a person is signed in** (the `learn_name` cookie, as for the computer). Platform needs the sign-in to start a session, so a signed-out learner would only meet a sign-in wall.
3. **No Learn state.** Whether a learner is practising is Platform's. Learn does not store it, so there is nothing to delete here.
4. **Learn's own start** signs `practice_start` as `learn` with the login `flisk-learn` and no GitHub id, then acts with practice tokens (connectors ADR 0129) for `project_list`, `project_add` and `practice_end`. Without a key, or without a cache to count the day, it starts nothing.

## Decided: the monthly run is GitHub's, and it needs no practice session

The owner said yes to a monthly run of the course on 2026-12-24. This page had recommended a Workers cron trigger. That is not possible: the Cloudflare free plan allows 5 for the account, and all 5 are used.

GitHub already runs the commands of every lab once a month ([0006](0006-every-lab-has-a-tested-solution.md)). It now also reports a product that failed to Flisk Traces. Those steps need no account, so they need no practice session and no key.

So nothing calls Learn's own start yet. It would be for a step that a program does inside Platform. A GitHub job that asks for it must prove who it is, and that needs its own ADR in flisk-sh/connectors first.

## Consequences

- A learner who is signed out sees no button; the labs work as before.
- Platform must be live with practice (platform#44) before the link is useful. Before that, the link opens a page that does not exist yet.
