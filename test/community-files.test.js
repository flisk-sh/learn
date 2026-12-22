import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('CONTRIBUTING.md has the test command and the sign-off rule', () => {
  const t = read('CONTRIBUTING.md');
  expect(t).toContain('bun test test');
  expect(t).toContain('git commit -s');
});

test('SECURITY.md has a private reporting route', () => {
  expect(read('SECURITY.md')).toContain('https://github.com/flisk-sh/learn/security/advisories/new');
});

test('README links to both files', () => {
  const t = read('README.md');
  expect(t).toContain('(CONTRIBUTING.md)');
  expect(t).toContain('(SECURITY.md)');
});
