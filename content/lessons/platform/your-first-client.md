---
title: Your first client
minutes: 9
files: [tool.mjs, index.html]
icons: [platform, build-me-an-app]
sources:
  - [Build Me an App, https://build.flisk.si]
  - [Flisk Platform, https://platform.flisk.si]
  - [Using the Fetch API (MDN), https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch]
---
**Lena has a hair salon in the old town of Ljubljana.** She takes bookings on paper, and people call while she is cutting hair. She asks you for a website. This is your first job as a developer, and it has five days.

| Day | You deliver |
| --- | --- |
| 1 | A website with prices, free times and two languages |
| 2 | The same website, good enough to show to strangers |
| 3 | A receptionist that answers questions with AI |
| 4 | The website online, at a public address |
| 5 | First customers, and a way to see that it still works |

You write the files yourself. Every day continues with the files of the day before. In the end you have something to show: a live website, a repository and a page for your portfolio.

## How developers use services

You will not write everything. You write what is special about Lena's salon, and you let services do the rest: translate, find an address, check a page. A program talks to a service by sending it a **request** and reading the **answer**.

Many Flisk products speak the same language, called **MCP**. So one small file is enough to use them all. Save it as `tool.mjs`:

```js
// Asks a Flisk product to use one of its tools: node tool.mjs <host> <tool> '<input as JSON>'
// A value such as "@index.html" is replaced by the text of that file.
import { readFileSync } from 'node:fs';

const [host, name, input = '{}'] = process.argv.slice(2);
const args = JSON.parse(input, (key, value) => (typeof value === 'string' && value.startsWith('@') ? readFileSync(value.slice(1), 'utf8') : value));
const res = await fetch(`https://${host}/mcp`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  signal: AbortSignal.timeout(50_000),
});
const text = await res.text();
const { result } = JSON.parse(text.slice(text.indexOf('{')));
// The answer comes from outside: print it line by line, so it cannot forge a line.
for (const line of String(result?.content?.[0]?.text ?? text).split('\n')) console.log(line.replace(/[\r\n]+/g, ''));
if (!result || result.isError) process.exitCode = 1;
```

Read it once, from top to bottom:

- `process.argv` holds what you typed after the file name: the product, the tool and the input.
- `fetch` sends the request. `await` waits for the answer.
- The last line tells the terminal if it went well. Other programs, and this lab, read that.

You do not have to understand every word today. You will use this file all week.

## Your first question

```bash
node tool.mjs build.flisk.si plan_app '{"what":"a booking website for a small hair salon"}'
```

[Build Me an App](https://build.flisk.si) answers with the parts that such an app has. A big version has a website, a server and a database. Lena needs the small version first. Knowing what to leave out is part of the job.

## A page that looks like a salon

A page without a style is black text on white, and nobody books there. A few lines between `<style>` and `</style>` in the head change that:

```html
<style>
  body { margin: 0 auto; max-width: 40rem; padding: 2rem 1.25rem; background: #fbf6f1; color: #2b1d16; font-family: Georgia, serif; line-height: 1.6; }
  h1 { font-size: 3rem; line-height: 1.1; }
  #slots { display: flex; flex-wrap: wrap; gap: .5rem; padding: 0; list-style: none; }
  #slots li { padding: .5rem 1rem; border: 1px solid #c9a48c; border-radius: 2rem; }
</style>
```

Change the colors and the letters until it feels like Lena's place. `max-width` keeps the lines short enough to read.

A page with a module does not work when you open it as a file. On your own computer, start a small web server in the folder with `npx serve`, and open the address that it prints.
