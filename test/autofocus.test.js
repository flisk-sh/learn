// A visitor can type as soon as the page opens. One input a page, or the page would jump.
import { expect, test } from 'bun:test';
import { askPage } from '../src/site.js';

test('the question box on /ask has the cursor when the page opens', () => {
  const html = askPage();
  expect(html.match(/<[^>]*\sautofocus[\s>]/g)).toHaveLength(1);
  expect(html).toContain('<textarea name="q" autofocus ');
});
