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

test('PRIVACY.md says what a public certification shows, and what stays up after a delete', () => {
  const text = page.replace(/\s+/g, ' ');
  for (const must of ['Make public', 'Make private', 'Delete my results', 'GitHub name and number', 'the date you passed', 'certification code', 'never shows a score',
    'open book and not supervised', 'can stay up for a few hours, sometimes longer', 'LinkedIn keeps its own copy', '/api/badges/public.json', '/api/badge/<code>', 'nothing is deleted']) {
    expect(text).toContain(must);
  }
});

test('PRIVACY.md says what a certificate keeps, opens and shows', () => {
  const text = page.replace(/\s+/g, ' ');
  for (const must of ['Check my app', 'package.json', 'app.flisk.si', 'the address of your app', 'the name of your repository', '`LEARN_CODE`', 'is not stored', 'help from AI was allowed', 'It has no end date', 'drawn in your browser', 'deletes the certificate too', 'The name you type for the certificate', 'the name you typed for it', 'you wrote the name yourself']) {
    expect(text).toContain(must);
  }
});
