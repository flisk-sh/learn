---
title: Choose a provider
minutes: 9
icons: [fleet]
sources:
  - [Fleet providers and prices, https://fleet.flisk.si/pricing]
  - [Fleet price list, https://fleet.flisk.si/v1/prices]
  - [Fleet README on providers, https://github.com/flisk-sh/fleet#providers]
  - [Provider files in Fleet, https://github.com/flisk-sh/fleet/tree/main/src/providers]
---
Fleet can start a sandbox at many providers. You do not need all of them. You need one that fits.

## Read the live list, not this page

Providers change their prices and their rules often. So **this lesson holds no table of providers**. The truth is in one place, and it is read from each provider's own file in Fleet:

```bash
curl -s https://fleet.flisk.si/v1/prices
```

No key is needed. For each provider you get the label, the price per hour for a 2 vCPU, 4 GB machine, a **state**, the header that carries its key, and a link to the provider's own price page. The same list is a page at [fleet.flisk.si/pricing](https://fleet.flisk.si/pricing). The lab prints it for you.

## What the three states mean

Fleet's README defines them:

- **Working.** Fleet started a pod, ran commands and files in it and stopped it, on a real account at that provider. `tested` in the list says the day.
- **Untested.** Built from the provider's public documentation, and tested against made-up replies. It should work. Nobody has run it on a real account yet.
- **Blocked.** It cannot be tested now. The list says why: **Needs a card**, **Provider down** or **Invite only**.

When you are choosing, Working beats Untested beats Blocked, whatever the price.

## A snapshot, with a date

On **2026-12-23** the list had these. It will be different when you read it.

- **Working:** Upstash Box, getrollouts, Freestyle, E2B, Daytona, Blaxel, Tensorlake and Vercel.
- **Untested:** Fleet pod, LangSmith Sandboxes, Anona Compute, PaperPod and Railway Sandboxes.
- **Blocked:** boat, DigitalOcean, Morph and Fly Sprites (need a card); Isorun and Hopx (provider down); Runloop (invite only).

Fleet also says what it does not offer. Modal, Northflank, CodeSandbox and Cloudflare Sandbox are not there, each for a reason in the README. Its [issue 4](https://github.com/flisk-sh/fleet/issues/4) is the place to ask for another provider.

## How to choose

Ask these in order.

1. **Is it Working?** Start there. A provider that has never run for real can fail in a way nobody has seen.
2. **Do you need a card?** Some providers give free credit with no card, some do not. Each provider's own price page says. The list links it.
3. **How long must it run?** A sandbox of one job lasts minutes. A long job needs a provider whose runs can last hours. The `note` in the list says what the limits are, such as one hour on a trial.
4. **How big?** Some providers fix the size, and some take the memory from a template. E2B does the second. The `note` says.
5. **Do you need a public link to a port?** Not every provider can open one.
6. **Where does it run?** A few providers run in one region only. The `note` says.
7. **Then the price.** The difference between Working providers can be a few cents an hour. A job that runs ten minutes costs almost nothing anywhere.

## Let Fleet choose

You may also skip choosing. Without `provider` in the call, Fleet sorts the providers you have a key for by price for your size, starts the cheapest, and if it fails it tries the next. The answer has a list called `failed`.

You pay each provider yourself. Fleet adds nothing.

## Do not trust a number on a page, including this one

Prices, limits and free credits come from the providers. Before you spend, open the provider's own price page, which is the `source` of each row in the list.
