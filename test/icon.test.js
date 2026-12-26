// The site shows its own icon, delivered from flisk-sh/flisk-emoji as src/icon.js, and never an old or missing one.
import { expect, test } from 'bun:test';
import { build } from '../scripts/build.mjs';
import { FAVICON_ICO_BASE64, ICON_SVG, TOUCH_PNG_BASE64 } from '../src/icon.js';

test('the tab, phone and header icons are the delivered Flisk Learn icon', () => {
  const { files, pages } = build();
  expect(ICON_SVG).toContain('aria-label="Flisk Learn"');
  expect(files.get('favicon.svg')).toBe(ICON_SVG);
  expect(Buffer.from(files.get('favicon.ico')).toString('base64')).toBe(FAVICON_ICO_BASE64);
  expect(Buffer.from(files.get('apple-touch-icon.png')).toString('base64')).toBe(TOUCH_PNG_BASE64);
  const home = String(pages.get('/'));
  for (const link of ['<link rel="icon" href="/favicon.ico"', '<link rel="icon" href="/favicon.svg"', '<a class="l" href="/"><img src="/favicon.svg"']) expect(home).toContain(link);
  // a redirect here would win over the real file
  expect(String(files.get('_redirects'))).not.toContain('/favicon.ico');
});
