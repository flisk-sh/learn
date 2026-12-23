// The roadmap (docs/adr/0015): one Markdown file, shown at /roadmap. The scores decide the phase and the order.
import { readFileSync } from 'node:fs';
import { expect, test } from 'bun:test';
import { build } from '../scripts/build.mjs';

const source = readFileSync(new URL('../docs/roadmap.md', import.meta.url), 'utf8');
const rows = source.split('\n').filter((l) => /^\| (Now|Next|Later) \|/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

test('every line is scored right, in the right phase, best first, and says when it is done', () => {
  expect(rows.length).toBeGreaterThan(5);
  for (const [phase, what, i, c, e, ice, evidence, done] of rows) {
    expect(Number(ice), what).toBe(i * c * e);
    expect(phase, what).toBe(ice >= 300 ? 'Now' : ice >= 200 ? 'Next' : 'Later');
    if (Number(c) >= 7) expect(evidence, what).not.toBe('');
    expect(done, what).not.toBe('');
  }
  const scores = rows.map((r) => Number(r[5]));
  expect(scores).toEqual([...scores].sort((a, b) => b - a));
});

test('the page shows every line, and its links leave the site for the repository', () => {
  const html = build().pages.get('/roadmap');
  expect(html.match(/<tr>/g).length).toBeGreaterThan(rows.length);
  expect(html).toContain('https://github.com/flisk-sh/learn/blob/main/docs/adr/0015-one-scored-roadmap.md'.replace('0015-one-scored-roadmap', '0014-badges-people-can-share'));
  expect(html).not.toMatch(/href="(adr|audit)/);
});
