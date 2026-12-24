---
title: Check a page before and after you publish
minutes: 7
icons: [put-my-page-online, citable, readme-checker, flisk-analytics]
sources:
  - [Pages, https://github.com/flisk-sh/pages#readme]
  - [How a page is published, https://github.com/flisk-sh/pages/blob/main/.github/workflows/publish.yml]
  - [Citable, https://github.com/flisk-sh/citable#readme]
  - [README Score, https://github.com/flisk-sh/readme-score#what-it-checks]
  - [Flisk Analytics, https://github.com/flisk-sh/analytics#readme]
---
## What happens when you publish

- **A folder needs a start page**: `index.html` or `index.md`.
- **You get a pull request that you do not merge.** Pages checks your files, publishes them, and closes the pull request with the link.
- **The same name means the same address.** When you publish again, the page gets a new version and shared links go on working.

## Before: check it at home

The website of Citable reads only public addresses. Its command runs on your computer, so it can also read a preview at `localhost`.

## During: read a score the right way

- The Citable Action takes the score of the **lowest** page. One weak page is enough to fail the job.
- When a site's protection turns Citable away, you get a partial report that says so. An empty page would get a low score, but this is not the same.
- README Score never runs your README. "Works from scratch" means that the needed tools, files and commands are written down. Only a person or a machine that follows the steps knows if they work.
- README Score also compares your website with your README. The title and the first command should say the same in both places.

## After: count visitors without cookies

Flisk Analytics uses no cookies. It knows a visitor for one day only, and cannot know the same person again tomorrow. So the number for a week is the sum of its days, and a person who comes back each day counts each day.
