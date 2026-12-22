---
title: Let a workflow publish and check
minutes: 6
icons: [put-my-page-online, citable, readme-checker]
sources:
  - [Pages Action, https://github.com/flisk-sh/pages#github-action]
  - [Citable Action, https://github.com/flisk-sh/citable#github-action]
  - [README Score, https://github.com/flisk-sh/readme-score#what-it-checks]
---
A check that somebody has to remember is soon forgotten. These run by themselves.

## Publish a report from GitHub Actions

The Pages Action checks a page, and with `command: publish` it also puts it online. You create **no secret** for it. GitHub gives the job a short-lived token that says which repository it is (OIDC), and Pages reads the owner from that.

## Stop a page from getting worse for AI search

```yaml
- uses: flisk-sh/citable@v1
  with:
    urls: https://example.com/
    min-score: 90
```

The job fails below `min-score`. It leaves out the **speed** check unless you change `skip`, so a slow page can still pass here.

## Keep the README honest

[README Score](https://readme.flisk.si) gives points with fixed rules and no AI, so the same README always gets the same score. Give it the repository, not only the text. When you paste the text, it cannot see your files, and it leaves the checks that need them out of the score.

[README Diagram](https://diagram.flisk.si) draws a picture from the README alone: its headings, its code blocks and the technologies it names. It does not read your code. If a part is missing in the picture, write about it in the README.
