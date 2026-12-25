import { expect, test } from 'bun:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { labsData } from '../scripts/labs-data.mjs';
import { isSelfStep } from '../src/lab-steps.js';
import { isDown, report } from '../scripts/test-labs.mjs';

const at = (path) => new URL(`../${path}`, import.meta.url);
const { labs } = labsData();

test('every solution belongs to a lab and has the files that the lab asks for', () => {
  // Written by the lab's own commands, not by the learner.
  const made = new Set(['audit.jsonl', 'results.csv', 'transcript.jsonl', 'prompts/candidate.md', 'improver.log']);
  // A lab starts with the files of the labs that it continues, and those of the ones before them.
  const history = (id) => (labs[id].continues ?? []).flatMap((from) => [...history(from), from]);
  for (const id of readdirSync(at('solutions'))) {
    expect(Object.keys(labs)).toContain(id);
    for (const file of labs[id].steps.flatMap((s) => s.files)) if (!made.has(file)) expect([id, file, [id, ...history(id)].some((lab) => existsSync(at(`solutions/${lab}/${file}`)))]).toEqual([id, file, true]);
  }
});

test('only a product that says it is down is forgiven, never a wrong command', () => {
  const step = { product: 'Translate' };
  for (const output of ['curl: (22) The requested URL returned error: 502', 'curl: (22) The requested URL returned error: 429', 'curl: (28) Operation timed out', 'TypeError: fetch failed']) expect(isDown(step, output)).toBe(true);
  for (const output of ['', 'curl: (22) The requested URL returned error: 404', 'bash: node: command not found', 'grep: sl.json: No such file or directory']) expect(isDown(step, output)).toBe(false);
  expect(isDown({}, 'curl: (22) The requested URL returned error: 502')).toBe(false); // the learner's own step
});

test('the monthly run names the product, the lab and the step, and only when the product failed', async () => {
  const sent = [];
  const fetchImpl = async (url, init) => { sent.push([url, JSON.parse(init.body)]); return Response.json({ ok: true, kept: true }); };
  const env = { REPORT_FAILURES: 'yes' };
  const step = { id: 'translate', product: 'Translate' };
  expect(await report('72-salon-build', step, 22, { env, fetchImpl })).toBe(true);
  expect(sent).toEqual([['https://learn.flisk.si/api/report', { lab: '72-salon-build', step: 'translate', answer: 'run' }]]);
  expect(await report('72-salon-build', step, 3, { env, fetchImpl })).toBe(false); // a file that is not ready
  expect(await report('72-salon-build', { id: 'page' }, 1, { env, fetchImpl })).toBe(false); // no product
  expect(await report('72-salon-build', step, 22, { env: {}, fetchImpl })).toBe(false); // a pull request or a laptop
  expect(sent).toHaveLength(1);
  expect(await report('72-salon-build', step, 22, { env, fetchImpl: async () => { throw new Error('down'); } })).toBe(false);
});

test('a lab whose files read a model key on the computer says so, or the page has no "Edit .env" for it', () => {
  const missing = [];
  for (const lab of Object.values(labs)) {
    const files = lab.steps.filter((s) => !isSelfStep(s)).flatMap((s) => s.files).filter((f) => !f.endsWith('/'));
    const reads = files.some((f) => { const path = at(`solutions/${lab.id}/${f}`); return existsSync(path) && readFileSync(path, 'utf8').includes('environ["OPENROUTER_API_KEY"]'); });
    if (reads && !lab.env?.includes('OPENROUTER_API_KEY')) missing.push(lab.id);
  }
  expect(missing).toEqual([]);
});
