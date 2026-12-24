---
title: Choose a place, and ship it
minutes: 12
icons: [ship, fleet, host, put-my-page-online]
sources:
  - [Pages, https://pages.flisk.si/about]
  - [Ship, https://ship.flisk.si]
  - [Fleet prices, https://fleet.flisk.si/pricing]
  - [Host, https://host.flisk.si/llms.txt]
---
**Today the website leaves your computer.** This is the day that people remember.

## A page or an app?

| | Lena's website now | Lena's website with a server |
| --- | --- | --- |
| What it is | Files that never change by themselves | A program that runs all the time |
| Where it goes | [Pages](https://pages.flisk.si) | [Ship](https://ship.flisk.si), from a GitHub repository |
| What it costs | Nothing | What your provider charges |
| What can go wrong at night | Almost nothing | More |

Start with the left side. There the receptionist does not answer, because Pages runs no server, and your form says *Please call us.* When Lena wants the receptionist online too, move to the right: the same files, started with `node server.mjs`.

## Write the decision down

A client will ask *why there?* in half a year. Three lines in a file called `decision.md` are enough: the place, the price, and the reason. Architects call this a decision record. You will be glad that you have it.

## Before you press the button

- The address is **public**. Nothing private goes in.
- A key or a password never goes into a file that you publish.
- An app that nobody uses still costs money at some providers. Stop it when you are done. [Deploy through Ship](/courses/platform/deploy-through-ship) shows how.

## Publish from GitHub

GitHub keeps your files, shows your work to the next client, and can publish the website each time you change it.

1. Open [github.com/new](https://github.com/new). Name the repository `salon-lena`, choose **Public**, and press **Create repository**.
2. Press **creating a new file**. Type the name, paste the text and press **Commit changes**. Do this for `index.html`, `booking.mjs` and `README.md`. The lab computer shows each text when you press its Edit button.
3. Make one more file with the name `.github/workflows/publish.yml`. Each `/` that you type makes a folder:

```yaml
name: Publish
on:
  push:
    branches: [main]
permissions:
  contents: read
  id-token: write
jobs:
  publish:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7
      - run: mkdir site && cp index.html booking.mjs site/
      - uses: flisk-sh/pages@c1fd27b9ab0c82f42e70dfe1e1b8ad811933b127 # v1
        with:
          path: site
          command: publish
          slug: salon-lena
```

Open the tab **Actions** and watch it run. After two minutes the website is at `pages.flisk.si/@your-name/salon-lena`.

`id-token: write` lets the job prove to Pages which repository it is. So there is no key to copy, and no key to lose. The line `cp` names the files that go online. Everything else stays in the repository, which is public too.

## After you press it

Open the address on your **phone**, not on your computer. Then send the link to a friend and look at how it appears in the chat.
