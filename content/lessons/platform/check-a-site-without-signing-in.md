---
title: Check a site without signing in
minutes: 6
icons: [platform]
sources:
  - [Flisk Platform, https://platform.flisk.si]
  - [Platform README, https://github.com/flisk-sh/platform#readme]
  - [ADR 0003 Live checks read only public pages, https://github.com/flisk-sh/platform/blob/main/docs/adr/0003-live-checks.md]
---
[Flisk Platform](https://platform.flisk.si) is one place for every Flisk service. Its tagline is *connect your website to everything*. The first thing it does needs **no account**.

Open platform.flisk.si, type a website such as `learn.flisk.si`, and press Enter. In a few seconds you see what is connected and what is not.

## What it checks

| Check | What it tells you |
| --- | --- |
| Site | Is it up, how fast it answers, and where it is hosted |
| Analytics | Is the Flisk Analytics tag in the page |
| Link preview | Does a shared link look right in chat apps |
| Citable | Can an AI answer cite the page |
| Mail | Whether the domain's mail records are set up |
| README and GEL | With a GitHub repository: how good the README is, and whether GEL guards the repository |
| Pinned actions | With a repository: can the tools in its build change without you |
| Supported versions | With a repository: is something it uses past its end of life |
| Stars | With a repository: how many stars Ranker counts for it |

The page shows a score, **Connected**, **To do** or **Could not check** for each one. In the terminal, `state` is `ok` when the check got its answer, `unknown` when it did not, and `bad` when the website is down.

## Do it from the terminal

The page uses an open address, and so can you:

```bash
curl -s "https://platform.flisk.si/api/check?site=learn.flisk.si"
```

You should see one line of JSON for each check, as each one finishes. The first line is `{"check":"start",...}`. A later line looks like this one:

```text
{"check":"site","state":"ok","status":200,"ms":115,"url":"https://learn.flisk.si/",...}
```

Your numbers will differ. Add `&repo=owner/name` to include the repository checks.

A slow check never holds up a fast one, because each answer is its own line.

## Rules you can rely on

These come from the platform's own decision record (ADR 0003).

- **It reads only what any visitor can read.** It will not check an address with an IP number, a port, a user name or a local name, and it checks every redirect by the same rule. It cannot be used to look at a private place.
- **It is polite.** A result is kept for 5 minutes, so pressing refresh does not hit the site again. One visitor can start 20 checks a minute.
- **"Unknown" is an answer.** If a check fails, it says it could not check. It never shows a guess, or an old number as a new one.

## One thing it cannot see

The platform does not run your page's JavaScript. If your analytics tag is added by a script or a tag manager, the check says *not found in the page*, and says why. That is a limit of the check, not a fault in your page.

## Try it

Check the website that you built for Lena, at its pages.flisk.si address. Look for a low score or **To do**, and choose one to improve first. This is what a developer does for a client. **Could not check** means that the check got no answer, so try it again later.

Is your website not online yet? Publish it first with [Choose where to ship](/courses/platform/choose-and-ship). On Day 5 you learn how to keep a site as a project.
