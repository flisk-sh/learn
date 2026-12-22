// Builds learn.flisk.si into dist/, which Cloudflare serves as static files. `wrangler deploy` runs this first ([build] in wrangler.toml).
//   content/courses.yaml + content/lessons + content/101   courses to read
//   content/parts.yaml + content/labs                      labs, one course for each part
//   content/exam                                           the practice exam
//   web/                                                   styles, browser script, icons and the product map
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { labsData } from './labs-data.mjs';
import { appleTouchIcon } from '../src/apple-touch-icon.js';
import { SECURITY_HEADERS } from '../src/security-headers.js';
import * as site from '../src/site.js';

const at = (path) => new URL(`../${path}`, import.meta.url);
const text = (path) => readFileSync(at(path), 'utf8');
const DOCS = 'https://github.com/flisk-sh/flisk-cli/blob/main/docs';

const markdown = (md) => Bun.markdown.html(md, { tables: true, tasklists: true, headings: true, noHtmlBlocks: true, noHtmlSpans: true })
  .replace(/<table>/g, '<div class="tbl"><table>').replace(/<\/table>/g, '</table></div>')
  .replace(/<h[23] id="([^"]+)"><a href="#[^"]*">(.*?)<\/a>(<\/h[23]>)/g, (all, id, inner, close) => `<${close.slice(2, 4)} id="${id}">${inner}${close}`);

// A Flisk 101 lesson: its title, goal and time are lines at the top; its links are relative to flisk-cli/docs/101.
function lesson101(file, courseId) {
  const md = text(`content/101/${file}.md`);
  const title = /^# Lab \d+: (.+)$/m.exec(md)[1];
  const goal = /^\*\*Goal:\*\* (.+)$/m.exec(md)[1];
  const minutes = Number(/^\*\*Time:\*\* (\d+)/m.exec(md)[1]);
  const body = md.slice(md.indexOf('\n## ')).replace(/\]\(([^)\s]+)\)/g, (all, to) => {
    if (/^(https?:|#)/.test(to)) return all;
    if (/^\d\d-[a-z0-9-]+\.md$/.test(to)) return `](/courses/${courseId}/${to.slice(0, -3)})`;
    const url = new URL(to, `${DOCS}/101/`).href;
    return `](${url})`;
  });
  return { slug: file, title, description: goal[0].toUpperCase() + goal.slice(1), minutes, icons: [], sources: [['Flisk 101', `${DOCS}/101/${file}.md`]], html: `<p>${markdown(goal[0].toUpperCase() + goal.slice(1)).replace(/<\/?p>/g, '').trim()}</p>${markdown(body)}` };
}
function lesson(ref) {
  const [, front, ...rest] = text(`content/lessons/${ref}.md`).split(/^---\n/m); // --- front --- body
  const body = rest.join('---\n');
  const f = Bun.YAML.parse(front);
  const first = body.split('\n').find((l) => /^[A-Z*]/.test(l)).replace(/[*`]/g, '').replace(/\[([^[\]]+)\]\([^()]+\)/g, '$1');
  return { slug: ref.split('/').pop(), title: f.title, description: first.slice(0, 180), minutes: f.minutes, icons: f.icons || [], sources: f.sources, html: markdown(body) };
}

export function catalog() {
  const { tracks, courses } = Bun.YAML.parse(text('content/courses.yaml'));
  const { parts, labs } = labsData();
  const lab = (id) => { if (!labs[id]) throw new Error(`content/courses.yaml names a lab that does not exist: ${id}`); return { lab: labs[id], title: labs[id].title, minutes: labs[id].minutes }; };
  const read = courses.map((c) => ({ ...c, chapters: c.chapters.map((ch) => ({ ...ch, items: ch.items.map((ref) => (ref.startsWith('lab:') ? lab(ref.slice(4)) : ref.startsWith('101/') ? lesson101(ref.slice(4), c.id) : lesson(ref))) })) }));
  const LEVEL = { models: 'Basic', knowledge: 'Medium', harness: 'Medium', reliable: 'Advanced', deliver: 'Advanced' };
  const ICON = { models: 'flisk-inference', knowledge: 'search', harness: 'code', reliable: 'traces', deliver: 'host' };
  const ai = parts.filter((p) => p.course === 'ai').map((p) => ({ id: p.id, track: 'ai', title: p.title, text: p.description, level: LEVEL[p.id], icon: ICON[p.id], before: 'A computer from Fleet, or your own. Each lab names what it needs.', chapters: [{ title: 'Labs', items: p.labs.map(lab) }] }));
  return { tracks, courses: [...read, ...ai] };
}

const LLMS = (courses) => `# Flisk Learn

> Learn the Flisk ecosystem and AI engineering: short courses, labs that check your work, and a practice exam. Free.

## Courses

${courses.map((c) => `- [${c.title}](${site.SITE}/courses/${c.id}): ${c.text}`).join('\n')}

## More

- [Labs](${site.SITE}/labs): hands-on work, checked by a command
- [Practice exam](${site.SITE}/exam): every answer is explained
- [Flisk Foundations](${site.SITE}/certification): what the exam covers
- [Take the exam](${site.SITE}/exam/foundations): 40 questions, 60 minutes, with a GitHub sign-in
- [Ask the docs](${site.SITE}/ask)
`;
const SECURITY_TXT = `Contact: https://github.com/flisk-sh/learn/security/advisories/new
Expires: 2027-12-01T00:00:00Z
Preferred-Languages: en
Canonical: ${site.SITE}/.well-known/security.txt
`;
// Old addresses. 301 keeps links and search results working.
const REDIRECTS = `/practice /labs 301
/practice/* /labs/:splat 301
/learn /ask 301
/courses /#ecosystem 301
/favicon.ico /favicon.svg 301
`;

// Every file of the site: path in dist/ -> contents.
export function build() {
  const { tracks, courses } = catalog();
  const exam = JSON.parse(text('content/exam/foundations-practice-1.json'));
  const pages = new Map([
    ['/', site.home({ tracks, courses, lessonCount: courses.flatMap((c) => c.chapters.flatMap((ch) => ch.items)).filter((i) => !i.lab).length, labCount: Object.keys(labsData().labs).length })],
    ['/privacy', site.privacyPage(markdown(text('PRIVACY.md')))], ['/labs', site.labsPage(courses)], ['/certification', site.certPage(exam)], ['/exam', site.examPage(exam)], ['/exam/foundations', site.realExamPage()], ['/ask', site.askPage()],
  ]);
  for (const c of courses) {
    pages.set(`/courses/${c.id}`, site.coursePage(c, tracks.find((t) => t.id === c.track)));
    for (const item of c.chapters.flatMap((ch) => ch.items)) pages.set(site.itemPath(c, item), item.lab ? site.labPage(c, item) : site.lessonPage(c, item));
  }
  const files = new Map([...pages].map(([path, html]) => [path === '/' ? 'index.html' : `${path.slice(1)}.html`, html]));
  files.set('exam.json', JSON.stringify({ domains: exam.domains, questions: exam.questions }));
  files.set('404.html', site.notFound());
  files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...pages.keys()].map((p) => `<url><loc>${site.SITE}${p}</loc></url>`).join('')}</urlset>\n`);
  files.set('robots.txt', `User-agent: *\nAllow: /llms.txt\nDisallow: /*?\nDisallow: /api/\nDisallow: /auth/\n\nSitemap: ${site.SITE}/sitemap.xml\n`);
  files.set('llms.txt', LLMS(courses));
  files.set('.well-known/security.txt', SECURITY_TXT);
  files.set('favicon.svg', site.ICON_SVG);
  files.set('apple-touch-icon.png', appleTouchIcon);
  files.set('_redirects', REDIRECTS);
  files.set('_headers', `/*\n${Object.entries(SECURITY_HEADERS).map(([k, v]) => `  ${k}: ${v}`).join('\n')}\n`);
  for (const f of readdirSync(at('web'), { recursive: true, withFileTypes: true }).filter((e) => e.isFile())) {
    const path = `${f.parentPath}/${f.name}`;
    files.set(path.slice(path.lastIndexOf('/web/') + 5), readFileSync(path));
  }
  for (const book of ['flisk-handbook', 'flisk-handbook-extended', 'flisk-product-guide']) {
    for (const f of [`${book}.pdf`, `${book}-cover.png`]) files.set(f, readFileSync(at(`docs/handbook/${f}`)));
  }
  return { files, pages, courses, exam };
}

if (import.meta.main) {
  const { files, pages } = build();
  rmSync(at('dist'), { recursive: true, force: true });
  for (const [path, body] of files) { const to = at(`dist/${path}`); mkdirSync(dirname(to.pathname), { recursive: true }); writeFileSync(to, body); }
  console.log(`dist: ${pages.size} pages, ${files.size} files`);
}
