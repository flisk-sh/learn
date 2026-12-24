import { describe, expect, test } from 'bun:test';
import { untag, untrail } from '../scripts/markdown.mjs';

describe('untag', () => {
  test('removes comments and tags', () => {
    expect(untag('a <!-- note\n> still the note --> b <br/> c')).toBe('a  b  c');
  });
  test('leaves no tag behind when tags are nested', () => {
    expect(untag('<<b>script>x')).toBe('x');
  });
  test('keeps a < that nothing closes, and the text after it', () => {
    expect(untag('if a <= b <em>then</em>')).toBe('if a <= b then');
    expect(untag('x <> y')).toBe('x <> y');
  });
});

test('untrail cuts the closing #s of a heading', () => {
  expect(untrail('Steps ##  ')).toBe('Steps');
  expect(untrail('C#')).toBe('C');
  expect(untrail('#')).toBe('#');
});
