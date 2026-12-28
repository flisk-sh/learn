// What the page of a course, a lesson and a lab gives a learner who gets stuck or gets to the end.
import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { build } from '../scripts/build.mjs';

const { pages } = build();
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('the end of a course', () => {
  test('names the next course of each path, once', () => {
    const { paths } = Bun.YAML.parse(read('content/courses.yaml'));
    for (const p of paths) for (const [i, id] of p.courses.entries()) {
      const box = /<div class="c finished"[\s\S]*?<\/div>/.exec(pages.get(`/courses/${id}`))[0];
      if (p.courses[i + 1]) expect(box.split(`href="/courses/${p.courses[i + 1]}"`), `${id} in ${p.id}`).toHaveLength(2);
    }
  });
  test('is hidden until the browser knows that everything is done', () => expect(pages.get('/courses/run')).toContain('data-finished hidden'));
});

describe('a lab with a small solution', () => {
  test('shows its files on the page, closed', () => {
    const html = pages.get('/labs/70-local-worker');
    for (const name of ['index.js', 'wrangler.toml', 'public/index.html']) expect(html).toContain(`<code>${name}</code></p><div class="codebox">`);
    expect(html).toContain('<details class="answer"><summary>Stuck, or finished?');
    expect(html).not.toContain('tree/main/solutions/70-local-worker');
  });
});

test('lesson 10 of Flisk 101 opens the files that it changes', () => {
  const html = pages.get('/courses/run/10-change-a-service-json');
  expect(html).toContain('data-made data-lesson="run"'); // the browser keeps no copy of them, and opens none before the project is there
  for (const file of ['service.json', 'Dockerfile']) expect(html).toContain(`data-file="services/shop/orders-api/${file}"`);
});

// flisk.si does not have these, so a sync that empties the folder would lose them (flisk-sh/flisk-emoji delivers them).
test('the sync keeps the icons that flisk-emoji delivers', () => {
  const [, list] = /FROM_EMOJI = \[([^\]]+)\]/.exec(read('scripts/sync-content.mjs')), names = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  expect(names).toHaveLength(5);
  for (const name of names) expect(existsSync(new URL(`../web/assets/icons/${name}`, import.meta.url)), name).toBe(true);
});
