---
title: From a failure to a fix
minutes: 6
icons: [traces, gel, platform]
sources:
  - [Flisk Traces, https://github.com/flisk-sh/traces#readme]
  - [GEL, https://gel.flisk.si]
  - [How this course finds our bugs (ADR 0006), https://github.com/flisk-sh/.github/blob/main/docs/adr/0006-the-platform-course-finds-our-bugs.md]
---
**You found something broken. What happens to it?**

## What a good error report has

Four things: **what** you used, **what** you did, **what** you expected, and **what** came back. A lab step has all four already, which is why a failed step is worth more than a message that says *it does not work*.

## Traces: only what went wrong

[Flisk Traces](https://traces.flisk.si) keeps no normal requests. A row means a request failed, was refused by a limit, was very slow, or took an unexpected way. The same failure within a minute is one row with a count. After 14 days it is gone. Only the owner can read it.

## Three kinds of failure

| You see | It usually means | Who fixes it |
| --- | --- | --- |
| *limit*, *429*, *try tomorrow* | A free allowance is used up | Nobody, it comes back |
| *502*, *503*, no answer | Something behind the product is down | Often outside Flisk |
| *500*, a wrong answer, an empty page | A bug | Us |

In December 2026 we counted two weeks of rows. Four of five were the first kind. That is why it helps to tell them apart.

## GEL: rules, not guesses

[GEL](https://gel.flisk.si) is the robot that guards our code. It repairs what a clear rule can repair, and checks its own work. A job that reads Traces the same way, groups the failures and undoes a bad release is being built. It is not live yet.

## Report a bug that a button cannot tell

If you know more than *it failed*, open an issue in the product's repository on GitHub. Issues are public, so leave out private details.
