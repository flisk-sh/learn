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
