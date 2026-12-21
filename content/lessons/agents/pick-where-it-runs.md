---
title: Pick where the work runs
minutes: 6
icons: [chat, run-my-agents, fleet]
sources:
  - [Chat, https://github.com/flisk-sh/chat#readme]
  - [Run My Agents, https://github.com/flisk-sh/run-my-agents#readme]
  - [Fleet, https://github.com/flisk-sh/fleet#readme]
---
An agent needs a place to work. Flisk gives you three, and the right one depends on what the task needs.

| Where | Use it when | Know this first |
| --- | --- | --- |
| A browser tab, through [Chat](https://chat.flisk.si) | You want a simple website or a file task, right now | No key and no cost, but no internet, Python or Node inside |
| Your own computer | Agents edit a repository you already have | Two sessions can overwrite each other's work |
| A cloud computer, through [Fleet](https://fleet.flisk.si) | The task installs things, runs long, or should stay away from your files | You pay the provider, on your own account |

## Many agents on one repository

[Run My Agents](https://github.com/flisk-sh/run-my-agents) watches the Claude Code sessions on your computer. When one is about to edit a file that another edited in the last 10 minutes, it stops the edit once and says who was there.

It is a **warning, not a lock**. If the agent makes the same edit again, it goes through. It also sees one computer only, and it does not see files changed through shell commands such as `sed`.

## Try it

In Claude Code, install the plugin and open two sessions on the same repository:

```text
/plugin marketplace add flisk-sh/run-my-agents
/plugin install run-my-agents@run-my-agents
```

Ask both to change the same file. The second one gets the note.
