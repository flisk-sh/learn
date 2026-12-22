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
3. Login sends them back with a **signed token** in the address of your page: who they are, and which site it is for. There is no code that your server has to exchange.
4. The site checks the signature with Login's **public** key.

## Why this is safe

- **The site holds no secret for it.** A public key can check a token but cannot make one.
- **The token lasts 60 seconds.** A stolen old one is useless.
- **It is made for one site.** A token for Chat is refused by Learn.

After that, the site keeps its own session, so the visitor does not sign in on every page.

## What the token tells you, and what it does not

It holds the GitHub name and the GitHub **id number**. Store the number: a person can change the name, and someone else can take it.

It holds no email address. If your site needs one, ask the person.

Your site may suggest an account with `login_hint`. That is only a suggestion to GitHub. Who signed in is what the token says.

Signing in gives your site no access to GitHub. For that, see [the next lesson](/courses/identity/connectors).

## A common mistake

A new site must not register its own GitHub app "just for now". That adds a secret to store, replace and leak, and the visitor has to approve one more app.
