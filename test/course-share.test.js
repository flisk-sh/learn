// A shared link of a course with a certificate shows that course, and the steps of a learner are counted (as totals, by Flisk Analytics).
import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { build } from '../scripts/build.mjs';
import { CERTIFICATES } from '../src/certificate-kinds.js';

const { pages, ukrainian, files } = build();
const image = (html) => /<meta property="og:image" content="https:\/\/learn\.flisk\.si\/([^"]+)">/.exec(html)[1];
const alt = (html) => /<meta property="og:image:alt" content="([^"]+)">/.exec(html)[1];

describe('the picture of a shared course', () => {
  for (const id of Object.keys(CERTIFICATES).filter((k) => CERTIFICATES[k].picture)) test(id, () => {
    const path = `/courses/${id}`, en = pages.get(path), uk = ukrainian.pages.get(path);
    expect(image(en)).toBe(`og/${id}.png`);
    expect(image(uk)).toBe(`og/${id}-uk.png`);
    expect(alt(en)).toBe(CERTIFICATES[id].picture);
    expect(alt(uk)).toMatch(/\p{Script=Cyrillic}/u);
    for (const html of [en, uk]) {
      const png = files.get(image(html));
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
      expect(png.length).toBeLessThan(300_000);
    }
  });
  test('every other page keeps the picture of the site', () => {
    for (const [path, html] of [...pages, ...ukrainian.pages]) if (!CERTIFICATES[path.split('/')[2]]?.picture || path.split('/')[3]) expect(image(html), path).toBe('og.png');
    expect(existsSync(new URL('../web/og.png', import.meta.url))).toBe(true);
  });
});

describe('the steps from the course page to the certificate are counted', () => {
  const app = readFileSync(new URL('../web/app.js', import.meta.url), 'utf8');
  const eventsOf = (html) => [...html.matchAll(/data-flisk-event="([^"]+)"/g)].map((m) => m[1]).filter((n) => n !== 'sign_in');
  test('start, halfway and finish, once each, in both languages', () => {
    for (const site of [pages, ukrainian.pages]) {
      const found = [...site].flatMap(([path, html]) => eventsOf(html).map((name) => `${path} ${name}`));
      expect(found.sort()).toEqual([
        '/courses/node-react node-react.start',
        '/courses/node-react/one-app node-react.halfway',
        '/courses/node-react/your-certificate-and-your-portfolio node-react.finish',
      ]);
    }
  });
  test('every sign-in link', () => {
    for (const [path, page] of pages) for (const [a] of page.matchAll(/<a [^>]*data-signin[ >][^>]*/g)) expect(a, path).toContain('data-flisk-event="sign_in"');
    expect(app.match(/dataset\.signin = ''/g).length).toBe(app.match(/dataset\.fliskEvent = 'sign_in'/g).length);
  });
  test('the check of the app and its result', () => {
    expect(app).toContain('dataset.fliskEvent = `${kind}.check`');
    expect(app).toContain('window.flisk?.(`${kind}.passed`)');
  });
});
