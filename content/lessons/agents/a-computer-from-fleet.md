---
title: Get a computer from Fleet
minutes: 8
icons: [fleet]
sources:
  - [Fleet API, https://github.com/flisk-sh/fleet#api]
  - [Prices, https://fleet.flisk.si/pricing]
---
A **pod** is a Linux machine your agent can run commands in. [Fleet](https://fleet.flisk.si) is one API in front of many pod providers.

## What Fleet decides for you

1. It starts the pod on the **cheapest provider you have a key for**.
2. If that provider fails, it moves to the next one. The answer lists the ones that failed.
3. You pay each provider directly. Fleet adds nothing to the price.

So Fleet is not a cloud of its own. Without a provider account there is no pod.

## Start one and run a command

Sign in at fleet.flisk.si to make a Fleet key, and connect a provider there. Then:

```bash
curl -X POST https://fleet.flisk.si/v1/pods \
  -H "Authorization: Bearer $FLEET_KEY" \
  -d '{"cpu":2,"ram":4}'
```

The reply holds an `id`, the `provider` and `pricePerHour`. Use the id to run something:

```bash
curl -X POST https://fleet.flisk.si/v1/pods/$POD/run \
  -H "Authorization: Bearer $FLEET_KEY" \
  -d '{"command":"uname -a"}'
```

You get `stdout`, `stderr` and `exitCode`. An `exitCode` of 0 means it worked. The labs on this site check your work the same way.

## Stop it when you are done

A running pod costs money:

```bash
curl -X DELETE https://fleet.flisk.si/v1/pods/$POD \
  -H "Authorization: Bearer $FLEET_KEY"
```
