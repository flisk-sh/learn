// A 503 from the exam's storage says in Flisk Traces which call failed, not only "a request failed with 503".
import { expect, test } from 'bun:test';
import { exam } from '../src/exam.js';
import worker from '../src/index.js';

const OVER = 'Exceeded allowed volume of requests in Durable Objects free tier.';
const storage = { idFromName: (n) => n, get: () => ({ fetch: async () => { throw new Error(OVER); } }) };

const visit = async (path) => {
  const rows = [], work = [];
  const env = { PUBLIC_ORIGIN: 'https://learn.flisk.si', EXAM: storage, EXAM_QUESTIONS: { get: async () => null }, TRACES: { report: async (r) => { rows.push(r); return { ok: true }; } } };
  const res = await worker.fetch(new Request(`https://learn.flisk.si${path}`), env, { waitUntil: (p) => work.push(p) });
  await Promise.all(work);
  return { res, rows };
};

test.each([
  ['/api/badges/public.json', '/api/badges/public.json', 'badges list'],
  ['/api/badge/AAAAAAAAAAAA', '/api', 'badge status'],
  ['/api/exam/count', '/api/exam/count', 'exam count'],
])('%s names the call and the cause', async (path, route, call) => {
  const { error } = console;
  console.error = () => {};
  try {
    const { res, rows } = await visit(path);
    expect(res.status).toBe(503);
    expect(await res.text()).not.toContain('Durable');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ route, status: 503, });
    expect(rows[0].why).toStartWith(`Error: ${call} failed: storage call `);
    expect(rows[0].why).toEndWith(OVER);
  } finally { console.error = error; }
});

test('of the several calls of one action, the one that failed is named', async () => {
  const prepared = { code: 'AAAAAAAAAAAA', row: {}, mark: false };
  const second = { idFromName: (n) => n, get: (name) => ({ fetch: async () => { if (name === 'public') throw new Error(OVER); return Response.json(prepared); } }) };
  const { error } = console;
  console.error = () => {};
  try {
    const [status, , cause] = await exam('publish', { EXAM: second }, { id: 1, login: 'ada' }, { started: 1 });
    expect([status, cause.message]).toEqual([503, `badge publish failed: storage call put: ${OVER}`]);
  } finally { console.error = error; }
});
