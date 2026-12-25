// The Ukrainian pages of learn.flisk.si (docs/adr/0023 and 0024). Each is the English page, made by the same templates, with its text looked
// up in content/uk. A lesson or a lab without a translation stays English, and the Ukrainian pages link to that one and say so.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { AS_IS, esc, SITE } from '../src/site.js';
import { ATTRIBUTES, hasLatin, translator } from '../web/translate.js';

const at = (path) => new URL(`../${path}`, import.meta.url);
const text = (path) => readFileSync(at(path), 'utf8');
const yaml = (path) => Bun.YAML.parse(text(path));

/** Texts that the browser needs: everything web/app.js, web/certificate.js and the server can say. */
export const liveWords = () => yaml('content/uk/live.yaml');
export const allWords = () => ({ ...liveWords(), ...yaml('content/uk/pages.yaml') });
/** The start of the hash of an English file. A translation names the one it was made from, so a later change is noticed. */
export const mark = (path) => createHash('sha256').update(text(path)).digest('hex').slice(0, 12);

const FENCE = /^```.*\n[\s\S]*?^```$/gm;
/** A lesson in Ukrainian has <<1>>, <<2>> where the English one has its blocks of code, so the code of the two is always the same. */
export function withCode(uk, english, where) {
  const blocks = english.match(FENCE) || [], used = [];
  const body = uk.replace(/^<<(\d+)>>$/gm, (_, n) => { used.push(Number(n)); return blocks[n - 1]; });
  if (used.join() !== blocks.map((_, i) => i + 1).join()) throw new Error(`${where} must use the ${blocks.length} blocks of code of the English lesson once each, in order. It has: ${used.join(', ')}`);
  return body;
}

/** { title, of, body } of a lesson in Ukrainian, or null when there is none. */
export const ukLesson = (ref) => ukText('lessons', ref);
/** The same for a guide, which also has a description. */
export const ukGuide = (slug) => ukText('guides', slug);
function ukText(folder, ref) {
  const path = `content/uk/${folder}/${ref}.md`;
  if (!existsSync(at(path))) return null;
  const [, front, ...rest] = text(path).split(/^---\n/m);
  return { ...Bun.YAML.parse(front), body: withCode(rest.join('---\n'), text(`content/${folder}/${ref}.md`), path) };
}

/** A lab in Ukrainian: the same steps and commands, with other words. null when there is none. */
export function ukLab(lab) {
  const path = `content/uk/labs/${lab.id}.yaml`;
  if (!existsSync(at(path))) return null;
  const uk = yaml(path);
  if (Object.keys(uk.steps).join() !== lab.steps.map((s) => s.id).join()) throw new Error(`${path} must have the steps of the English lab, in the same order`);
  if (uk.needs.length !== lab.needs.length) throw new Error(`${path} must have the ${lab.needs.length} needs of the English lab`);
  return { ...lab, title: uk.title, goal: uk.goal, build: uk.build, needs: uk.needs, steps: lab.steps.map((s) => ({ ...s, ...uk.steps[s.id] })) };
}

/** The questions of an exam in Ukrainian. Only words come from content/uk/exam: which options are right, and how many, stays with the English one. */
export function ukQuestions(questions, file = 'foundations-practice-1') {
  const path = `content/uk/exam/${file}.yaml`, uk = yaml(path).questions;
  if (Object.keys(uk).join() !== questions.map((q) => q.id).join()) throw new Error(`${path} must have the questions of the English exam, in the same order`);
  return questions.map((one) => {
    const { q, options, why, ...more } = uk[one.id];
    if (Object.keys(more).length) throw new Error(`${path}: ${one.id} may only have q, options and why, not ${Object.keys(more).join()}`);
    if (!q || !why || options?.length !== one.options.length || new Set(options).size !== options.length) throw new Error(`${path}: ${one.id} must have q, why and ${one.options.length} different options`);
    return { ...one, q, options, why };
  });
}

const PLAIN = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const plain = (s) => s.replace(/&(?:amp|lt|gt|quot|#39);/g, (c) => PLAIN[c]);
const SKIP = new Set(['script', 'style', 'pre', 'code', 'svg', 'textarea']);
const READ = new RegExp(` (${[...ATTRIBUTES, 'data-text'].join('|')})="([^"]*)"`, 'g');
const META = /^<meta (?:name="description"|property="og:(?:title|description|image:alt)")/;
const ukPath = (path) => (path === '/' ? '/uk' : `/uk${path}`);

/** One page: text, the attributes a person reads, and links. `here` are the paths that exist in Ukrainian. `missing` collects the English that has no translation. */
function ukPage(html, path, { translate, here, missing }) {
  const say = (s) => {
    const from = plain(s);
    if (!hasLatin(from)) return s;
    const to = translate(from);
    if (to !== undefined) return esc(to);
    if (!/\p{Script=Cyrillic}/u.test(from)) missing.add(from.trim());
    return s;
  };
  const link = (all, to, rest) => {
    if (here.has(to)) return ` href="${ukPath(to)}${rest}"`;
    return all;
  };
  const tag = (t) => {
    let out = t.replace(READ, (_, name, value) => ` ${name}="${say(value)}"`);
    if (META.test(t)) out = out.replace(/ content="([^"]*)"/, (_, value) => ` content="${say(value)}"`);
    if (!t.startsWith('<a ')) return out;
    out = out.replace(/ href="(\/[^"#?]*)([^"]*)"/, link);
    return t.includes(' data-item=') && !out.includes(' href="/uk') ? out.replace('<a ', '<a hreflang="en" ') : out;
  };
  let inside = '', isAsIs = false;
  const out = html.split(/(<[^>]*>)/).map((piece) => {
    if (AS_IS.includes(piece)) { isAsIs = piece === AS_IS[0]; return ''; }
    if (!piece.startsWith('<')) return inside || isAsIs ? piece : say(piece);
    const name = /^<\/?([a-z0-9]+)/i.exec(piece)?.[1];
    if (inside) { if (piece === `</${inside}>`) inside = ''; return piece; }
    if (SKIP.has(name) && !piece.startsWith('</')) inside = name;
    return tag(piece);
  }).join('');
  return out
    .replace('<html lang="en">', '<html lang="uk">')
    .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*"/g, (_, start) => `${start}${SITE}${ukPath(path)}"`)
    .replace(/(<meta property="og:image" content="[^"]*\/og\/[a-z0-9-]+)\.png"/, '$1-uk.png"')
    .replace('<script src="/app.js" defer></script>', '<script type="module" src="/uk.js"></script>\n<script src="/app.js" defer></script>');
}

/** `pages` is Map(path -> English html) of the pages that can be Ukrainian. */
export function ukPages(pages) {
  const translate = translator(allWords()), here = new Set(pages.keys()), missing = new Set();
  const made = new Map([...pages].map(([path, html]) => [path, ukPage(html, path, { translate, here, missing })]));
  return { pages: made, missing: [...missing] };
}
export const ukWordsFile = (paths) => `// Made by scripts/build.mjs from content/uk/live.yaml.\nexport const pages = ${JSON.stringify(paths)};\nexport const words = ${JSON.stringify(liveWords())};\n`;

/** Where "Українська" goes on a page that is only in English: its course, the list of labs, or the first page. */
const nearest = (path, here) => [path.split('/').slice(0, 3).join('/'), `/${path.split('/')[1]}`].find((p) => here.has(p)) ?? '/';
// Who chose Ukrainian, or has a browser that asks for it first and chose nothing, gets it on the first page. Any other address stays what it is.
const FIRST = `<script>try{const l=JSON.parse(localStorage.getItem('learn:lang'));if(l==='uk'||(!l&&/^uk/i.test(navigator.language)))location.replace('/uk'+location.search+location.hash)}catch{}</script>\n`;

// In the link itself, so that a click counts before the scripts of the page have arrived.
const choose = (lang) => `onclick="try{localStorage.setItem('learn:lang','&quot;${lang}&quot;')}catch{}"`;

/** The link to the other language in the header, and the same for search engines. `lang` is the language of this page. */
export function withLanguages(html, path, lang, here) {
  const both = here.has(path);
  const alternate = (code, to) => `<link rel="alternate" hreflang="${code}" href="${SITE}${to}">`;
  const head = both ? `${alternate('en', path)}${alternate('uk', ukPath(path))}${alternate('x-default', path)}\n` : '';
  const other = lang === 'uk'
    ? `<a data-lang="en" lang="en" hreflang="en" href="${esc(path)}" ${choose('en')}>English</a>`
    : `<a data-lang="uk" lang="uk" hreflang="uk" href="${esc(ukPath(both ? path : nearest(path, here)))}" ${choose('uk')}>Українська</a>`;
  return html.replaceAll(AS_IS[0], '').replaceAll(AS_IS[1], '')
    .replace('</head>', () => `${head}${lang === 'en' && path === '/' ? FIRST : ''}</head>`)
    .replace('<div class="r" data-account></div>', () => `<div class="r">${other}<span data-account></span></div>`);
}
