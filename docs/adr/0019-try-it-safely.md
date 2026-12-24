# 0019. "Try it safely": practice is started on Platform, and Learn's own start has no trigger yet

Status: Accepted (2026-12-24) for the button and the client. Open for the trigger. Learn's part of [flisk-sh/connectors ADR 0151](https://github.com/flisk-sh/connectors/blob/main/docs/adr/0151-one-project-a-practice-account-and-switching.md), lane B4.

## In short

- Labs that use Flisk Platform (75 and 76) show **Try it safely** to a signed-in learner. It is a link to `platform.flisk.si/practice`. The learner starts the practice **on Platform**, as themselves. Learn starts nothing and keeps nothing about it.
- Learn can also ask Platform for a 24-hour session with no person, for the course run by a program (ADR 0006). The code is `src/practice.js`: its own daily limit of 20, then Platform's own limit of 100. **Nothing calls it.** No route of this Worker reaches it, and a test says so.

## Decision

1. **The words are about the learner's work.** The box says to get to know Platform before working on the client's project. It says nothing about testing.
2. **The button is hidden until the page knows a person is signed in** (the `learn_name` cookie, as for the computer). Platform needs the sign-in to start a session, so a signed-out learner would only meet a sign-in wall.
3. **No Learn state.** Whether a learner is practising is Platform's. Learn does not store it, so there is nothing to delete here.
4. **Learn's own start** signs `practice_start` as `learn` with the login `flisk-learn` and no GitHub id, then acts with practice tokens (connectors ADR 0129) for `project_list`, `project_add` and `practice_end`. Without a key, or without a cache to count the day, it starts nothing.

## Not decided: who may trigger Learn's own start

ADR 0151 says Learn "is a caller" and does not say what makes it call. **Recommended:** a Workers cron trigger (`scheduled()`), the monthly run of the course. Cloudflare starts it, so no visitor can reach it and there is no new sign-in. Anything on demand (a person, or another program, pressing "run the course now") needs a reviewed caller list and its own ADR in flisk-sh/connectors first, as for every service-to-service sign-in. Until the owner decides, nothing triggers it.

## Consequences

- A learner who is signed out sees no button; the labs work as before.
- Platform must be live with practice (platform#44) before the link is useful. Before that, the link opens a page that does not exist yet.
