// Bring in what other repositories own. Nothing here is edited by hand: change it in its own repository, then run this.
//   content/101/*.md        the Flisk 101 lessons            flisk-sh/flisk-cli docs/101
//   src/data/docs.json      the Flisk docs, cut into sections, with a word index for search
//   web/assets/icons/*.svg  the product icons                flisk-sh/flisk.si assets/icons (flisk-sh/flisk-emoji delivers FROM_EMOJI itself)
//   web/assets/flisk-map.js the product map of the Flisk bar  flisk-sh/flisk.si assets/bar-map.js
// Run: bun scripts/sync-content.mjs <flisk-cli checkout> <flisk.si checkout>
// It reads `git show <ref>:<file>` (FLISK_REF and HOME_REF, default origin/main), so the checkouts' working trees are never used.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { buildIndex } from '../src/search.js';
import { untag, untrail } from './markdown.mjs';

const [flisk, home] = process.argv.slice(2);
if (!flisk || !home) throw new Error('usage: bun scripts/sync-content.mjs <flisk-cli checkout> <flisk.si checkout>');
const refs = { [flisk]: process.env.FLISK_REF || 'origin/main', [home]: process.env.HOME_REF || 'origin/main' };
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 64 << 20 });
const files = (dir, path) => git(dir, 'ls-tree', '-r', '--name-only', refs[dir], path).split('\n').filter(Boolean);
const show = (dir, path) => git(dir, 'show', `${refs[dir]}:${path}`);
const commit = (dir) => git(dir, 'rev-parse', '--short', refs[dir]).trim();
const out = (path) => new URL(`../${path}`, import.meta.url);
// Replace a generated folder, so a file deleted at its source is deleted here too.
const mirror = (dir, from, folder, want, { change = (s) => s, keep = [] } = {}) => {
  mkdirSync(out(folder), { recursive: true });
  for (const old of readdirSync(out(folder))) if (!keep.includes(old)) rmSync(out(`${folder}${old}`), { recursive: true });
  const names = files(dir, from).filter(want);
  for (const f of names) writeFileSync(out(`${folder}${f.split('/').pop()}`), change(show(dir, f)));
  return names.length;
};

// A link out of the 101 folder would point at nothing in this repository, so it gets its full address.
const fullLinks = (md) => md.replace(/\]\((\.\.\/[^)\s]+)\)/g, (_, to) => `](${new URL(to, 'https://github.com/flisk-sh/flisk-cli/blob/main/docs/101/').href})`);
const lessons = mirror(flisk, 'docs/101/', 'content/101/', (f) => /\/\d\d-[a-z0-9-]+\.md$/.test(f), { change: fullLinks });
// Icons of courses that are no product, so flisk.si does not have them. flisk-sh/flisk-emoji sends them here by its consumers.json.
const FROM_EMOJI = ['containers.svg', 'edge.svg', 'first-code.svg', 'sandbox.svg', 'tilt.svg'];
const icons = mirror(home, 'assets/icons/', 'web/assets/icons/', (f) => f.endsWith('.svg') && !FROM_EMOJI.includes(f.split('/').pop()), { keep: FROM_EMOJI });
writeFileSync(out('web/assets/flisk-map.js'), show(home, 'assets/bar-map.js'));

// ---- docs: the pages a user of Flisk reads. Translations, the changelog and internal notes stay out.
const KEEP_DIRS = ['101', 'start', 'reference', 'agents', 'recipes', 'project', 'install', 'setup', 'examples', 'agent-tooling', 'compare'];
const SKIP_TOP = /^(README-|CHANGELOG|ROADMAP|REFACTORING|ACCESS-CONTINUITY|adoption-plan|strategy-|faq-teams)/;
const wanted = (f) => {
  const rel = f.slice('docs/'.length).split('/');
  return f.endsWith('.md') && (rel.length === 1 ? !SKIP_TOP.test(rel[0]) : KEEP_DIRS.includes(rel[0]));
};
const anchor = (h) => h.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
const plain = (md) => untag(md).replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^[\]]+)\]\([^)[]*\)/g, '$1').replace(/\n{3,}/g, '\n\n').trim();
const MAX = 1400;
const sections = [];
for (const file of files(flisk, 'docs').filter(wanted)) {
  const lines = show(flisk, file).replace(/^---\n[\s\S]*?\n---\n/, '').split('\n');
  let title = '', heading = '', buf = [], fence = false;
  const flush = () => {
    const text = plain(buf.join('\n'));
    if (text.length >= 60) sections.push({ p: file.slice('docs/'.length), t: title || file, h: heading, a: heading ? anchor(heading) : '', x: text.slice(0, MAX) });
    buf = [];
  };
  for (const line of lines) {
    if (/^(```|~~~)/.test(line)) fence = !fence;
    const m = !fence && /^(#{1,3})\s+(\S.*)/.exec(line);
    if (!m) { buf.push(line); continue; }
    flush();
    const text = untrail(m[2]).replace(/[`*_]/g, '');
    if (m[1] === '#' && !title) { title = text; heading = ''; } else heading = text;
  }
  flush();
}
const index = buildIndex(sections.map((s) => `${s.t} ${s.t} ${s.h} ${s.h} ${s.h} ${s.x}`));
writeFileSync(new URL('../src/data/docs.json', import.meta.url), `${JSON.stringify({ source: `flisk-sh/flisk-cli@${commit(flisk)}`, sections, index })}\n`);
console.log(`lessons: ${lessons} · icons: ${icons} · docs: ${sections.length} sections, ${Object.keys(index.terms).length} words`);
