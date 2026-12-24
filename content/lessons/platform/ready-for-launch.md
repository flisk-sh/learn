---
title: Good enough to show to strangers
minutes: 8
icons: [readme-checker, citable, put-my-page-online]
sources:
  - [README Score, https://readme.flisk.si/checks]
  - [Actions Pin Check, https://pin-check.flisk.si]
  - [Still Supported, https://eol-check.flisk.si]
  - [Real Package, https://real-package.flisk.si]
  - [The Open Graph protocol, https://ogp.me]
---
**On your computer everything looks fine.** Before a client pays, a developer goes through a list. Pilots do the same, for the same reason.

## What a visitor meets first

Most people will see Lena's website for the first time as a **link in a chat**. The title, the sentence and the picture come from four lines in the head of your page:

```html
<meta property="og:title" content="Salon Lena">
<meta property="og:description" content="Haircuts and beards in the old town. See free times.">
<meta property="og:image" content="https://example.com/salon.jpg">
<meta name="twitter:card" content="summary_large_image">
```

A photo from a phone is several megabytes. [Studio](https://studio.flisk.si) makes it small in your browser, and the photo never leaves your computer.

## What the next developer meets first

The next developer may be you, in a year. They open the **README**. It says what this is, how to start it and what to do when it does not start. [README Score](https://readme.flisk.si) reads yours and names the first thing to add.

## What nobody sees until it hurts

| Question | Why it matters | Product |
| --- | --- | --- |
| Does this package exist? | AI assistants sometimes name packages that nobody made | [Real Package](https://real-package.flisk.si) |
| Can my build tools change without me? | A tag such as `v7` can point to other code tomorrow. A full commit cannot | [Actions Pin Check](https://pin-check.flisk.si) |
| Is my Node.js still repaired? | Old versions get no security fixes | [Still Supported](https://eol-check.flisk.si) |

Work through the list until it is clean. *It works on my computer* is where the job starts.
