---
title: Deploy through Ship, and what Platform may do in your name
minutes: 8
icons: [platform, ship, connectors]
sources:
  - [ADR 0006 Deploy from the platform, https://github.com/flisk-sh/platform/blob/main/docs/adr/0006-deploy-from-the-console.md]
  - [ADR 0004 One-click actions, https://github.com/flisk-sh/platform/blob/main/docs/adr/0004-links-now-signed-calls-later.md]
  - [Platform README, https://github.com/flisk-sh/platform#readme]
  - [connectors ADR 0132, https://github.com/flisk-sh/connectors/blob/main/docs/adr/0132-platform-acts-for-a-person.md]
---
On a saved project, **Deploy** deploys. You stay on the platform, see each step, and get the address at the end. You can also stop the app or deploy it again. [Ship](https://ship.flisk.si) does the work. The platform asks it.

That means the platform acts **in your name**. A site that does that must be careful, so the rules are written down, and the owner accepted them before any code. Here they are.

## What it may do

Five actions, and only these:

1. **List** your apps.
2. **Add** an app.
3. **Deploy** it.
4. **Stop** it.
5. **Read** a deploy.

The list lives in the Ship repository, not in the platform. The platform **cannot delete an app and cannot read its settings**. Settings, short names and provider keys stay on ship.flisk.si, and the dialog links there.

## How a single call is made

- The platform's server signs a token for **you and one action**. It is good for **60 seconds**. Ship checks it and decides what you own.
- **Your browser never sees the token.**
- The browser names a **repository**, not a Ship project. The platform finds the project itself, so a page cannot make it act on somebody else's.

## When it asks you

- **It asks once, before it deploys.** A dialog says that the app will be **public**, where it runs, and that this can **cost money**. Nothing deploys until you press the button.
- **Deploy and stop need a sign-in from the last 24 hours.** Looking does not. A GitHub name can change owner, and an old session must not act for the new owner.
- When you are signed out, or Ship cannot be asked, Deploy **opens Ship** as a link instead, so you can still do it there.

An action that costs money, deletes something or changes what is public always asks first. That is a rule of the platform, not a choice of each screen.

## What it never holds

The platform **never holds your API key or your cloud password**. It does not make keys for you, and for a key it opens the service's page.

## Why it is built this way

- **A link first, a signed call later.** Before it could act, Deploy only opened Ship with your repository already filled in. The step to act for you waited for a security decision in another repository, which the owner accepted on 2026-12-22.
- **A short list.** If somebody took over the platform's server, they could deploy and stop apps as any person until its key is replaced. A short list limits that.

## Try it

You do not need to deploy anything to learn this. Open the platform, check a site, and look at the Deploy button. Ask yourself, for each thing it asks: who is acting, for whom, and who said yes?

If you do want to deploy, you do it on your own account, in your own browser, and you read the dialog first.
