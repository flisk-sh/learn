// A shared link of a course with a certificate shows that course, and the steps of a learner are counted (as totals, by Flisk Analytics).
import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { build } from '../scripts/build.mjs';
import { CERTIFICATES } from '../src/certificate-kinds.js';

const { pages, ukrainian, files } = build();
const image = (html) => /<meta property="og:image" content="https:\/\/learn\.flisk\.si\/([^"]+)">/.exec(html)[1];
const alt = (html) => /<meta property="og:image:alt" content="([^"]+)">/.exec(html)[1];

describe('the picture of a shared course', () => {
  for (const id of Object.keys(CERTIFICATES)) test(id, () => {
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
    for (const [path, html] of [...pages, ...ukrainian.pages]) if (!CERTIFICATES[path.split('/')[2]] || path.split('/')[3]) expect(image(html), path).toBe('og.png');
    expect(existsSync(new URL('../web/og.png', import.meta.url))).toBe(true);
  });
});

test('the steps from the course page to the certificate are counted', () => {
  const html = pages.get('/courses/node-react'), app = readFileSync(new URL('../web/app.js', import.meta.url), 'utf8');
  expect(html).toMatch(/<a [^>]*data-continue data-flisk-event="course_start"/);
  for (const [path, page] of pages) for (const [a] of page.matchAll(/<a [^>]*data-signin[ >][^>]*/g)) expect(a, path).toContain('data-flisk-event="sign_in"');
  // Each sign-in link that the browser adds is counted too, or the number would be too low.
  expect(app.match(/dataset\.signin = ''/g).length).toBe(app.match(/dataset\.fliskEvent = 'sign_in'/g).length);
  expect(app).toContain("dataset.fliskEvent = 'certificate_check'");
  expect(app).toContain("window.flisk?.('certificate_passed')");
});
