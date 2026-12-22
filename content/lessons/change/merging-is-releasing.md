---
title: Merging is releasing
minutes: 7
icons: [gel, traces]
sources:
  - [How Workers deploy, https://github.com/flisk-sh/.github/blob/main/docs/adr/0002-worker-deploys.md]
  - [Release and rollback, https://github.com/flisk-sh/.github/blob/main/docs/adr/0001-release-and-rollback.md]
---
Many Flisk sites are Cloudflare Workers that share one deploy workflow. There, a merge to `main` goes live by itself:

1. The tests run. If they fail, nothing is deployed.
2. New database migrations are applied.
3. The Worker is deployed.
4. The live address is checked. If it worked before and is broken now, the old version comes back.

The run stays **red** after that, although the site works again. Your change is not live, and red is how GitHub tells you.

Sometimes the check cannot see the site, for example because Cloudflare asks it to prove that it is not a robot. Then the new version stays, and the run warns you. The old version comes back only when the check is sure.

## Why a database change may only add

Step 4 returns the old **code**. It cannot return the old **data**. So the previous version of the code must still work with the new database.

Put the change in `migrations/`, and only add: a new table, or a new column that may be empty. To remove a column, first ship code that no longer uses it. Remove it in a later change.

`schema.sql` creates only what does not exist yet. A new column in a `CREATE TABLE` there does not reach a table that is already live. The deploy compares the two and stops.

## Why you never make a deploy token

A deploy needs a Cloudflare token. A program in `flisk-sh/secrets`, called the rotator, makes it, stores it as a GitHub Actions secret, and replaces it before it expires.

If a new repository has no token yet, do not copy one from another place. A copied token is never replaced, and nobody knows where it is used.

The rotator does not touch a token that a person made. Delete that token, and the rotator makes its own.
