// What Learn writes to its log is kept by Cloudflare and read by Traces, so it must not hold what a person typed (src/log.js).
import { expect, spyOn, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { logError } from '../src/log.js';

test('an error line keeps the kind and the place, not the words of a person', () => {
  const spy = spyOn(console, 'error').mockImplementation(() => {});
  logError('[learn]', new TypeError('cannot read "my name is Ada" from ada@example.com at https://x.com/ada'));
  logError('[learn]', undefined);
  const lines = spy.mock.calls.map((c) => c.join(' '));
  spy.mockRestore();
  expect(lines[0]).toStartWith('[learn] TypeError: cannot read [text] from [email] at [address]');
  expect(lines[0]).toContain('log.test.js');
  expect(lines.join()).not.toMatch(/Ada|example\.com|x\.com/);
  expect(lines[1]).toBe('[learn] Error: undefined');
});

test('the Worker writes errors only this way', () => {
  for (const file of ['index.js', 'exam.js', 'certificate.js', 'app-check.js', 'answer.js', 'fleet.js']) expect(readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8'), file).not.toContain('console.error(');
});
