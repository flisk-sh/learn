---
title: Limits worth knowing
minutes: 7
icons: [fleet, flisk-inference, bot, chat]
sources:
  - [Fleet, https://github.com/flisk-sh/fleet#api]
  - [Flisk Inference, https://github.com/flisk-sh/flisk-inference#what-is-here]
  - [Flisk Bot, https://github.com/flisk-sh/bot#the-model-and-the-computers-optional]
  - [Chat, https://github.com/flisk-sh/chat#readme]
  - [Run My Agents, https://github.com/flisk-sh/run-my-agents#settings]
---
Each of these products has a few limits that surprise people. Read them once, and you save an hour later.

## Fleet

- **Files are small.** One call moves at most 256 KB. For a larger file, you can run a command in the pod that downloads it.
- **Prices need no key.** Anyone can read `GET /v1/prices`.
- **Your list of pods needs only the Fleet key.** Calls that start, use or stop a pod also need the key of the provider.
- **`provider_add` connects nothing.** This tool gives your agent a guide for teaching Fleet a new provider. You connect your own keys in the Console.

## Flisk Inference

- A key is shown **once**. Flisk stores only a hash of it.
- Questions about pictures have their own daily limit, apart from text.
- A picture must be inside the request, as a data URL. The service does not open a web address.
- The limit for each minute is counted in each copy of the server. A few requests more can get through, but do not plan with them.

## Flisk Bot

For a task that needs a computer, the bot takes a new one from Fleet and deletes it at the end. What you want to keep must be in the result.

## Chat

- **Quick answer** is the default. **Ask me first** starts with questions. **Take your time** does the whole job without asking first.
- A site that Chat publishes tells search engines not to list it, also when you keep it. Publish it somewhere else if people should find it.

## Run My Agents

- The board shows the Claude Code and Codex sessions on **this computer**.
- A warning is about **recent** edits, by default those of the last ten minutes.
- Lockfiles and generated files never cause a warning, because many commands write them.

## Flisk's own MCP server

`flisk mcp` gives an agent tools to start your stack, read its status and restart a service. An agent without a shell can use it.
