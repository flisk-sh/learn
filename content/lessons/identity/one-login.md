---
title: One login for every site
minutes: 6
icons: [flisk-cli, chat]
sources:
  - [Flisk login, https://github.com/flisk-sh/login#sign-in]
---
A Flisk site has no GitHub app and no password list of its own. It sends the visitor to `login.flisk.si`.

1. The site sends the visitor to `login.flisk.si/start` with the address to come back to.
2. The visitor signs in with GitHub.
3. Login sends them back with a **signed token**: who they are, and which site it is for.
4. The site checks the signature with Login's **public** key.

## Why this is safe

- **The site holds no secret for it.** A public key can check a token but cannot make one.
- **The token lasts 60 seconds.** A stolen old one is useless.
- **It is made for one site.** A token for Chat is refused by Learn.

After that, the site keeps its own session, so the visitor does not sign in on every page.

## A common mistake

A new site must not register its own GitHub app "just for now". That adds a secret to store, replace and leak, and the visitor has to approve one more app.
