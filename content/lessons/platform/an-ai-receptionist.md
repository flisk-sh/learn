---
title: A receptionist that never sleeps
minutes: 11
icons: [flisk-inference, chat]
sources:
  - [Flisk Inference, https://inference.flisk.si/llms.txt]
  - [Flisk Chat, https://chat.flisk.si]
  - [Messages API, https://platform.claude.com/docs/en/api/messages]
---
**People ask Lena the same three questions all day:** how much, when, and where. An AI model can answer them, if you tell it what is true.

## Talk to a model from your own program

[Flisk Inference](https://inference.flisk.si) has a guest address that needs no key. You send two things: what the model should know, and the question.

```js
const res = await fetch('https://inference.flisk.si/v1/guest/messages', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    model: 'flisk-wolf-chat',
    max_tokens: 120,
    system: 'You answer for Salon Lena. A haircut is 25 euro.',
    messages: [{ role: 'user', content: 'How much is a haircut?' }],
  }),
});
const { content } = await res.json();
console.log(content[0].text);
```

`system` is your part. The visitor never sees it. Put the prices, the opening times and the rules there.

## Three things that separate a demo from a product

1. **It says when it does not know.** A model likes to answer everything. Tell it what to say instead: *Please call us.*
2. **It survives a bad day.** The model may be slow, or the free allowance may be used up. Catch that, and show the phone number. A customer must never see an error.
3. **It has a limit.** Somebody will paste a whole book. Refuse a long question before you send it, because every word costs time or money.

## Put it on the website

A page cannot ask the model by itself: the browser only lets a page read answers from places that allow it, and this address does not. So your own server asks, and the page asks your server. This is how most websites with AI work, and it keeps your instructions away from the visitor.

First, let other files use your function. Write `export async function answer(question)` in `receptionist.mjs`, and at the end print an answer only when somebody typed a question:

```js
if (process.argv[2]) console.log(await answer(process.argv[2]));
```

Then the server, `server.mjs`:

```js
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { answer } from './receptionist.mjs';

// Only these files are sent. Everything else in the folder stays private.
const files = { '/': ['index.html', 'text/html'], '/booking.mjs': ['booking.mjs', 'text/javascript'] };

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/ask') {
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    return res.end(await answer(url.searchParams.get('q') || ''));
  }
  const file = files[url.pathname];
  if (!file) { res.statusCode = 404; return res.end('Not found'); }
  res.setHeader('content-type', `${file[1]}; charset=utf-8`);
  res.end(await readFile(file[0]));
}).listen(process.env.PORT || 3000);
```

And the form, in `index.html`:

```html
<form id="ask">
  <label for="q">Ask a question</label>
  <input id="q" maxlength="300" required>
  <button>Ask</button>
</form>
<p id="answer" role="status"></p>
<script type="module">
document.querySelector('#ask').addEventListener('submit', async (event) => {
  event.preventDefault();
  const box = document.querySelector('#answer');
  box.textContent = 'One moment...';
  try {
    const res = await fetch('/ask?q=' + encodeURIComponent(document.querySelector('#q').value));
    box.textContent = res.ok ? await res.text() : 'Please call us.';
  } catch { box.textContent = 'Please call us.'; }
});
</script>
```

`textContent` shows the answer as plain text. Never put text from a model into `innerHTML`: it could contain a script.

## Let an AI build next to you

Ask [Flisk Chat](https://chat.flisk.si) for a page for the same salon, and put it next to yours. What did it do better? What did it invent? Take the good ideas, and keep the true prices.
