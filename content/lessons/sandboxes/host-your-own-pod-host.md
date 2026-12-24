---
title: Host, a place to run your own pod host
minutes: 8
icons: [host, fleet]
sources:
  - [Host, https://host.flisk.si]
  - [Host README, https://github.com/flisk-sh/host#readme]
  - [Host catalog, https://host.flisk.si/v1/hosts-catalog]
  - [ADR fleet and host are two different things, https://github.com/flisk-sh/host/blob/main/docs/adr/fleet-and-host.md]
  - [Fleet README, https://github.com/flisk-sh/fleet#readme]
---
People mix up two Flisk products. They have a cabinet each, both connect providers, and both take a pasted key. They are not the same.

| | **Fleet** | **Host** |
| --- | --- | --- |
| What it gives | A **pod**: a Linux machine an agent runs commands in | A place to run **`fleetd`**, the program that serves pods from a machine of your own |
| Where it runs things | At sandbox providers such as E2B, Upstash Box and Daytona | At hosting platforms such as Fly.io, Koyeb and Render |
| What you paste | The key of a sandbox provider | The key of a hosting platform |
| Who needs it | Anybody who wants an agent computer | Somebody who wants their own pod host |

This is the rule from Flisk's own decision record, kept in both repositories: a **sandbox provider belongs in Fleet**, and a **hosting platform for `fleetd` belongs in Host**.

Most people never need Host. They connect E2B or Upstash in Fleet and are done.

## What Host is

[host.flisk.si](https://host.flisk.si) is a short list of **free places to run `fleetd`**, and for each one the catch. A host needs a place to run all the time, and free ones have limits.

You can read the list as data, with no key:

```bash
curl -s https://host.flisk.si/v1/hosts-catalog
```

Each entry has a `status`, such as `use`, `limited`, `card` or `paid`, a `size`, whether it needs a `card`, a short `why`, and the `catch`. **The catch is the useful part.** For example, a plan that says "no card needed" may still ask for one when you create a service. The list was made by trying each one, and it says the date.

Host's README says that E2B is **the first option a real run proved**, but it is not a `fleetd` host. Fleet calls E2B's API directly, so you connect an E2B key in Fleet instead.

## How the two join

1. In Host's cabinet you sign in with GitHub, connect a hosting platform's key (stored encrypted), and start a `fleetd` host.
2. Host gives you a credential in the form `token@https://your-fleetd-address`.
3. You paste that into Fleet as the key of the provider called **Fleet pod**.
4. Fleet now sends pods to your host, like any other provider.

No money moves through Flisk. You pay the hosting platform yourself.

## Know the state of it

- In Fleet, **Fleet pod** is **Untested** on the day of this lesson. Its entry says: *Not a sandbox: trusted code only.*
- Host's README says seven of its provider connectors are marked untested: Fly, Koyeb, Northflank, Railway, Render, Sevalla and SnapDeploy.
- The README also says the `fleetd` image `ghcr.io/flisk-sh/fleetd` is **not published yet**, so on that day you could not start a real host from it. Read the README for what is true when you read this.

## When to choose Host

- You want pods on a machine that you control, for work that must not leave it.
- The code that runs is **yours**. A Fleet pod is not isolated like a sandbox.
- You are ready to run and update a small server.

If none of that is true, use a sandbox provider in Fleet. It is less work, and the isolation is the provider's job.
