---
title: What a Worker is, and your first one
minutes: 8
icons: [websites]
sources:
  - [Workers overview, https://developers.cloudflare.com/workers/]
  - [Get started with Wrangler, https://developers.cloudflare.com/workers/get-started/guide/]
  - [Local development, https://developers.cloudflare.com/workers/development-testing/]
---
Cloudflare is a company with computers in hundreds of cities. A **Worker** is a small program that Cloudflare runs for you on the computer nearest to the visitor. It receives a request ("give me this address") and sends back a response. You do not rent a server, and you do not keep one running.

A Flisk site with a back end, such as this one, is a Worker. The smallest one is a JavaScript file with one function.

## The smallest Worker

Make an empty folder called `my-first-worker` and open it in your code editor. Save this in it as `index.js`:

```js
export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    return new Response(`You asked for ${pathname}\n`);
  },
};
```

- `export default` hands this object to Cloudflare, so that it can find your function.
- `fetch` is the function that Cloudflare calls, once for each request. The name is fixed.
- `new URL(request.url)` splits the address into parts. `pathname` is the part after the site's name, such as `/hello`.
- `Response` is the answer. The text stands between backticks, and `${pathname}` puts the value into it. `\n` ends the line.

Nothing runs between requests.

## What Cloudflare needs to know

A second file in the same folder, `wrangler.toml`, names the Worker and the file to start with:

```toml
name = "my-first-worker"
main = "index.js"
compatibility_date = "2026-10-01"
```

`compatibility_date` pins the behaviour of the Workers runtime to that day, so an update to the platform does not change your Worker without you asking. For a new Worker, use the date on which you write it.

## Run it on your own computer

You need Node.js 22.12 or newer. No Cloudflare account and no sign-in are needed to run a Worker locally.

Open a terminal in the folder and run:

```bash
npx wrangler@4 dev --port 8787
```

**Wrangler** is Cloudflare's command-line tool. `npx` comes with Node.js: it downloads a tool and runs it, so there is nothing to install first. The first run takes a minute. Then you see:

```text
Ready on http://localhost:8787
```

`localhost` means this computer, and `8787` is the port, the numbered door that the program listens on. Wrangler may also print a notice about a newer tool called `cf`. You do not need it here.

This terminal is busy now, and that is right: the Worker runs as long as the command does. Open `http://localhost:8787/hello` in your browser. Or open a **second** terminal and ask from there:

```bash
curl http://localhost:8787/hello
```

You should see `You asked for /hello`. Change the text in `index.js` and save. Wrangler reloads by itself, so ask again and see the new text.

To stop the Worker, press `Ctrl+C` in the first terminal.

## Three limits of a Worker to remember

- It is **not a long-running server.** Each request gets a short slice of CPU time, the time in which your code really works. On the free plan that is 10 ms (thousandths of a second). Waiting for an answer from somewhere else does not count.
- It has **no disk of its own.** Anything that must stay goes to storage: see [Where to keep data](/courses/cloudflare/where-to-keep-data).
- It **starts when asked.** You cannot count on a variable to still hold its value for the next request.

The numbers for the free plan are in [the last lesson](/courses/cloudflare/the-free-plan). In the lab after the last lesson you build a bigger Worker yourself.

## Deploying is a different step

`npx wrangler@4 deploy` sends your Worker to your Cloudflare account, and needs one. This course never does it. You can see what it would upload, with no account: `npx wrangler@4 deploy --dry-run --outdir dist` builds the Worker into a folder called `dist`, lists what it found, and stops.
