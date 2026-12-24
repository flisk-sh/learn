---
title: A password, checked safely, and tests
minutes: 13
icons: [login, checks]
computer: own
sources:
  - [Crypto timingSafeEqual (Node.js), https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b]
  - [Test runner (Node.js), https://nodejs.org/api/test.html]
  - [Environment files (Node.js), https://nodejs.org/api/environment_variables.html]
  - [Authorization header (MDN), https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Authorization]
---
**Your list will be public, but only you may add to it.** One person needs one password, so this app has no user accounts. Say it like that in an interview: you chose the smallest thing that is safe for this need.

## Check the password

The caller sends it in a header: `authorization: Bearer the-password`. Save this as `server/password.js`:

```js
import { timingSafeEqual } from 'node:crypto';

// Lets a request go on only when it brings the header "authorization: Bearer <password>".
export const needPassword = (password) => (req, res, next) => {
  const sent = Buffer.from(req.get('authorization') ?? '');
  const right = Buffer.from(`Bearer ${password}`);
  if (password && sent.length === right.length && timingSafeEqual(sent, right)) return next();
  res.status(401).json({ error: 'The password is missing or wrong.' });
};
```

- **Why not `===`?** It stops at the first letter that differs, so a wrong password that starts right takes a tiny bit longer. Over many tries that can give letters away. `timingSafeEqual` always takes the same time.
- **Why look at the length first?** `timingSafeEqual` needs two values of the same length and throws an error otherwise. Somebody could learn how long your password is, and that does not help with a long random one.
- **Why `password &&`?** If you forget to set the password, nobody gets in. The other way round, everybody would. This is called *fail closed*.

Now use it. In `server/app.js`, add this line below the other imports:

```js
import { needPassword } from './password.js';
```

In `server/app.js`, let the function take the password from the environment:

```js
export function createApp({ password = process.env.APP_PASSWORD } = {}) {
```

In `server/app.js`, put the check into the route that adds an application:

```js
  // The order matters: first the password, then the body.
  app.post('/api/jobs', needPassword(password), express.json({ limit: '10kb' }), (req, res) => {
```

Express goes through the functions from left to right. A stranger is sent away before the server reads a single byte of what they sent.

## Where the password lives

Never in the code: the repository is public. Make a random one:

```bash
node -e "console.log(require('node:crypto').randomBytes(9).toString('base64url'))"
```

It prints 12 characters that nobody can guess, and you can still type them on a phone. Save them in your password manager, and in a file that Git ignores. Save this as `.env`, with your own password:

```text
APP_PASSWORD=paste-your-password-here
```

Node can read this file by itself. In `package.json`, add a script below `"start"`:

```json
    "dev:server": "node --watch --env-file-if-exists=.env server/index.js",
```

`--watch` starts the server again when you save a file. `start` does not read `.env`: online, the password comes from Ship. Start it, and leave it running:

```bash
npm run dev:server
```

In a second terminal, try to add something without the password:

```bash
curl -i http://localhost:3000/api/jobs -H 'content-type: application/json' -d '{"company":"Tall Pine Books","role":"Node developer"}'
```

It answers `401`. Now with it. Put your own password in place of `your-password`:

```bash
curl -i http://localhost:3000/api/jobs -H 'authorization: Bearer your-password' -H 'content-type: application/json' -d '{"company":"Tall Pine Books","role":"Node developer"}'
```

It answers `201`.

## Tests that say what you promised

Trying it by hand is good once. A test does it every time. Node has a test runner built in, so there is nothing to install. Save this as `test/api.test.js`:

```js
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../server/app.js';

const PASSWORD = 'only-for-this-test';
let server;
let url;

// Port 0 means: any port that is free.
const start = async (options) => {
  const started = createApp(options).listen(0);
  await new Promise((ready) => started.once('listening', ready));
  return started;
};
const addressOf = (started) => `http://127.0.0.1:${started.address().port}/api/jobs`;
const post = (to, body, password) => fetch(to, {
  method: 'POST',
  headers: { 'content-type': 'application/json', ...(password && { authorization: `Bearer ${password}` }) },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

before(async () => {
  server = await start({ password: PASSWORD });
  url = addressOf(server);
});
after(() => server.close());

test('everybody can read the list', async () => {
  const res = await fetch(url);
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(await res.json()));
});

test('without the password nothing is added, and the body is not even read', async () => {
  assert.equal((await post(url, { company: 'A', role: 'B' })).status, 401);
  assert.equal((await post(url, { company: 'A', role: 'B' }, 'wrong')).status, 401);
  assert.equal((await post(url, 'this is not JSON')).status, 401);
});

test('with the password a new application is in the list', async () => {
  const res = await post(url, { company: ' Tall Pine Books ', role: 'Node developer', status: 'offer' }, PASSWORD);
  assert.equal(res.status, 201);
  const added = await res.json();
  assert.equal(added.company, 'Tall Pine Books');
  assert.equal(added.status, 'applied');
  const list = await (await fetch(url)).json();
  assert.deepEqual(list.at(-1), added);
});

test('a bad application gets a sentence for each wrong field', async () => {
  const res = await post(url, { company: '', role: 'x'.repeat(81) }, PASSWORD);
  assert.equal(res.status, 400);
  assert.deepEqual(Object.keys((await res.json()).problems), ['company', 'role']);
  assert.equal((await post(url, 'this is not JSON', PASSWORD)).status, 400);
});

test('an app without a password lets nobody write', async (t) => {
  const closed = await start({ password: '' });
  t.after(() => closed.close()); // also when the test fails: an open server would keep the run from ending
  assert.equal((await post(addressOf(closed), { company: 'A', role: 'B' })).status, 401);
});
```

```bash
npm test
```

You should see `pass 5` and `fail 0`. The tests start their own server. Stop yours in the first terminal with Ctrl+C: two programs cannot use the same port.

A test is worth having when it can fail. Take `needPassword(password), ` out of the route for a moment and run the tests again. Two of them fail and tell you what is open. Put it back.

Then keep your work:

```bash
git add .
git commit -m "Add the API, the password and tests"
git push
```
