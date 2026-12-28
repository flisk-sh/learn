---
title: The free plan, and what happens when it runs out
minutes: 9
icons: [websites]
sources:
  - [Workers limits, https://developers.cloudflare.com/workers/platform/limits/]
  - [Workers pricing, https://developers.cloudflare.com/workers/platform/pricing/]
  - [Static assets billing, https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/]
  - [Flisk gel ADR 0019, https://github.com/flisk-sh/gel/blob/main/docs/adr/0019-the-account-stays-under-the-workers-limit.md]
---
Workers has a free plan. Flisk runs on it. This lesson says what the plan gives, what happens when it is used up, and what a team learned from staying under it.

## What the free plan gives

These are Cloudflare's numbers on 2026-12-23. Open [the limits page](https://developers.cloudflare.com/workers/platform/limits/) to see them today.

| Limit | Free plan |
| --- | --- |
| Requests | **100,000 a day** for the whole account |
| CPU time for one request (your code at work, without waiting) | 10 ms |
| Memory | 128 MB |
| Subrequests (calls your Worker makes) | 50 for each request |
| Workers | 100 |
| Cron triggers (a Worker started by the clock) | 5 |
| Files in one version of static assets | 20,000 |

The paid plan raises most of these. Cloudflare's pricing page lists its price.

## The one that matters: 100,000 a day, for everyone

The request limit is counted **for the account**, not for a Worker. Ten Workers share one 100,000. It resets at **00:00 UTC**. Files served as static assets are not counted, as the lesson before this one said.

## What happens when it is used up

- A request that would run a Worker is refused. The visitor sees Cloudflare's page with **error 1027**. A program sees status **429**, "too many requests", from the lesson on files. They are two names for the same event.
- If your Worker stands in front of another website, you can choose. A **route** is the setting that says for which addresses the Worker runs. It can *fail open*: the visitor goes past the Worker to the site behind it. Or it can *fail closed*: the visitor gets the error. Use fail closed for a Worker that guards something, such as a sign-in.
- It ends at the next 00:00 UTC. You do not need to do anything, and you are not billed. A free plan has no bill to run up.
- The stores have limits of their own. When KV, D1 or a Durable Object passes its daily limit, **only that kind of call fails**, with an error that your code can catch (`try` and `catch`).

## What can use it up

Not only popular pages. These causes have all happened to real accounts:

1. **A deploy that goes wrong.** Files that should have been served as files are missing, and each request runs a Worker instead.
2. **Bots.** Crawlers and scanners ask for many pages, and some of them follow links that never end.
3. **Your own automation.** Checks, webhooks and jobs that run often.
4. **Pages built by a Worker** that could have been files.

## For a team: four habits from a real account

This part is for people who run several Workers. For a first Worker you can read it later.

Flisk's own account stayed close to the limit for some days. Its decision record, ADR 0019 in the gel repository, gives these lessons. They apply to any free account.

1. **Look at who is asking before you fix anything.** Split the last day of requests into people, your own jobs, tools and bots. Looking at one Worker at a time can hide the biggest visitor.
2. **Fix in this order, cheapest and most lasting first.** Repair what a deploy broke. Then serve what does not depend on the request as a file. Then stop printing endless links. A firewall rule comes last.
3. **A rule that matches a name does not last.** A crawler can change the name it gives within minutes. Match what it does, not what it calls itself.
4. **Watch, do not discover.** A check that runs every hour and raises one alert when the day is heading for the limit finds the problem hours before the page fails. Do not call a problem solved until you have many days in a row under the limit.

## Check yourself

Answer these in your own words first, before the lab and the course test. Then open the answers.

1. Why can a static page be read a million times and cost nothing?
2. Two Workers share one account. One has a bug and uses 90,000 requests. What happens to the other?
3. Which store would you use for a counter that must never lose a count, and why?

<details><summary>Answers</summary>

1. It is a file. A request for a file runs no Worker, and only requests that run a Worker are counted.
2. It has 10,000 requests left until 00:00 UTC, because the limit belongs to the account. After that both are refused.
3. A Durable Object. Its requests arrive one after another, so two visits cannot read the same old number.

</details>

You can find your usage in the Cloudflare dashboard, under the Workers section, on your own account. This course does not need one.
