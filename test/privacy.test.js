// PRIVACY.md names every cookie and browser storage key the code uses.
import { expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const code = ['web/app.js', ...readdirSync(new URL('src/', root)).filter((f) => f.endsWith('.js')).map((f) => `src/${f}`)].map(read).join('\n');
const used = (re) => [...new Set(code.match(re))];
const page = read('PRIVACY.md');

test('PRIVACY.md names every cookie', () => {
  // The session cookies are named by flisk-session.js from the site's slug: __Host-flisk_<slug> and __Host-flisk_<slug>_state.
  const cookies = [...used(/\blearn_[a-z]+\b/g), ...(code.includes("slug: 'learn'") ? ['__Host-flisk_learn', '__Host-flisk_learn_state'] : [])];
  expect(cookies.length).toBeGreaterThan(2);
  for (const c of cookies) expect(page).toContain(`\`${c}\``);
});

test('PRIVACY.md names every browser storage key', () => {
  const keys = used(/\blearn:[a-z]+\b/g);
  expect(keys.length).toBeGreaterThan(3);
  for (const k of keys) expect(page).toContain(`\`${k}\``);
});
