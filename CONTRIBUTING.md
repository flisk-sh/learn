# Contributing to Flisk Learn

## Setup

```bash
bun install
```

This also turns on the git hooks in `.githooks` (`git config core.hooksPath .githooks`).

## Test

```bash
bun test test      # the whole unit suite (also runs before every push)
bun run check      # every module must parse and import (runs before every commit)
```

`bun run e2e` runs the Playwright suite against the live site; see the README.

## Sign off

Commit with `git commit -s`. The sign-off line says you wrote the change or may submit it under the MIT licence.

## Pull request checklist

- [ ] One change per pull request, with a title like `fix(area): what changed`.
- [ ] The description starts with `Closes #<issue>` when it fixes an issue.
- [ ] A test fails before the change and passes after it.
- [ ] `bun test test` and `bun run check` pass.
- [ ] No secret, token or key in the diff.

To report a vulnerability, do not open a pull request or an issue: see [SECURITY.md](SECURITY.md).
