# 0021. A course where the learner sets everything up

Status: Accepted (2026-12-24, by the owner). Replaces points 2 and 4 of [0013](0013-short-cloud-courses.md) for courses about Flisk services (no accounts, no deploys), and point 6 and the number of products in point 1 of [0018](0018-the-platform-course-is-one-client-project.md). The rest of both stays.

## In short

The course **Node and React: build, ship and measure an app** works like AWS: an empty account and a goal. The learner creates the project, chooses the provider, sets the secrets, adds analytics, and sees each one work. No step exists only to open one of our checkers.

## Context

- The owner has nothing to offer to a developer who asks him for work. A course with a real app, an address and a certificate is something.
- 0013 kept out every step that creates an account or deploys. 0018 made Ship optional. So nobody finished a course with a running app, and the services stayed names on a page.
- In the owner's words, a link to a README checker is stupid. Steps such as "open this product in your browser" taught nothing.

## Decision

1. **The learner owns it all:** the GitHub repository, the account at the provider, the Flisk project, the secrets, the site in Analytics. Flisk creates nothing for them and holds no password.
2. **A service is in the course only when the learner configures it and then sees it working.** Platform, Ship and Analytics are in. Nothing else is needed.
3. **No checker as a step.** A checker may help with work that the step asks for. A step whose only point is to open one is taken out. In the salon project that was the CLI, Email Domain Score, README Diagram and Voto; 20 products stay. A step that is only a visit now shows a link to press, not an `echo` command to copy. The course for business owners is about reading the checks, so it keeps them.
4. **Nothing is pasted without a reason.** Under each piece of code the lesson says why it is so, and what goes wrong without it. The code in the lessons is the code of the solutions, and a test compares them.
5. **The labs run in the learner's own repository.** `project: job-tracker` in a lab says so, and the lab is `runs_on: own`. The learner has to see the page in a browser and push with their own sign-in, and a Fleet computer can do neither. All six labs share one folder, so nothing is copied.
6. **What is checked by a command:** the code, the build, a start from a clean clone, and the live app over its public address, which is read from `project.env`. Without a live app, the test of the solutions starts the same app on the test machine. A command that finds the work unfinished ends with exit 3.
7. **What stays by hand,** because it needs the learner's sign-in or their eyes: the deploy, the provider and the secrets in Ship; the site and the numbers in Analytics; the project in Platform; the pull request; looking at the page. The certificate then checks the live app (ADR 0022).
8. **The list is kept in memory, and the lesson says why.** Ship gives a new, empty machine to every deploy, push and wake (flisk-sh/ship ADR 0009, 0014, 0015). A file or a database on it is gone just the same, and only looks safe. The public app holds demo data only, and writing needs a password.
9. **Express, not `node:http`,** because it is what a learner will meet at work. Versions are exact, and were a week old or more when they were chosen.

## What it costs

- **The learner: nothing on a free provider.** Ship's list, read on 2026-12-24 (`src/fleet-providers.generated.js` in flisk-sh/ship), says that Upstash has a free plan with 5 CPU hours a month. Ship starts pods only on providers with a free offer. The lesson says to read the provider's terms, because the list does not say if Upstash asks for a card.
- **Flisk: requests from the shared 100,000 a day.** Analytics limits each person (flisk-sh/analytics ADR 0006).

## Considered options

- **A course that uses no account.** That was the rule until now. Rejected by the owner: it cannot end with a running app.
- **A template repository with one button.** Quicker, but the learner could not explain it in an interview.
- **Labs on the Fleet computer.** Rejected for this course: see point 5.
- **A database outside.** One more account before the first success. The lesson says when to add it and which file changes.
- **TypeScript.** A second thing to learn at once. Somebody who knows it can use it: Vite reads it, and the API of the app stays the same.

## Consequences

Good: a learner ends with an app that they can explain, at an address they can send. CI builds and starts it each month, so an old package is noticed.

Bad: the course breaks when a screen of Ship, Platform or Analytics changes its words, and no test sees it. Upstash is the only provider on which Ship's steps have run. An app that sleeps makes a bad first impression, so the last lesson says to wake it before an interview. Package versions get old: whoever changes one runs labs 90 to 95 and updates the lesson.
