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
| CPU time for one request | 10 ms |
| Memory | 128 MB |
| Subrequests (calls your Worker makes) | 50 for each request |
| Workers | 100 |
| Cron triggers | 5 |
| Files in one version of static assets | 20,000 |

The paid plan raises most of these. Cloudflare's pricing page lists its price.

## The one that matters: 100,000 a day, for everyone

The request limit is counted **for the account**, not for a Worker. Ten Workers share one 100,000. It resets at **00:00 UTC**. Files served as static assets are not counted, as the lesson before this one said.

## What happens when it is used up

- A request that would run a Worker gets **error 1027**, an error page from Cloudflare.
- Whether it fails or skips the Worker depends on the **route**. A route can *fail open*, which bypasses the Worker, or *fail closed*, which returns the 1027 page. Use fail closed for a Worker that guards something.
- It ends at the next 00:00 UTC. You do not need to do anything, and you are not billed. A free plan has no bill to run up.
- The stores have limits of their own. When KV, D1 or a Durable Object passes its daily limit, **only that kind of call fails**, with an error you can catch.

## What can use it up

Not only popular pages. These causes have all happened to real accounts:

1. **A deploy that goes wrong.** Files that should have been served as files are missing, and each request runs a Worker instead.
2. **Bots.** Crawlers and scanners ask for many pages, and some of them follow links that never end.
3. **Your own automation.** Checks, webhooks and jobs that run often.
4. **Pages built by a Worker** that could have been files.

## Four habits from a real account

Flisk's own account stayed close to the limit for some days. Its decision record, ADR 0019 in the gel repository, gives these lessons. They apply to any free account.

1. **Look at who is asking before you fix anything.** Split the last day of requests into people, your own jobs, tools and bots. Looking at one Worker at a time can hide the biggest visitor.
2. **Fix in this order, cheapest and most lasting first.** Repair what a deploy broke. Then serve what does not depend on the request as a file. Then stop printing endless links. A firewall rule comes last.
3. **A rule that matches a name does not last.** A crawler can change the name it gives within minutes. Match what it does, not what it calls itself.
4. **Watch, do not discover.** A check that runs every hour and raises one alert when the day is heading for the limit finds the problem hours before the page fails. Do not call a problem solved until you have many days in a row under the limit.

## Check yourself

Before you open the next lab, answer these in your own words:

- Why can a static page be read a million times and cost nothing?
- Two Workers share one account. One has a bug and uses 90,000 requests. What happens to the other?
- Which store would you use for a counter that must never lose a count, and why?

You can find your usage in the Cloudflare dashboard, under the Workers section, on your own account. This course does not need one.
