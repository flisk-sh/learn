// Pages that answer one question (docs/adr/0026).
import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { build } from '../scripts/build.mjs';
import { mark } from '../scripts/uk.mjs';
import { SITE } from '../src/site.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const { pages, ukrainian, files } = build();
const slugs = readdirSync(new URL('../content/guides', import.meta.url)).map((f) => f.slice(0, -3));
const code = (html) => html.match(/(?<=<pre[^>]*>)[\s\S]*?(?=<\/pre>)/g) || [];

describe.each(slugs)('the guide %s', (slug) => {
  const path = `/guides/${slug}`, en = pages.get(path), uk = ukrainian.pages.get(path);
  test('is there in both languages, made from the same text, with the same code', () => {
    expect(/^of: "(\w+)"$/m.exec(read(`content/uk/guides/${slug}.md`))[1], 'the new mark').toBe(mark(`content/guides/${slug}.md`));
    expect(code(en).length).toBeGreaterThan(0);
    expect(code(uk)).toEqual(code(en));
    expect(uk).toContain('<html lang="uk">');
  });
  test('can be found: in the sitemap, in llms.txt, and from its course', () => {
    const course = /\ncourse: (\S+)/.exec(read(`content/guides/${slug}.md`))[1];
    for (const p of [path, `/uk${path}`]) expect(String(files.get('sitemap.xml'))).toContain(`<loc>${SITE}${p}</loc>`);
    expect(files.get('llms.txt')).toContain(`${SITE}${path})`);
    expect(pages.get(`/courses/${course}`)).toContain(`href="${path}"`);
    expect(ukrainian.pages.get(`/courses/${course}`)).toContain(`href="/uk${path}"`);
    expect(en).toContain(`href="/courses/${course}"`);
  });
  test('the title and the description fit into a search result', () => {
    for (const html of [en, uk]) {
      expect(/<title>(.*) \| Flisk Learn</.exec(html)[1].length).toBeLessThanOrEqual(65);
      expect(/name="description" content="([^"]*)"/.exec(html)[1].length).toBeLessThanOrEqual(170);
    }
  });
});

test('serve-react-from-express: the API is above the files, and the page for every other address is last', () => {
  const server = /```js\n([\s\S]*?)```/.exec(read('content/guides/serve-react-from-express.md'))[1];
  const order = ["app.get('/api/hello'", "app.use('/api'", 'express.static(PAGE)', "app.get('/{*path}'"].map((s) => server.indexOf(s));
  expect(order).not.toContain(-1);
  expect(order).toEqual(order.toSorted((a, b) => a - b));
});
