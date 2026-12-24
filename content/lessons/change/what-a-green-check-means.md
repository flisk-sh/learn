---
title: What a green check does not tell you
minutes: 7
icons: [gel]
sources:
  - [GEL guards, https://github.com/flisk-sh/gel/blob/main/docs/guards.md]
  - [GEL settings, https://github.com/flisk-sh/gel#settings-from-ci-inputs]
---
A guard is a rule, and every rule has an edge. Know the edges, or you trust a green check too much.

| Guard | What it stops | What it leaves out |
| --- | --- | --- |
| `secret-scan` | Real keys in files | Files with tests, because invented keys are normal there |
| `frozen-install` | `npm install`, `bun install` and others that can bring new versions. Use `npm ci` or a frozen lockfile | Global installs (`-g`), because they have no lockfile |
| `workflow-timeouts` | A job with steps and no `timeout-minutes` | A job that only calls a reusable workflow. The limit belongs in that workflow |
| `api-contract` | A change that breaks people who use your API: an endpoint is gone, or a new value is required | A description that it cannot read, such as one with YAML anchors. It does not guess, so the pull request passes |
| `migrations-append-only` | A migration on `main` that is edited, renamed or deleted | New migrations, which are always fine |

## Block needs a mode

This setting looks right and does not block:

```json
{ "guards": { "workflow-timeouts": "block" } }
```

Without a `mode`, a guard that you list as `block` only reports. The few guards that block by default still do. Set `"mode"` too, and run GEL once to see the level of each guard in its table.

## What the mode does

The `mode` is the level of every guard that your file does not name, also of guards that come later. With `"mode": "block"`, a new guard blocks from its first day. With `"mode": "report"`, every guard only reports, also one that you list as `block`. The one exception is a guard under `enforce`.

The guards read your files where they already are: on your computer or in your own workflow. They need no model and no network.

## Which version runs

`flisk-sh/gel@v1` is a tag that moves with GEL's main branch. New guards arrive without a change on your side. If you do not want that, pin a full version or a commit.
