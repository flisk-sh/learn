---
title: Set up a project that does not need you all day
minutes: 8
icons: [skills]
sources:
  - [Create a project, https://code.claude.com/docs/en/claude-projects#create-a-project]
  - [Write project instructions, https://code.claude.com/docs/en/claude-projects#write-project-instructions]
  - [Cloud environments, https://code.claude.com/docs/en/cloud-environments]
---
Threads that guess or stop usually have the same cause: something was missing in the setup. Ten minutes here save many questions later.

## Before you start

- A paid Claude plan where **Projects** is in the sidebar of [claude.ai/code](https://claude.ai/code).
- For code: a repository on github.com that you can push to, with the Claude GitHub App installed on it.

## Create it

1. Open **Projects** and select **New project**.
2. Give it a **name** and one line for the **goal**. A good goal can be checked: "95% of API answers come in under 200 ms", not "Improve the API".
3. Add the one or two repositories that nearly every task touches. A thread can add another one when a task needs it.

## Write the instructions

Every new thread gets the project instructions. Open **Project settings**, then **General**. Answer five questions:

1. What is this project for?
2. Where does the work happen?
3. How does a thread check its own work?
4. What does it do when something is missing?
5. What needs your yes first?

A template to change:

```text
This project keeps our booking site fast and free of errors.
The code is in the repository booking-web.

- Branch from main. One pull request for each goal.
- Before you say "done", run the tests, open the changed page,
  and write what you ran and what you saw.
- If you cannot reach something, say exactly what is missing.
  Do not invent a replacement. Go on with work that does not need it.
- Decide yourself what is easy to undo, and tell me what you chose.
- Ask me before anything that costs money, deletes data, changes
  access or goes live for users.
```

The last two rules matter most: what a thread may decide, and what it must ask. Without them a thread asks too much, or too little.

## Tools and access

A cloud thread does **not** have what is only on your computer. It gets:

- **Tools and network** from the project's cloud environment.
- **Connected services** from the connectors on your claude.ai account.

Never write a password or a key into the instructions. Secrets belong in the environment's settings.

A change to the instructions reaches **new** threads. A thread that is already running keeps the old ones, so tell it yourself.

## Try it

Create a project for the goal from the last lesson, or write its instructions in a text file if you have no access yet. Read them as somebody who knows nothing about your work. What would they have to ask?

<details><summary>What is missing most often</summary>

How to check the work (question 3) and what to do when something is missing (question 4). "Test it well" is not an answer to question 3. "Run `npm test`, then open the booking page and book a table" is.

</details>
