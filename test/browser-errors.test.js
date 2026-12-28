// An error of a page in the browser reaches Flisk Traces (flisk-sh/gel ADR 0098): every page loads the reporter and the Worker takes its report.
import { expect, test } from 'bun:test';
import { build } from '../scripts/build.mjs';
import worker from '../src/index.js';

test('a page loads the reporter first, and a report becomes one row', async () => {
  const { pages } = build();
  const html = pages.get('/');
  expect(html.indexOf('/api/trace.js')).toBeGreaterThan(-1);
  expect(html.indexOf('/api/trace.js')).toBeLessThan(html.indexOf('/app.js'));
  const rows = [], work = [];
  const env = { TRACES: { report: async (r) => (rows.push(r), { ok: true }) } };
  const body = JSON.stringify({ name: 'TypeError', message: 'x is not a function', file: 'https://learn.flisk.si/app.js', line: 1, col: 2, page: '/labs/01-installed' });
  const res = await worker.fetch(new Request('https://learn.flisk.si/api/trace', { method: 'POST', headers: { origin: 'https://learn.flisk.si', 'content-length': String(body.length) }, body }), env, { waitUntil: (p) => work.push(p) });
  await Promise.all(work);
  expect(res.status).toBe(204);
  expect(rows).toEqual([{ route: '/labs', kind: 'unexpected', why: 'browser: TypeError: x is not a function', detail: 'app.js:1:2' }]);
});
