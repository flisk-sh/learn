---
title: E2B, step by step
minutes: 9
files: [.env, index.mjs]
icons: [fleet]
sources:
  - [Running your first Sandbox, https://e2b.dev/docs/quickstart]
  - [API key, https://e2b.dev/docs/api-key]
  - [Sandbox lifecycle, https://e2b.dev/docs/sandbox]
  - [Running commands, https://e2b.dev/docs/commands]
  - [Billing and limits, https://docs.e2b.dev/billing.md]
  - [Fleet, https://github.com/flisk-sh/fleet#limits-to-know]
---
[E2B](https://e2b.dev) is a service that starts a small Linux machine for you in about a second, from your code. It is the first provider that Fleet ran on a real account, and a good place to start. This lesson follows E2B's own quickstart. If E2B changes its steps, **its page is right and this one is old**: open it from Sources.

You do this part on your own account, in your own browser. Nobody at Flisk sees your key and no lab here asks for it.

## 1. Make an account

Sign up on e2b.dev. E2B's billing page says a new account gets **$100 in credits, once**, and that the Hobby plan costs $0 a month. It also lists what the Hobby plan allows: up to 8 vCPUs, one sandbox running for at most **1 hour** without being paused, and **10 sandboxes** at the same time. Read that page for the numbers on the day you sign up.

## 2. Find your API key

Open the API keys page in the E2B console and copy the key. It starts with `e2b_`.

Treat it like a password. Put it in a file called `.env`, and add `.env` to `.gitignore` so that it is never committed:

```bash
echo 'E2B_API_KEY=paste-your-key-here' > .env
echo '.env' >> .gitignore
```

Open `.env` in an editor and paste the key in place of the words. Do not paste it into a chat, an issue or a command that you save in your history.

## 3. Install the SDK

You need Node.js 22.12 or newer.

```bash
npm init -y
npm pkg set type=module
npm i @e2b/code-interpreter dotenv
```

## 4. Write the first program

Save this as `index.mjs`. It follows E2B's quickstart:

```js
import 'dotenv/config';
import { Sandbox } from '@e2b/code-interpreter';

const sbx = await Sandbox.create();
const execution = await sbx.runCode('print("Hello from E2B Sandbox!")');
console.log(execution.logs);

const files = await sbx.files.list('/');
console.log(files);

await sbx.kill();
```

`Sandbox.create()` starts the machine. `runCode` runs Python in it. `files.list` reads its disk. `kill` ends it. Without `kill`, E2B's docs say the sandbox keeps running until its timeout, which is 5 minutes by default.

## 5. Run it

```bash
node index.mjs
```

You should see the text `Hello from E2B Sandbox!` in the logs, and a list of folders such as `bin` and `home`. If you see an error about the key, the `.env` file is in another folder.

## 6. Run a shell command

`runCode` runs Python. To run a shell command, use `commands.run`:

```js
const result = await sbx.commands.run('uname -a');
console.log(result.stdout);
```

By default the command runs in a Bash login shell. Put this before `kill`.

## 7. Know the clock

A sandbox has a timeout. You can set it when you create it, in milliseconds in JavaScript:

```js
const sbx = await Sandbox.create({ timeoutMs: 60_000 });
```

When the time is up, the sandbox can pause, with its files and memory kept. You can resume it later. A paused sandbox is kept until you kill it, so **kill what you do not need**.

## E2B through Fleet

Fleet can start an E2B sandbox for you with the same Fleet calls as for every other provider. You send your E2B key in the header `X-E2B-Key`, or connect it once in the Fleet console, where it is stored encrypted.

Fleet's README lists three things to know about E2B:

- Memory comes from the E2B **template**, not from the size you ask for.
- A pod stops by itself after about an hour if you forget it.
- The pod id Fleet gives you for E2B **contains that pod's access token**. Do not paste it into an issue or a chat. [Keep keys out of a pod's history](/courses/agents/keys-and-pod-ids) says why.

The lab at the end of this course writes the Fleet script, and has a step where you try it on E2B yourself.
