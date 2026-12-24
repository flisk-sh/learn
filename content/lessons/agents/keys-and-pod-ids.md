---
title: Keep keys out of a pod's history
minutes: 6
icons: [fleet]
sources:
  - [What Fleet stores, https://github.com/flisk-sh/fleet#what-fleet-stores]
  - [Fleet and MCP, https://github.com/flisk-sh/fleet#mcp]
---
Fleet writes down what happens in each pod, so that you can look at it later. You need to know what is in there.

## What the history holds

For each call: the time, how long it took, the exit code, and the **start of the command** or the path of the file. It does not hold what the command printed. If you need the output later, save it yourself.

The command is stored as you sent it. A key inside it is stored too. Send keys in `env`, which is not stored:

```bash
curl -X POST https://fleet.flisk.si/v1/pods/$POD/run \
  -H "Authorization: Bearer $FLEET_KEY" \
  -d '{"command":"node report.js","env":{"API_KEY":"..."}}'
```

## A pod id can be a key

The id of an E2B pod holds the access token of that pod. So do not put a pod id into an issue or a chat.

Fleet does not store that part. Its list of pods and the Console show a shorter id, and you cannot run commands with that one. Keep the id from the answer that started the pod.

## Two ways to give Fleet a provider key

- **In a header.** Fleet uses it for this call and does not store it. The next call needs it again.
- **Connected in the Console.** Fleet stores it encrypted, because it has to use it again. Disconnect deletes it.

## A key for an agent that should only look

A Fleet key made as **Read-only** can list pods, read files in them and read their history. It cannot run commands, not even harmless ones such as `ls`, and it cannot start or stop a pod.
