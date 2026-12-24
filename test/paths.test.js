// Career paths (docs/adr/0017): each has a page, its courses in order, and the home page starts from zero.
import { expect, test } from 'bun:test';
import { build, catalog } from '../scripts/build.mjs';

const { pages } = build();

test('every path has a page that links its courses in order', () => {
  for (const p of catalog().paths) {
    const html = pages.get(`/paths/${p.id}`);
    expect(pages.get('/')).toContain(`href="/paths/${p.id}"`);
    const at = p.courses.map((c) => html.indexOf(`href="/courses/${c.id}" data-progress`));
    expect(at.every((n, i) => n > (at[i - 1] ?? 0)), p.id).toBe(true);
  }
});

test('the first action on the home page is the course from zero', () => {
  expect(pages.get('/')).toContain('data-next-cta data-continue href="/courses/first-code"');
});
