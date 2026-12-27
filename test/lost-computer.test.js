// A computer of Fleet that does not answer reaches Flisk Traces with what was asked and the status, and with nothing a person wrote.
import { expect, test } from 'bun:test';
import worker from '../src/index.js';
import { fliskSession } from '../src/flisk-session.js';

const KID = '202612210923';
const key = Buffer.from(await crypto.subtle.exportKey('pkcs8', (await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify'])).privateKey)).toString('base64url');

test('a failed command on the computer names the call and the status, not the words of Fleet', async () => {
  const rows = [], work = [];
  const env = { PUBLIC_ORIGIN: 'https://learn.flisk.si', SESSION_SECRET: 'test-secret', [`FS1_KEY_${KID}`]: key, FLEET_URL: 'https://fleet.test', TRACES: { report: async (r) => (rows.push(r), { ok: true }) } };
  const cookie = (await fliskSession({ slug: 'learn', days: 7 }).cookie(env, { login: 'ada', id: 7 }, Date.now())).split(';')[0];
  const real = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ error: 'ada secret words' }, { status: 500 });
  try {
    const res = await worker.fetch(new Request('https://learn.flisk.si/api/run', { method: 'POST', headers: { origin: env.PUBLIC_ORIGIN, 'content-type': 'application/json', cookie }, body: JSON.stringify({ computer: 'pod-1', lab: '02-scaffold', command: 'ls' }) }), env, { waitUntil: (p) => work.push(p) });
    await Promise.all(work);
    expect(res.status).toBe(502);
  } finally {
    globalThis.fetch = real;
  }
  expect(rows.map((r) => r.why)).toEqual(['Error: Fleet did not answer /api/run (500)']);
  expect(JSON.stringify(rows)).not.toContain('secret');
});
