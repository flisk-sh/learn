// The deploy asks the live site for a text on each page (.github/workflows/deploy.yml, `checks`).
// A page that no longer has that text turns the deploy red only after the merge, so it is checked here first.
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { catalog } from '../scripts/build.mjs';
import { home } from '../src/site.js';

const workflow = readFileSync(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');

describe('deploy checks', () => {
  test('the front page has the text the deploy looks for', () => {
    const expected = /^ +\/ 200 (.+)$/m.exec(workflow)[1];
    const { tracks, paths, courses } = catalog();
    expect(home({ tracks, paths, courses, lessonCount: 1, labCount: 1 })).toContain(expected);
  });
});
