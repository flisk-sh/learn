---
title: What a Worker is, and your first one
minutes: 8
icons: [websites]
sources:
  - [Workers overview, https://developers.cloudflare.com/workers/]
  - [Get started with Wrangler, https://developers.cloudflare.com/workers/get-started/guide/]
  - [Local development, https://developers.cloudflare.com/workers/development-testing/]
---
A **Worker** is a small program that Cloudflare runs for you, close to the visitor. It receives a request and sends back a response. You do not rent a server, and you do not keep one running.

Every Flisk site that has a back end, such as this one, is a Worker. Its code is a JavaScript file with one function.

## The smallest Worker

```js
export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    return new Response(`You asked for ${pathname}\n`);
  },
};
```

`fetch` runs once for each request. `request` says what was asked. The `Response` is the answer. Nothing runs between requests.

## What Cloudflare needs to know

A second file, `wrangler.toml`, names the Worker and its entry file:

```toml
name = "my-first-worker"
main = "index.js"
compatibility_date = "2026-10-01"
```

`compatibility_date` pins the behaviour of the Workers runtime to that day, so an update to the platform does not change your Worker without you asking. Use today's date for a new Worker.

## Run it on your own computer

You need Node.js 22.12 or newer. No Cloudflare account and no sign-in are needed to run a Worker locally.

```bash
npx wrangler@4 dev --port 8787
```

Wrangler is Cloudflare's command-line tool. The first run downloads it. You should see a line that ends with `Ready on http://127.0.0.1:8787`. In a second terminal:

```bash
curl http://127.0.0.1:8787/hello
```

You should see `You asked for /hello`. Change the text in `index.js` and save. Wrangler reloads by itself.

## Three limits of a Worker to remember

- It is **not a long-running server.** Each request gets a short slice of CPU time. On the free plan that is 10 ms.
- It has **no disk of its own.** Anything that must stay goes to storage: see [Where to keep data](/courses/cloudflare/where-to-keep-data).
- It **starts when asked.** You cannot count on a variable in memory to be there for the next request.

The numbers for the free plan are in [the last lesson](/courses/cloudflare/the-free-plan). Make a Worker yourself in the lab that comes after the lessons.

## Deploying is a different step

`npx wrangler deploy` sends your Worker to your Cloudflare account, and needs one. This course never does it. You can see what it would upload, with no account, using `npx wrangler deploy --dry-run --outdir dist`.
