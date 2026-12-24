---
title: Pages or Ship?
minutes: 5
computer: own
icons: [put-my-page-online, host]
sources:
  - [Pages, https://github.com/flisk-sh/pages#readme]
  - [Ship, https://github.com/flisk-sh/ship#readme]
---
Ask one question: **does something have to keep running?**

- **No, it is files.** A report, a dashboard, a mockup. Use [Pages](https://pages.flisk.si).
- **Yes, it is an app.** A server that answers requests. Use [Ship](https://ship.flisk.si).

| | Pages | Ship |
| --- | --- | --- |
| You give it | An `.html` or `.md` file, or a folder | A GitHub repository |
| It gives you | A page at `pages.flisk.si/@you/name/` | A running app at `repo-owner.app.flisk.si` |
| Runs on | GitHub Pages, static | A pod from your own provider, through Fleet |
| Ends | When you remove it | The pod stops 30 minutes after the deploy |

That last line surprises people. Ship shows an app to someone; it is not where you keep one running for customers.

The time counts from the deploy, not from the last visitor.

## Secrets and names on Ship

- **A secret reaches the app at deploy.** Save it in the project's Secrets tab, then deploy again. The running app keeps the old value until then. Ship never shows a value again, not even to you.
- **A project can have a short name**, such as `my-app.flisk.sh`. When you change it, the old name sends visitors to the new one for 30 days and then stops. Update your links before that.

## Put a page online

```bash
npx -y @flisk-sh/pages publish page.html --wait
```

`--wait` returns when the link answers. An HTML page needs the GitHub CLI signed in (`gh auth login`).
