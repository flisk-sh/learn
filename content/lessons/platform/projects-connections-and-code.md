---
title: Projects, connections and code samples
minutes: 8
icons: [platform, login]
sources:
  - [Platform README, https://github.com/flisk-sh/platform#readme]
  - [ADR 0002 Sign in and projects, https://github.com/flisk-sh/platform/blob/main/docs/adr/0002-sign-in-and-projects.md]
  - [Flisk Analytics, https://github.com/flisk-sh/analytics/blob/main/docs/adr/0006-sign-in-is-open-with-limits.md]
  - [The SDK, https://platform.flisk.si/sdk.js]
  - [For agents, https://platform.flisk.si/llms.txt]
---
A check is a look. A **project** is a site you keep. Sign in with GitHub to save one.

## Sign in, and what that means

You sign in at login.flisk.si, the same as on every Flisk site. The platform never sees your password or a GitHub token. Read [One login for every Flisk site](/courses/identity/one-login) for how.

If you have two GitHub accounts, use **Switch account** in the menu at the bottom left. Each has its own projects, and Deploy runs as the account you are in.

## A project

A project has a **name**, a **site address** and, if you want, a **GitHub repository**. You can keep up to 50. They are stored in one small database for you alone, found by your GitHub id, so that deleting your data deletes one object.

## Connections

For a project, the platform shows one line for each Flisk service that a website or a repository can use. The others are on the [services page](https://platform.flisk.si/services), as links. According to its README, each line says one of four things: **connected**, **to do**, **ready**, or **not open yet**. The screen explains each in words, next to the line. Read the line before you press anything.

Two of them have rules worth knowing. **Analytics** is open to everybody who signs in, for 3 sites, with 1,000 page views and events a day for each person. **Traces** takes reports from Flisk's own apps only, so you cannot connect it. The README for the platform names what is not done yet.

You set these services up yourself. The course [Node and React: build, ship and measure an app](/courses/node-react) does it step by step, with an app of your own.

## Code for this project

The **Code for this project** panel has samples that already hold your site and your repository. For example, the analytics tag has your own address in it. You copy it, and do not edit it by hand.

Do not put a key into a sample and save it. Read keys from the environment, as the SDK example below does. The platform does not make API keys for you: for those it opens the service's own page.

## The SDK

For code that calls Flisk services, the platform serves **one file** and no packages:

```bash
curl -O https://platform.flisk.si/sdk.js
```

It is one ES module with no dependencies. It has calls for AI, for pods (agent computers), for the public checks and for sending events.

```js
import { createFlisk } from './sdk.js';

const flisk = createFlisk({ inferenceKey: process.env.FLISK_API_KEY }); // a key from inference.flisk.si
console.log(await flisk.ai.ask('Name three uses for a paperclip'));
```

Keep keys on a server. In a page, use the SDK for events and checks only. A key in a page is a key that everybody can read.

## Agents can read it too

`https://platform.flisk.si/llms.txt` describes the check address and the SDK in plain text, so that an agent can use them without guessing.
