---
title: Static assets, and why Flisk pages are static
minutes: 7
icons: [websites]
sources:
  - [Static assets, https://developers.cloudflare.com/workers/static-assets/]
  - [Static assets billing and limitations, https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/]
  - [Workers limits, https://developers.cloudflare.com/workers/platform/limits/]
---
A Worker can also carry **files**: HTML, CSS, images. Cloudflare calls them *static assets*. *Static* means that everyone gets the same file, and no code runs to make it. You put the files in a folder and name the folder at the end of `wrangler.toml`:

```toml
[assets]
directory = "./public"
```

A request for `/` now returns `public/index.html`. A request for a path that is not a file goes to your Worker, if you have one.

## Files cost no requests

This is the point of the whole lesson. Cloudflare says it in its billing page: **requests to static assets are free and unlimited.** Only requests that run your Worker count against the plan.

So a page that is a file can be read a million times and use none of the free daily requests. A page that a Worker has to build counts every time. The free plan allows 100,000 such requests a day.

## Choose which paths run the Worker

Without more settings, Cloudflare looks for a file first, and runs the Worker only when there is none. Sometimes the Worker must answer first, whatever files there are. An **API** is an example: addresses that a program asks for data, and not a page for a person. For those paths there is `run_worker_first`:

```toml
[assets]
directory = "./public"
run_worker_first = ["/api/*"]
```

Every address that starts with `/api/` now goes straight to the Worker. For all others, the file comes first. You also protect yourself: a file that lands in `public/api/` by mistake cannot take the place of your API. The configuration of this site does the same: pages are files, and only `/api`, `/auth` and a health check run code. That is why you can open a Flisk page many times and it does not use up the limit that the whole account shares.

Be careful with this. A path in `run_worker_first` always runs the Worker, so it always counts. When the day's limit is used up, those requests are refused with status **429**, which means "too many requests", even when there is a file for them. Keep the list short.

## Why Flisk pages are static

- **They use no Worker requests,** so a crowd of visitors cannot use up the daily limit with them. Neither can a crawler, a program that reads whole sites, for example for a search engine.
- **They are fast and simple.** A file is the same for everyone, so a copy can be kept close to the visitor and used again. That is called a cache.
- **They are safer.** A page that is a file has no code that a stranger can send input to.

The price is that a static page cannot know who is looking. A page that has to say "hello, Ana" asks a small API for it, and only that call runs a Worker.

## Limits for files

On the free plan: 20,000 files for one version of a Worker, and 25 MiB for one file. Cloudflare's limits page lists the current numbers.

Two things that surprise people:

- You cannot ask for a part of a file. A browser that jumps to the middle of a video asks for only that part, with a line in the request called `Range`. Static assets send the whole file back. So keep long videos in a store that can send parts, such as R2 (next lesson).
- A new deploy changes all files at once. A page that was loaded just before can ask for a file that is not in the new version. And if a deploy leaves files out by mistake, each request for one of them runs the Worker instead. That can use up the day's limit quickly.

## Try it

In the folder of your first Worker, make a folder `public` with a small `index.html` in it. Add the `[assets]` block from above, with `run_worker_first`, at the end of `wrangler.toml`. Start the Worker again and open two addresses:

- `http://localhost:8787/` shows your page. That is the file.
- `http://localhost:8787/api/hello` says `You asked for /api/hello`. That is the Worker.

You use this again in the lab after the last lesson.
