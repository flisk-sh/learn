---
title: Can AI answers cite your site?
minutes: 6
icons: [citable, readme-checker]
sources:
  - [Citable, https://github.com/flisk-sh/citable#readme]
---
People now ask an assistant before they open a search page. [Citable](https://citable.flisk.si) tells you if your page can appear in those answers.

Put its address in front of yours:

```text
https://citable.flisk.si/example.com/pricing
```

You get a score out of 100 and a fix for each problem.

## What it scores

- **Can answer crawlers read you?** These fetch a page to answer a question, such as `OAI-SearchBot`, `Claude-User` and `PerplexityBot`.
- **What do they see without JavaScript?** Text that only a script draws may be missing.
- **Can they quote you?** Title, description, headings and structured data.

## What it does not score

Training crawlers, such as `GPTBot`, are listed but not scored. Blocking them is your choice, and it does not lower the result.

Citable uses rules and never calls a model. It does not write the fix for you either: its buttons hand the list to your own assistant, such as ChatGPT or Claude.

A link to a report holds only the address of the page. The report itself is kept for about an hour. After that, the same link makes a new check. Save a result that you want to keep.

## Try it

Check a page you own, fix one problem, and check it again.
