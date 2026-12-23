---
title: Static assets, and why Flisk pages are static
minutes: 7
icons: [websites]
sources:
  - [Static assets, https://developers.cloudflare.com/workers/static-assets/]
  - [Static assets billing and limitations, https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/]
  - [Workers limits, https://developers.cloudflare.com/workers/platform/limits/]
---
A Worker can also carry **files**: HTML, CSS, images. Cloudflare calls them *static assets*. You put them in a folder and name the folder in `wrangler.toml`:

```toml
[assets]
directory = "./public"
```

A request for `/` now returns `public/index.html`. A request for a path that is not a file goes to your Worker, if you have one.

## Files cost no requests

This is the point of the whole lesson. Cloudflare says it in its billing page: **requests to static assets are free and unlimited.** Only requests that run your Worker count against the plan.

So a page that is a file can be read a million times and use none of the free daily requests. A page that a Worker has to build counts every time.

## Choose which paths run the Worker

Sometimes you want the Worker to run first for a path, for example for an API. That is `run_worker_first`:

```toml
[assets]
directory = "./public"
run_worker_first = ["/api/*"]
```

Here `/api/…` runs the Worker, and everything else is a file. The configuration of this site does the same: pages are files, and only `/api`, `/auth` and a health check run code. That is why you can open a Flisk page many times and it does not use up the limit that the whole account shares.

Be careful with this. Cloudflare's page warns that a path in `run_worker_first` always runs the Worker. When the free plan's limit is passed, those requests get a 429 error instead of the file. Keep the list short.

## Why Flisk pages are static

- **They use no Worker requests,** so a crowd of visitors, or a crawler, cannot use up the daily limit with them.
- **They are fast and simple.** A file is the same for everyone and can be cached.
- **They are safer.** A page that is a file has no code that a stranger can send input to.

The price is that a static page cannot know who is looking. A page that has to say "hello, Ana" asks a small API for it, and only that call runs a Worker.

## Limits for files

On the free plan: 20,000 files for one version of a Worker, and 25 MiB for one file. Cloudflare's limits page lists the current numbers.

Two things that surprise people:

- A file request that includes a `Range` header gets the whole file back. Video in some browsers needs ranges, so serve large video from storage that supports them, such as R2.
- A new deploy changes all files at once. A page that was loaded just before can ask for a file that is not in the new version. If a deploy ever leaves out files, requests for them fall through to the Worker, and that is a way to use the day's limit quickly.

## Try it

Do it in the lab: you add a `public/index.html` to your Worker, and see that `/` is the file while `/api/hello` is the Worker.
