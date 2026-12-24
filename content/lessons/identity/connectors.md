---
title: Let an app act for you
minutes: 6
icons: [chat, flisk-cli]
sources:
  - [Connectors, https://github.com/flisk-sh/connectors#readme]
  - [Outside agents, https://github.com/flisk-sh/connectors/blob/main/docs/adr/0128-outside-agents-sign-in.md]
  - [Writes need approval, https://github.com/flisk-sh/connectors/blob/main/docs/adr/0005-write-and-spend-need-approval.md]
---
Login says **who you are**. Connectors lets a Flisk app **do something for you** in another service, such as reading a pull request.

The app never sees your key for that service. It asks the connectors gateway, and the gateway makes the call.

## Reading and writing are different

- A **read** runs at once.
- A **write** waits. The gateway makes a pending action, and you say yes or no. It expires after 10 minutes.

The model that asked for the action **cannot approve it**. This matters because a model reads text from web pages and messages, and that text can try to trick it. A person has to agree before anything changes.

So a program that runs with nobody watching can read, but not write. That is on purpose.

- A **spend** waits too. An action that changes nothing but costs money needs your yes.

One yes is for one action with exactly that content. A second comment needs a second yes. If the content changes while it waits, the gateway refuses it.

## Never with Flisk's own account

Flisk has its own accounts at some services. What you ask for never uses them. When you have not connected a service, the action does not happen until you do.

## Agents that use your connections

Your [Flisk Account](https://account.flisk.si) page lists the agents that you let in, each with its own **Disconnect** button. Signing out of a site does not stop them: it ends only your own visit.

**Disconnect** works at once: the agent's next use of a tool is refused. **Disconnect all** ends your connections and your agents together.

The page also shows a record of the calls: which action, and when. It leaves out what the agent sent and what it got back.

## What works today

Connectors is at an early stage. Reading GitHub, web search, maps and weather are live. Others, such as Linear, Notion and Slack, are built but not switched on. The table in the [connectors README](https://github.com/flisk-sh/connectors#readme) has the current state.
