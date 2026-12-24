---
title: Build, and ask a model
minutes: 6
icons: [flisk-cli, flisk-inference, chat]
sources:
  - [Build Me an App, https://build.flisk.si]
  - [Flisk Inference, https://inference.flisk.si/llms.txt]
  - [Flisk CLI, https://flisk.sh]
  - [Flisk Chat, https://chat.flisk.si]
---
**Four products help you make something.** Three of them you can try without an account.

- **[Build Me an App](https://build.flisk.si)** turns a sentence into a plan: which parts your app needs, and the commands to run it.
- **[Flisk CLI](https://flisk.sh)** runs that app on your own computer with one command. The course [Run your app with Flisk](/courses/run) teaches it.
- **[Flisk Inference](https://inference.flisk.si)** gives your app an AI model. There is a small guest address with no key and a daily limit. For more, sign in there and make a key.
- **[Flisk Chat](https://chat.flisk.si)** does it by talking: ask for a website and it makes one.

## One way to talk to many of them

Several Flisk products speak **MCP**, the way an AI assistant uses a tool. The same question, *what can you do?*, works on each:

```bash
curl -s -X POST https://build.flisk.si/mcp \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Change the host, and you ask another product.

## When the limit is used up

The guest model is free for everybody together, so it can run out for the day. Then you get an error that says so. That is a limit, not a bug. A limit that gives you a confusing message **is** a bug: press **It failed**.
