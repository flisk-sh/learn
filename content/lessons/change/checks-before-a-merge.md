---
title: Checks before a merge
minutes: 6
icons: [gel, cilytics]
sources:
  - [GEL, https://github.com/flisk-sh/gel#readme]
---
[GEL](https://gel.flisk.si) runs a set of checks, called **guards**, on every pull request. They catch what a tired person or an AI agent ships by mistake: a leaked key, a workflow with too many rights, a pull request that says "all tests pass" while a check is red.

## Report or block

Every guard has a level:

- **report** shows the finding. The pull request can still merge.
- **block** fails the check until the finding is fixed.

Most guards start in `report`. A few block with no settings, such as `secret-scan`. A repository sets its own levels in `docs/gel.json`. One setting there surprises people: see [the next lesson](/courses/change/what-a-green-check-means).

A finding in `report` is still worth reading. It is often the first sign of a guard that will block later.

## Try it on any folder

GEL needs no account and no network:

```bash
git clone https://github.com/flisk-sh/gel && cd gel
node bin/gel.mjs run --root /path/to/your/repo
```

It prints one row for each guard, then the first findings.
