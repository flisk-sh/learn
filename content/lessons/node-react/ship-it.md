---
title: Your app at a real address
minutes: 15
icons: [ship, host]
computer: own
book: [{ book: extended, page: 10 }, { book: products, page: 13 }]
sources:
  - [Ship, https://github.com/flisk-sh/ship#readme]
  - [Only free providers, https://github.com/flisk-sh/ship/blob/main/docs/adr/0010-own-free-providers.md]
  - [The list of providers that Ship reads, https://github.com/flisk-sh/ship/blob/main/src/fleet-providers.generated.js]
  - [Box API keys (Upstash), https://upstash.com/docs/box/overall/quickstart]
  - [A stopped app wakes on a visit, https://github.com/flisk-sh/ship/blob/main/docs/adr/0014-wake-on-visit.md]
  - [A push redeploys a running app, https://github.com/flisk-sh/ship/blob/main/docs/adr/0015-redeploy-on-push.md]
---
**Today your app gets an address that works on any phone.** You choose where it runs, you give it its settings, and you read what the machine says.

## What happens when you press Deploy

[Ship](https://ship.flisk.si) does what you did on your own computer, on a small machine:

1. It starts a machine at **your** provider.
2. It clones your public repository.
3. It runs `npm ci`, which installs exactly what `package-lock.json` says.
4. It runs `npm run build`, then `npm start` with `PORT=3000`.
5. It asks `http://127.0.0.1:3000/` until the app answers, and then gives it a public address.

So Ship needs nothing special from your code. An app that starts from a clean copy of its repository runs anywhere.

## First deploy

1. Open Ship and sign in with GitHub.
2. Pick `job-tracker` from your Flisk projects, or type `your-name/job-tracker`. Press **Deploy**.
3. Ship asks for a provider. This is where your app will run, on an account that belongs to you. Ship recommends Upstash, because its own steps were tried there.
4. Open the provider and sign up. In Upstash, choose **Box** in the menu, then **Settings**, then [Box API Keys](https://console.upstash.com/box?tab=settings&section=api-keys), and create a key there. Upstash has other products with keys of their own, and Ship needs the one for Box.
5. Paste the key into Ship. It is stored sealed, and is never shown again. Then the deploy goes on by itself.

Read the provider's terms before you agree. Ship's list, read on 2026-12-24, says that Upstash has a free plan with 5 CPU hours a month. Ship uses only providers that have a free offer. It cannot see how much of yours is left. If a provider asks for a payment card and you do not want that, choose another one under **Use another provider**.

## Read the log

Open **Full log** while it runs. You will see lines like these:

```text
start pod
clone your-name/job-tracker
node app: install, migrate and build (...)
start the app
wait for port 3000
app answers
live at https://...
```

When a deploy fails, look for the line that starts with `error:`. It names the part that failed. Under it you see only the last lines of what that part printed, so the reason itself can be missing. Then find it on your own computer:

| The line says | Look at |
| --- | --- |
| `clone failed` | The repository is private, or the name is wrong |
| `build failed` | Run `npm ci` and `npm run build` on your computer, and read the first error. Did you commit `package-lock.json`? |
| `build failed`, but both commands work for you | npm can leave out files for other systems. Delete `node_modules` and `package-lock.json`, run `npm install`, and commit the new file |
| `health check timed out` | The app does not start, or does not listen on `process.env.PORT` |

## Your address

Ship makes it from the names of the repository and its owner: `job-tracker-your-name.app.flisk.si`. Capital letters become small, other signs become a hyphen, and a long name is cut at 40 characters. Copy it from the project in Ship, and do not type it from memory. The address in the last line of the log is another one: it belongs to the machine, and changes with every deploy.

Open it. The page works and shows the demo data. Now try to add an application with your password. It does not work: the app answers `401`. That is right. Your password is on your computer, in a file that Git ignores. The app has no password yet, so it lets nobody write.

## Give it its settings

In Ship, open the project and its tab **Secrets**. Save two:

| Name | Value |
| --- | --- |
| `APP_PASSWORD` | The password from your password manager |
| `LEARN_CODE` | Your code from [the page of this course](/courses/node-react), under the certificate. Sign in to see it |

Press **Redeploy with these secrets**. A program reads its settings when it starts, so a new value needs a new start. The log now has the line `write app secrets: APP_PASSWORD, LEARN_CODE`: the names, never the values.

Do not save a secret with the name `NODE_ENV` and the value `production`. npm would then leave out the dev dependencies, and Vite is one of them.

When it is live, add an application with your password from your phone.

## What stays, and what does not

An app with a server stops 30 minutes after its deploy, so that it does not use up your free plan. The next person who opens the page wakes it. That takes a few minutes, and the person sees a waiting page.

A wake is a whole new deploy on a new, empty machine. A push is one too. So this is what you keep:

| | After a stop, a push or a redeploy |
| --- | --- |
| Your code | Stays. It comes from GitHub |
| Your secrets | Stay. Ship keeps them |
| The address | Stays |
| Applications that you added | **Gone.** The list starts again with the three examples |
| A file that the app writes | Gone, for the same reason |

This is why the list is in memory. A file or a database on the same machine would be gone at the same moment, and it would only look as if it were safe. For a public demo it is even good: it always starts clean.

An app for real users needs a database that lives somewhere else, at a provider of databases. The app gets its address as one more secret. `server/jobs.js` is the only file that would change, because nothing else knows where the list is kept.

Two limits to know: visitors can wake an app 8 times in a day, and only by opening the page in a browser. A command such as `curl` does not wake it.

## Tell the platform

Open your project in [Flisk Platform](https://platform.flisk.si). It asked Ship, so the step **Put it online** is done. The next step shows your new address: press **Use this address**. One step is left, the visits. That is the next lesson.
