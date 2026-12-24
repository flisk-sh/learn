---
title: Share something private
minutes: 4
computer: own
icons: [put-my-page-online]
sources:
  - [Private files, https://github.com/flisk-sh/pages#private-files-that-are-never-hosted]
---
A published page is **public**. A name that is hard to guess does not make it private, and removing it later does not take back a copy somebody already made.

For a file that must stay private, do not publish it:

```bash
npx -y @flisk-sh/pages share interview.html --send --to alice --to bob
```

This writes one file for each person. Each file is encrypted and opens itself in a browser with a passphrase. Nothing is uploaded to pages.flisk.si, GitHub or any other server.

The passphrase is shown once and saved nowhere. If somebody loses it, make a new file. The file alone tells a thief very little: it holds no names, and its size is only roughly the size of the page.

## Without --send it is not private

`pages share` without `--send` publishes a **locked** page. The text is encrypted, but it sits on a public git branch, where anyone can get the encrypted page and see its size. The key is in the link. A leaked link opens the page for ever, and you cannot take it back. Use it for convenience, never for something sensitive.

## Two rules

1. Send the file and the passphrase by **different channels**, for example the file by email and the passphrase by phone.
2. Give each person their own file. Then you know whose copy it was.
