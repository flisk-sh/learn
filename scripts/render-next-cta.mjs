// Writes the home page, with its stylesheet inside, to docs/bench/next-cta-rendered.json for the GEL `next-cta` guard.
// test/next-cta.test.js fails when the file is stale. Run: bun scripts/render-next-cta.mjs
import { build } from './build.mjs';

export const OUT = 'docs/bench/next-cta-rendered.json';
export const render = () => {
  const { files, pages } = build();
  const html = pages.get('/').replace('<link rel="stylesheet" href="/app.css">', () => `<style>${files.get('app.css')}</style>`);
  return `${JSON.stringify({ entries: [{ page: '/', html }] }, null, 2)}\n`;
};

if (import.meta.main) {
  await Bun.write(new URL(`../${OUT}`, import.meta.url), render());
  console.log(`wrote ${OUT}`);
}
