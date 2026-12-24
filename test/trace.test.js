// Errors of Learn go to Flisk Traces (flisk-sh/connectors ADR 0149), without what a learner typed.
import { expect, test } from 'bun:test';
import worker from '../src/index.js';

const visit = async (path, broken) => {
  const rows = [], work = [];
  const env = { PUBLIC_ORIGIN: 'https://learn.flisk.si', TRACES: { report: async (r) => { rows.push(r); return { ok: true }; } } };
  if (broken) Object.defineProperty(env, 'SESSION_SECRET', { enumerable: true, get() { throw broken; } });
  const res = await worker.fetch(new Request(`https://learn.flisk.si${path}`), env, { waitUntil: (p) => work.push(p) });
  await Promise.all(work);
  return { res, rows };
};

test('a broken part of Learn is one row with the real error, and the visitor still gets the same answer', async () => {
  const { error } = console;
  console.error = () => {};
  try {
    const { res, rows } = await visit('/api/exam/count?name=jane', new TypeError('no exam for "Jane"'));
    expect(res.status).toBe(500);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ route: '/api/exam/count', kind: 'error', why: 'TypeError: no exam for [text]', status: 500 });
    expect(JSON.stringify(rows)).not.toMatch(/jane/i);
  } finally { console.error = error; }
});

test('a page that does not exist is not an error of ours', async () => {
  const { res, rows } = await visit('/api/nothing');
  expect(res.status).toBe(404);
  expect(rows).toEqual([]);
});
