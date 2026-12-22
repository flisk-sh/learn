# 0008. The books use only the official product icons

Status: Accepted (2026-12-22). Adds to [0004](0004-flisk-handbook.md) and [0005](0005-two-longer-books.md).

## Context

The books had wrong icons. Flisk Inference had an old one, because flisk.si had not copied the new one from [flisk-sh/flisk-emoji](https://github.com/flisk-sh/flisk-emoji). Ship, Login and Connectors had no shared icon, so the books drew their own signs for them.

## Decision

1. **flisk-sh/flisk-emoji is the source of every icon.** Its ADR 1 says so, its ADR 2 describes the style, and by its ADR 3 a GEL pull request brings each changed icon to flisk.si.
2. **The books take them from flisk.si** with `scripts/sync-content.mjs`, as the site already does. Never copy an icon by hand.
3. **The books never draw an icon for a product.** Plain drawings are only for things that are not products, such as a visitor, a database or a file. If a product has no icon, add it in flisk-emoji first.
4. **The tests check it.** They fail when a book names an icon that does not exist, or when a plain drawing has the name of a product icon.

## Considered options

- **Deliver from flisk-emoji directly.** Not now: the product map and the icons would then come from two places and could disagree.
- **Keep the drawings in the books.** Rejected: they are one more version of the same icon.

## Consequences

Good: a changed icon needs one change in flisk-emoji, then a sync and a rebuild.

Bad: the sync is started by a person or an agent. Until it runs, the books show the icon from the last sync.
