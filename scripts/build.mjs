// Builds learn.flisk.si into dist/, which Cloudflare serves as static files. `wrangler deploy` runs this first ([build] in wrangler.toml).
//   content/courses.yaml + content/lessons + content/101   courses to read
//   content/parts.yaml + content/labs                      labs, one course for each part
//   content/exam                                           the practice exam
//   web/                                                   styles, browser script, icons and the product map
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { labsData } from './labs-data.mjs';
import { FAVICON_ICO_BASE64, ICON_SVG, TOUCH_PNG_BASE64 } from '../src/icon.js'; // delivered from flisk-sh/flisk-emoji
import { SECURITY_HEADERS } from '../src/security-headers.js';
import { checkBooks, resolveRefs } from '../src/books.js';
import { lessonComputer } from '../src/lesson-computer.js';
import * as site from '../src/site.js';
import { ukGuide, ukLab, ukLesson, ukPages, ukQuestions, ukWordsFile, withLanguages } from './uk.mjs';

const at = (path) => new URL(`../${path}`, import.meta.url);
const text = (path) => readFileSync(at(path), 'utf8');
const DOCS = 'https://github.com/flisk-sh/flisk-cli/blob/main/docs';

const markdown = (md) => Bun.markdown.html(md, { tables: true, tasklists: true, headings: true, noHtmlBlocks: true, noHtmlSpans: true })
  // The one piece of HTML that a lesson may use: an answer that opens on a click. Each tag stands in a paragraph of its own.
  .replace(/<p>&lt;details&gt;&lt;summary&gt;(.*?)&lt;\/summary&gt;<\/p>/g, '<details class="answer"><summary>$1</summary>').replace(/<p>&lt;\/details&gt;<\/p>/g, '</details>')
  .replace(/<table>/g, '<div class="tbl"><table>').replace(/<\/table>/g, '</table></div>')
  .replace(/<h[23] id="([^"]+)"><a href="#[^"]*">(.*?)<\/a>(<\/h[23]>)/g, (all, id, inner, close) => `<${close.slice(2, 4)} id="${id}">${inner}${close}`);

// A small solution stands on the page of its lab, so nobody has to leave the course for it. A big one is a link to GitHub.
const SMALL = 8000;
// The hooks of our own test, and what a run on this computer leaves behind: a key in .env must never get onto a page.
const LEFT_OUT = /(^|\/)(\.[^/]*|node_modules|dist)(\/|$)/;
function solutionOf(id) {
  const folder = at(`solutions/${id}/`);
  if (!existsSync(folder)) return null;
  const names = readdirSync(folder, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.replace(/\/+/g, '/').slice(fileURLToPath(folder).length)).filter((name) => !LEFT_OUT.test(name)).sort((a, b) => a.localeCompare(b));
  const files = names.map((name) => ({ name, content: text(`solutions/${id}/${name}`) }));
  return files.reduce((n, f) => n + f.content.length, 0) <= SMALL ? files : null;
}

// Lesson 10 edits two files of the project that the lessons before it made. They are on the computer beside the lesson only when it is the
// same one, so the first command brings the project back.
const EDITS_101 = {
  '10-change-a-service-json': {
    files: ['services/shop/orders-api/service.json', 'services/shop/orders-api/Dockerfile', 'services/shop/shop-web/service.json'],
    before: 'On the computer beside this lesson, run this first. It goes to `my-shop`, and makes the project again when the computer is a new one:\n\n```bash\nmkdir -p ~/lessons/run/my-shop && cd ~/lessons/run/my-shop\n[ -d .flisk ] || flisk project --yes\n[ -d services/shop/orders-api ] || flisk resource orders-api --type backend --stack shop --yes\n[ -d services/shop/shop-web ] || flisk resource shop-web --type frontend --stack shop --yes\n```\n\nA new computer first installs Flisk, which takes about a minute. When the command is finished, the buttons on its window open the files of this lesson.\n',
  },
};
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
  const edits = EDITS_101[file] || {};
  return { slug: file, title, made: Boolean(edits.files), description: goal[0].toUpperCase() + goal.slice(1), minutes, icons: [], sources: [['Flisk 101', `${DOCS}/101/${file}.md`]], ...lessonComputer(`<p>${markdown(goal[0].toUpperCase() + goal.slice(1)).replace(/<\/?p>/g, '').trim()}</p>${edits.before ? markdown(edits.before) : ''}${markdown(body)}`, { files: edits.files }) };
}
function lesson(ref, books, uk = null) {
  const [, front, ...rest] = text(`content/lessons/${ref}.md`).split(/^---\n/m); // --- front --- body
  const body = uk?.body ?? rest.join('---\n');
  const f = Bun.YAML.parse(front);
  const first = body.split('\n').find((l) => /^[\p{Lu}*"«]/u.test(l)).replace(/[*`]/g, '').replace(/\[([^[\]]+)\]\([^()]+\)/g, '$1');
  return { ref, slug: ref.split('/').pop(), title: uk?.title ?? f.title, description: first.slice(0, 180), minutes: f.minutes, icons: f.icons || [], sources: f.sources, book: resolveRefs(f.book, books, `content/lessons/${ref}.md`), ...lessonComputer(markdown(body), f) };
}

// A page that answers one question people search for (docs/adr/0026): content/guides/<slug>.md, and the same name in content/uk/guides.
export const guides = (courses, uk = false) => readdirSync(at('content/guides')).map((f) => {
  const slug = f.slice(0, -3), [, front, ...rest] = text(`content/guides/${f}`).split(/^---\n/m);
  const g = Bun.YAML.parse(front), read = uk ? ukGuide(slug) : null, course = courses.find((c) => c.id === g.course);
  if (!course) throw new Error(`content/guides/${f} names a course that does not exist: ${g.course}`);
  if (uk && !read) return null;
  const html = markdown(read?.body ?? rest.join('---\n'));
  return { slug, course, sources: g.sources, title: read?.title ?? g.title, description: read?.description ?? g.description, html: read ? site.AS_IS.join(html) : html };
}).filter(Boolean);

export function catalog() {
  const { paths: pathList, tracks, courses, books: bookList, exam_areas: areaList = [] } = Bun.YAML.parse(text('content/courses.yaml'));
  const books = checkBooks(bookList);
  const areas = Object.fromEntries(areaList.map((a) => [a.id, resolveRefs(a.book, books, `content/courses.yaml exam area ${a.id}`)]));
  const { parts, labs } = labsData();
  const lab = (id) => { if (!labs[id]) throw new Error(`content/courses.yaml names a lab that does not exist: ${id}`); return { lab: labs[id], title: labs[id].title, minutes: labs[id].minutes, solution: solutionOf(id) }; };
  const read = courses.map((c) => ({ ...c, chapters: c.chapters.map((ch) => ({ ...ch, items: ch.items.map((ref) => (ref.startsWith('lab:') ? lab(ref.slice(4)) : ref.startsWith('101/') ? lesson101(ref.slice(4), c.id) : lesson(ref, books))) })), book: resolveRefs(c.book, books, `content/courses.yaml course ${c.id}`) }));
  const LEVEL = { models: 'Basic', knowledge: 'Medium', harness: 'Medium', reliable: 'Advanced', deliver: 'Advanced' };
  const ICON = { models: 'flisk-inference', knowledge: 'search', harness: 'code', reliable: 'traces', deliver: 'host' };
  const ai = parts.filter((p) => p.course === 'ai').map((p) => ({ id: p.id, track: 'ai', title: p.title, text: p.description, level: LEVEL[p.id], icon: ICON[p.id], before: 'The computer beside each lab, or your own. Each lab names what it needs.', chapters: [{ title: 'Labs', items: p.labs.map(lab) }] }));
  for (const a of Object.keys(areas)) if (!courses.some((c) => c.area === a)) throw new Error(`content/courses.yaml: exam area ${a} has no course`);
  const all = [...read, ...ai];
  const paths = pathList.map((p) => ({ ...p, courses: p.courses.map((id) => { const c = all.find((x) => x.id === id); if (!c) throw new Error(`content/courses.yaml path ${p.id} names a course that does not exist: ${id}`); return c; }) }));
  return { tracks, paths, courses: all, books, areas };
}

const LLMS = (courses, paths, answers) => `# Flisk Learn

> Learn the Flisk ecosystem and AI engineering: short courses, labs that check your work, and a practice exam. Free.

## Paths

${paths.map((p) => `- [${p.title}](${site.SITE}/paths/${p.id}): ${p.outcome}`).join('\n')}

## Courses

${courses.map((c) => `- [${c.title}](${site.SITE}/courses/${c.id}): ${c.text}`).join('\n')}

## Guides

${answers.map((g) => `- [${g.title}](${site.SITE}/guides/${g.slug}): ${g.description}`).join('\n')}

## More

- [Labs](${site.SITE}/labs): hands-on work, checked by a command
- [Books](${site.SITE}/books): the three handbook PDFs, and the page of each that explains a course topic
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
`;

// docs/roadmap.md is written for GitHub: its links to files of this repository point there from the page.
const roadmapHtml = () => markdown(text('docs/roadmap.md').replace(/\]\((?!https?:|#)([^)]+)\)/g, '](https://github.com/flisk-sh/learn/blob/main/docs/$1)'));

// What is still in English on a Ukrainian page, said there.
const NOTES = {
  course: 'Назви перекладено, а уроки й лаби, позначені EN, поки англійською.',
  exam: 'Самі запитання поки англійською.',
  ask: 'Документація англійською, тому й запитуй англійською.',
};
// The same courses with the lessons and labs that content/uk has. `isUk` marks those.
const inUkrainian = (courses, books) => courses.map((c) => ({ ...c, chapters: c.chapters.map((ch) => ({ ...ch, items: ch.items.map((item) => {
  const lab = item.lab && ukLab(item.lab), read = !item.lab && item.ref && ukLesson(item.ref);
  if (lab) return { ...item, lab, title: lab.title, isUk: true };
  if (!read) return item;
  const uk = lesson(item.ref, books, read);
  return { ...uk, html: site.AS_IS.join(uk.html), isUk: true };
}) })) }));

// Every page that is made from the courses and the exam: path -> html. In Ukrainian (`uk`) only the pages that can be: a lesson or a lab
// without a translation is left out.
function pagesOf({ tracks, paths, courses, books, areas }, exam, uk = false) {
  const items = courses.flatMap((c) => c.chapters.flatMap((ch) => ch.items));
  const pages = new Map([
    ['/', site.home({ tracks, paths, courses, lessonCount: items.filter((i) => !i.lab).length, labCount: Object.keys(labsData().labs).length })],
    ['/books', site.booksPage({ books, courses, exam, areas })], ...(uk ? [] : [['/roadmap', site.roadmapPage(roadmapHtml())]]), ['/labs', site.labsPage(courses)], ['/certification', site.certPage(exam, courses)],
    ['/teach', site.teachPage()], ['/exam', site.examPage(exam)], ['/exam/foundations', site.realExamPage(uk ? NOTES.exam : '')], ['/ask', site.askPage(uk ? NOTES.ask : '')],
  ]);
  for (const p of paths) pages.set(`/paths/${p.id}`, site.pathPage(p));
  const answers = guides(courses, uk);
  for (const g of answers) pages.set(`/guides/${g.slug}`, site.guidePage(g));
  for (const c of courses) {
    const mine = c.chapters.flatMap((ch) => ch.items);
    pages.set(`/courses/${c.id}`, site.coursePage(c, tracks.find((t) => t.id === c.track), uk && !mine.every((i) => i.isUk) ? NOTES.course : '', answers.filter((g) => g.course === c), paths));
    for (const item of mine) if (!uk || item.isUk) pages.set(site.itemPath(c, item), item.lab ? site.labPage(c, item) : site.lessonPage(c, item));
  }
  return pages;
}

// Every file of the site: path in dist/ -> contents. `pages` are the English ones and `ukrainian.pages` the others, both by their English path.
export function build() {
  const { tracks, paths, courses, books, areas } = catalog();
  const exam = JSON.parse(text('content/exam/foundations-practice-1.json'));
  const all = { tracks, paths, courses, books, areas };
  const ukCourses = inUkrainian(courses, books);
  const ukrainian = ukPages(pagesOf({ ...all, courses: ukCourses, paths: paths.map((p) => ({ ...p, courses: p.courses.map((c) => ukCourses.find((x) => x.id === c.id)) })) }, exam, true).set('/404', site.notFound()));
  const lost = ukrainian.pages.get('/404');
  ukrainian.pages.delete('/404'); // it is no page to link to
  const here = ukrainian.pages, linked = (made, lang) => new Map([...made].map(([path, html]) => [path, withLanguages(html, path, lang, here)]));
  const pages = linked(pagesOf(all, exam), 'en');
  ukrainian.pages = linked(here, 'uk');
  const files = new Map([
    ...[...pages].map(([path, html]) => [path === '/' ? 'index.html' : `${path.slice(1)}.html`, html]),
    ...[...ukrainian.pages].map(([path, html]) => [path === '/' ? 'uk.html' : `uk${path}.html`, html]),
    ['uk-words.js', ukWordsFile([...here.keys()])],
  ]);
  const domains = exam.domains.map((d) => ({ ...d, book: (areas[d.id] || []).map(({ label, page, href }) => ({ label, page, href })) }));
  files.set('exam.json', JSON.stringify({ domains, questions: exam.questions }));
  files.set('uk/exam.json', JSON.stringify({ domains, questions: ukQuestions(exam.questions) }));
  // Cloudflare answers a wrong address with the nearest 404.html, so /uk/anything gets the Ukrainian one.
  files.set('404.html', withLanguages(site.notFound(), '/404', 'en', here));
  files.set('uk/404.html', withLanguages(lost, '/', 'uk', new Set()));
  files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...pages.keys(), ...[...here.keys()].map((p) => (p === '/' ? '/uk' : `/uk${p}`))].map((p) => `<url><loc>${site.SITE}${p}</loc></url>`).join('')}</urlset>\n`);
  files.set('robots.txt', `User-agent: *\nAllow: /llms.txt\nDisallow: /*?\nDisallow: /api/\nDisallow: /auth/\n\nSitemap: ${site.SITE}/sitemap.xml\n`);
  files.set('llms.txt', LLMS(courses, paths, guides(courses)));
  files.set('.well-known/security.txt', SECURITY_TXT);
  files.set('favicon.svg', ICON_SVG);
  files.set('favicon.ico', Buffer.from(FAVICON_ICO_BASE64, 'base64'));
  files.set('apple-touch-icon.png', Buffer.from(TOUCH_PNG_BASE64, 'base64'));
  // One privacy notice for every Flisk site (flisk-sh/gel ADR 0023).
  files.set('_redirects', `${REDIRECTS}\n/privacy https://flisk.si/privacy/ 301\n/privacy/ https://flisk.si/privacy/ 301\n`);
  files.set('_headers', `/*\n${Object.entries(SECURITY_HEADERS).map(([k, v]) => `  ${k}: ${v}`).join('\n')}\n`);
  for (const f of readdirSync(at('web'), { recursive: true, withFileTypes: true }).filter((e) => e.isFile())) {
    const path = `${f.parentPath}/${f.name}`;
    files.set(path.slice(path.lastIndexOf('/web/') + 5), readFileSync(path));
  }
  for (const book of ['flisk-handbook', 'flisk-handbook-extended', 'flisk-product-guide']) {
    for (const f of [`${book}.pdf`, `${book}-cover.png`]) files.set(f, readFileSync(at(`docs/handbook/${f}`)));
  }
  return { files, pages, ukrainian, courses, exam, books, areas };
}

if (import.meta.main) {
  const { files, pages, ukrainian } = build();
  if (ukrainian.missing.length) console.warn(`${ukrainian.missing.length} texts have no Ukrainian yet, and stay English:\n  ${ukrainian.missing.join('\n  ')}`);
  rmSync(at('dist'), { recursive: true, force: true });
  for (const [path, body] of files) { const to = at(`dist/${path}`); mkdirSync(dirname(to.pathname), { recursive: true }); writeFileSync(to, body); }
  console.log(`dist: ${pages.size} pages, ${ukrainian.pages.size} in Ukrainian, ${files.size} files`);
}
