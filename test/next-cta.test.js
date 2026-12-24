// The one most likely next action on the home page is marked for the GEL next-cta guard.
import { expect, test } from 'bun:test';
import { build } from '../scripts/build.mjs';
import { render, OUT } from '../scripts/render-next-cta.mjs';

const { files, pages } = build();

test('the home page marks exactly one next action, the first link after the h1', () => {
  const home = pages.get('/');
  expect(home.match(/data-next-cta/g)).toHaveLength(1);
  const first = /<(a|button|input)\b[^>]*>/i.exec(home.slice(home.indexOf('</h1>')))[0];
  expect(first).toContain('data-next-cta');
  expect(first).toMatch(/class="[^"]*\bnext-cta\b[^"]*"/);
});

test('the stylesheet spins .next-cta and stops it for people who ask for less motion', () => {
  const css = String(files.get('app.css'));
  expect(css).toMatch(/\.next-cta\{[^}]*animation:next-cta-spin 3s linear infinite/);
  expect(css).toContain('@keyframes next-cta-spin');
  expect(css).toMatch(/@media \(prefers-reduced-motion:reduce\)\{\.next-cta\{animation:none/);
});

test('docs/bench/next-cta-rendered.json is up to date (run: bun scripts/render-next-cta.mjs)', async () => {
  expect(await Bun.file(new URL(`../${OUT}`, import.meta.url)).text()).toBe(render());
});
