# 0001. One learning site: Flisk Learn, with courses, labs and exams

Status: Accepted (2026-12-22)

## In short

Learn, practice and labs become **one product, Flisk Learn, at `learn.flisk.si`**. The three words become three steps inside it:

| Step | The learner | Example |
| --- | --- | --- |
| **Course** | reads | "Run your app with Flisk" |
| **Lab** | does it on a computer, and a command checks the work | "Add a backend resource" |
| **Exam** | proves it | Flisk Foundations ([0003](0003-flisk-certification.md)) |

"Practice" stops being a product name. It is used only in "practice exam".

### Before

![Before: practice.flisk.si and learn.flisk.si both offer the same 29 labs, copied by a script that no longer runs; Flisk 101 lives in the CLI docs; the exam is not built](0001-before.svg)

### After

![After: learn.flisk.si holds course, lab and exam in one repository; practice.flisk.si redirects and keeps progress; a small API reaches Fleet and Inference](0001-after.svg)

## Context

### What each one is

There are two sites, not three. "Labs" and "practice" are the same one: the repository is `flisk-labs` and its address is `practice.flisk.si`.

| | practice.flisk.si | learn.flisk.si |
| --- | --- | --- |
| Repository | `flisk-sh/flisk-labs` | `flisk-sh/learn` |
| What it has | 29 labs: 26 on AI engineering, 3 on the Flisk CLI | The same 29 labs, answers from the docs, and an empty Exam tab |
| Runs on | GitHub Pages, static | A Cloudflare Worker |
| A lab step runs on | A Fleet computer, after the learner pastes a key | A Fleet computer, after sign-in |

A third set, Flisk 101 (13 lessons), is in the `flisk-cli` docs.

### Why there were several

Each was a reasonable step at the time:

1. **2026-10-01, labs.** `flisk-labs` began as recorded walkthroughs of the CLI.
2. **2026-11-15, practice.** It gained the AI course. Chrome warned that `flisk-sh.github.io/flisk-labs` looked fake, so it moved to `practice.flisk.si` ([flisk-labs#31](https://github.com/flisk-sh/flisk-labs/pull/31)).
3. **2026-11-15, learn.** Answering questions and running steps for a signed-in person need a server, which GitHub Pages does not have. A Worker was added the same day, with a copy of the labs.

No record says why the second site did not replace the first. This ADR does that.

### What is wrong now (checked 2026-12-22)

- **Two front doors.** flisk.si lists both, with nearly the same description.
- **The copy cannot be refreshed.** `learn/scripts/sync-content.mjs` reads `_data/tracks.yml` from `flisk-labs`, which is a generated file and is not in that repository. The labs still match today because no lab has changed since 2026-11-15.
- **Progress is split.** Each site keeps passed steps in the browser, under its own address.
- **Learn goes down with the shared daily limit.** All Flisk Workers share 100,000 free requests a day. At 23:10 UTC on 2026-12-21 the limit was used up: `learn.flisk.si` answered 429, and `practice.flisk.si` answered 200.

## Decision

1. **Name and address:** Flisk Learn, `learn.flisk.si`. No new domain.
2. **One repository:** `flisk-sh/learn`. The lab files move in from `flisk-labs` with their git history, so contributors keep their commits. The Worker's copy, `src/data/labs.json`, is made from those files, and a test fails when it is stale.
3. **Pages are static files; only actions use the Worker.** Courses, labs and practice exams are built to HTML and served as Workers static assets. The Worker runs only for `/api/*`, `/auth/*` and `/healthz`. To say who is signed in, a static page reads `learn_name`, a cookie with the GitHub name, set and cleared beside the real session. It proves nothing: every action still checks the session. The way people sign in does not change.
4. **`practice.flisk.si` redirects.** Every old address goes to the same lab on `learn.flisk.si`. The redirect page passes the learner's finished steps along in the link's `#` part, which is not sent to any server.
5. **Flisk 101 stays in `flisk-cli`**, because it changes with the CLI. `scripts/sync-content.mjs` brings it in, with the product icons and the product map of the Flisk bar from `flisk.si`. A weekly job fails when a copy is out of date.
6. **`flisk-labs` keeps only the redirect pages**, and its README points to `learn`.

### Why static pages stay up

Cloudflare says static asset requests are ["free and unlimited"](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/). Its docs do not say what happens to them once the daily limit is reached, so it was measured during the outage above: `analytics.flisk.si/a.js`, a static asset on a Worker, answered 200 while `analytics.flisk.si/api/me`, on the same Worker, answered 429. At 23:25 UTC, `studio.flisk.si/` and `games.flisk.si/`, whole pages served as static assets, also answered 200 while seven other Workers answered 429. All of these were cached files; a page that is not in the cache was not measured.

## Considered options

- **Keep both and fix the copy script.** Rejected: two front doors stay, and so does the question "which one do I use?".
- **Keep `practice.flisk.si` and drop `learn`.** Rejected: a course and an exam do not fit under the word "practice", and the site has no server for grading.
- **A new name, such as Flisk Academy.** Rejected: a third address to explain, while `learn` already says what it is.
- **Pages on GitHub Pages and a separate API address.** Works, but needs two deploys and cross-site sign-in. Kept as the fallback if static pages do stop at the limit.

## Steps

| # | Step | Done when |
| --- | --- | --- |
| 1 | Check that a static page answers when the limit is used up | Done with pages that were already live: see "Why static pages stay up" |
| 2 | Move the labs in, with history, and build them to static pages | All 29 labs open on `learn.flisk.si`, with the old checks passing |
| 3 | Add courses, including Flisk 101 | 24 lessons and 29 labs are in one catalog |
| 4 | Turn `practice.flisk.si` into redirects | All 31 addresses in its sitemap land on the right page, and a finished step is still finished |
| 5 | Update links | `flisk.si`, `fleet` (it names practice as an allowed return address), `roadmap`, `ads`, `awesome-flisk-framework` and `flisk-emoji` point to Learn |

## Consequences

Good: one link to give people. One place to fix a lab. Reading and practising keep working when the shared limit is used up.

Bad: running a step, asking a question, signing in and taking the real exam still stop at the limit. Old links depend on `flisk-labs` staying published. The move touches at least seven repositories.
