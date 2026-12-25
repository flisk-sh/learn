---
title: An empty repository and a project
minutes: 12
icons: [platform, login]
computer: own
book: [{ book: handbook, page: 3 }]
sources:
  - [Flisk Platform, https://github.com/flisk-sh/platform#readme]
  - [One project for every Flisk service, https://github.com/flisk-sh/connectors/blob/main/docs/adr/0151-one-project-a-practice-account-and-switching.md]
  - [Creating a new repository (GitHub), https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository]
  - [Ignoring files (GitHub), https://docs.github.com/en/get-started/git-basics/ignoring-files]
  - [Signing Git in to GitHub (GitHub), https://docs.github.com/en/get-started/git-basics/caching-your-github-credentials-in-git]
  - [Your commit email address (GitHub), https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address]
---
**You will build an app that keeps track of job applications, put it online and see who opens it.** The account, the project, the settings and the code are yours. When an interviewer asks how it works, you know, because you set up every part.

## What you will have at the end

- A page in React and an API in Node, in a public repository of your own.
- The app at its own address, `job-tracker-your-name.app.flisk.si`.
- Numbers about its visitors, with an event that you added.
- A certificate for LinkedIn. Learn gives it after it has looked at your live app.

If you know AWS, this is the same way of working. You open an account, create a project, and turn on each service yourself:

| You need | On AWS | Here |
| --- | --- | --- |
| One place that shows everything | Management Console | Flisk Platform |
| The app online | ECS Express Mode | Ship |
| Who visits | CloudWatch RUM | Flisk Analytics |

These are the closest ideas, not equal products. AWS has managed databases and uptime promises. Flisk has neither.

## What you need on your computer

- **Node.js 22.12 or newer.** `node -v` shows yours. Get it from [nodejs.org](https://nodejs.org/en/download).
- **Git**, and a GitHub account. On Windows, use the program Git Bash for every command in this course. It comes with [Git for Windows](https://git-scm.com/downloads/win).
- **On a Mac or Linux, the [GitHub CLI](https://cli.github.com).** It signs Git in to GitHub. Windows does not need it.
- An editor, such as VS Code.

This course runs on your own computer, because you will look at your page in your own browser and send your code to GitHub with your own sign-in.

## Make the repository

1. Open [github.com/new](https://github.com/new).
2. Name it `job-tracker`. As the owner choose yourself, not an organization: the address of your app ends in the owner's name, and that is how the other services know that it is yours. Choose **Public**: Ship can only read public repositories, and an interviewer can only read a public one too.
3. Do not add a README, a licence or a `.gitignore` there. You make them yourself in a minute.
4. Press **Create repository**.

Then make the folder on your computer:

```bash
mkdir job-tracker
cd job-tracker
git init -b main
```

## Say what must never be sent

Some files must not go into a public repository. Do this before the first commit, because Git remembers a file even after you delete it. Save this as `.gitignore`:

```text
node_modules
dist
.env
```

- `node_modules` holds other people's packages. Anybody can download them again.
- `dist` is what a build makes. It is made again on every build.
- `.env` will hold your password. It stays on your computer.

Save this as `README.md`. It is the first thing that a visitor of the repository reads:

```text
# Job tracker

Keeps track of job applications. The page is React, the API is Node.js with Express.

## Start it

    npm install
    npm run build
    npm start

Then open http://localhost:3000. The list holds demo data only.
```

Git writes a name and an email address into every commit, and everybody can read them. GitHub has a private address for this: open **Settings**, **Emails**, turn on **Keep my email addresses private**, and copy the address that it shows. If you have never used Git on this computer, tell it both once. Without them the next step stops with *Please tell me who you are*:

```bash
git config --global user.name "your-name"
git config --global user.email "the private address from GitHub"
```

GitHub does not take the password of your account from Git. **On a Mac or Linux,** sign Git in once, before the first push:

```bash
gh auth login
```

Press Enter at every question, because the first answer is the right one each time. Then it shows a code, and your browser opens the page where you type it. **On Windows,** skip this command: Git opens the browser by itself at the first push.

Send both files to GitHub. Put your GitHub name in place of `your-name`:

```bash
git add .
git commit -m "Start the job tracker"
git remote add origin https://github.com/your-name/job-tracker.git
git push -u origin main
```

Reload the page of the repository on GitHub. You see both files, and the README below them. If the push stopped instead:

| Git says | What to do |
| --- | --- |
| `Password authentication is not supported`, or it asks for a password | Git is not signed in. Stop it with Ctrl+C. On a Mac or Linux, run `gh auth login`. On Windows, open **Credential Manager** in the Control Panel, then **Windows Credentials**, and remove the entry for `github.com`. Then push again |
| `Repository not found` | The name in the address is not the one on GitHub. Correct it with `git remote set-url origin` and the right address |

## Create the project in Flisk Platform

A repository holds code. A **project** ties the code to everything around it: where it runs, its address and its numbers.

1. Open [platform.flisk.si](https://platform.flisk.si) and sign in with GitHub. The platform learns your GitHub name. It gets no password and no access to your repositories.
2. Add a project, and type `your-name/job-tracker`.
3. The page of the project starts with **Set up your project**. It has four steps: the repository, putting it online, its address and its visits. The first one is done.

Leave **Deploy** for later: there is no app in the repository yet. A step turns green only when the platform has seen it work, so you will come back here to see the other three change.

Ship and Analytics know the same projects. When they offer you a list of your Flisk projects, choose this one.

## What it costs

Nothing, if you stay on a free provider. Flisk adds no fee. Your app will run at a provider where you have your own account. Ship's list, read on 2026-12-24, says that Upstash has a free plan with 5 CPU hours a month. You choose the provider in the lesson about Ship, and you see its terms before you agree.

## Why not one button that does all this?

Because the button is not what a team pays you for. In a job you get an empty account and a goal. Somebody has to decide what is public, where a password lives and what happens when the server stops. In this course you decide it, one service at a time.
