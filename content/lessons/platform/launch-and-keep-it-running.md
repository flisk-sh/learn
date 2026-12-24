---
title: First customers, and a quiet night
minutes: 8
icons: [grow, business, platform]
sources:
  - [Grow, https://grow.flisk.si/llms.txt]
  - [Flisk Business, https://business.flisk.si]
  - [Email Domain Score, https://mail-score.flisk.si]
  - [Voto, https://voto.flisk.si]
  - [Flisk Jobs, https://jobs.flisk.si/llms.txt]
---
**A website that nobody visits is not finished.** A website that is down and nobody notices is worse.

## Get the first customers

- [Grow](https://grow.flisk.si) reads the website and suggests who would come, where they are and what to write to them. Change the words so that they sound like Lena.
- [Flisk Business](https://business.flisk.si) shows the website in words that an owner understands. Open it together with your client.
- [Voto](https://voto.flisk.si) is a board where new products are shown for a day. It suits an app better than a salon, so keep it for your own ideas.

## Make sure that the mail arrives

If Lena writes from her own address, three settings tell others that the mail is really hers. [Email Domain Score](https://mail-score.flisk.si) says which one is missing.

## Know it before the client does

A small script can open the website and say *up* or *down*:

```bash
code=$(curl -s -o /dev/null -m 10 -w '%{http_code}' "$1")
```

When it is down, read the number before you change anything:

| You see | It usually means | What you do |
| --- | --- | --- |
| 404 | The address is wrong, or the page moved | Look at the address first |
| 429 | Too many requests, or a used-up allowance | Wait, then find out who asks so often |
| 500 | Your program made a mistake | Read its log |
| 502, 503, 000 | Something behind it does not answer | Look at the provider's status page |

## Your portfolio

People who change their profession are asked one question: *what have you built?* Now you have an answer with an address. Write it down in five lines: who the client was, what they needed, what you built, what was hard, and the link. If your client is Lena from this course, say so. It is a practice project, and it is still your work.

Then find the next one. [Flisk Jobs](https://jobs.flisk.si) shows what a clear task looks like: what to do, and when it is done.
