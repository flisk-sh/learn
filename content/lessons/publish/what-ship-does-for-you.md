---
title: What Ship does for your app
minutes: 6
icons: [host]
sources:
  - [Ship, https://github.com/flisk-sh/ship#readme]
  - [Only free providers, https://github.com/flisk-sh/ship/blob/main/docs/adr/0010-own-free-providers.md]
---
You give Ship a repository. For a Node app with a `start` script and no Flisk project, it does the rest on a pod.

## Your app must listen on PORT

Ship starts the app with `PORT=3000` and waits for an answer on that port. An app with a fixed port of its own never answers there, and the deploy fails.

```js
server.listen(process.env.PORT || 8080);
```

## Things that Ship adds

- **A database.** When the code reads `DATABASE_URL` and you saved no such secret, Ship starts Postgres on the same pod. To use your own database, save the secret.
- **A session secret.** When the code reads `SESSION_SECRET` and nothing sets it, Ship makes a random one.

When the pod is deleted, its database is gone too. Keep real data somewhere else.

## Which provider it takes

Ship starts pods only on providers that you connected, that have a free plan or free credit, and that can give a public link. A provider without a free plan is left out. Ship cannot see how much of your free use is left.

Sevalla is different. It is a paid service that you choose yourself for a project.

## Two addresses

Each project has a long address at `app.flisk.si`, and it works after the deploy. You can ask for a short one, such as `my-app.flisk.sh`. A person at Flisk says yes or no. Then both work.
