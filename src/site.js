// The pages of learn.flisk.si, built once into static files (scripts/build.mjs). Nothing here runs in the Worker, so
// reading, the labs and the practice exam stay up when the shared daily request limit is used up. What depends on the
// visitor (sign-in, progress, the computer) is added in the browser by web/app.js.
import { MODEL_SECONDS, isSelfStep, secondsFor, spoken } from './lab-steps.js';
import { CERTIFICATES } from './certificate-kinds.js';
import { TEST } from './course-test.js';
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const SITE = 'https://learn.flisk.si';

// Providers a learner can connect here with one key. Fleet keeps the key; this site never stores it.
export const PROVIDERS = [
  { id: 'e2b', label: 'E2B', url: 'https://e2b.dev/dashboard', note: 'Free credit.' },
  { id: 'daytona', label: 'Daytona', url: 'https://app.daytona.io/dashboard/keys', note: 'Free credit.' },
  { id: 'upstash', label: 'Upstash Box', url: 'https://console.upstash.com', note: 'Free plan.' },
  { id: 'isorun', label: 'Isorun', url: 'https://app.isorun.ai', note: 'Free credit.' },
];
import { pathStrip, readInBook, refLinks } from './books.js';
// Practice on Platform is started there, by the person (flisk-sh/connectors ADR 0151). Learn only points to it.
export const PRACTICE_URL = 'https://platform.flisk.si/practice';
const SIGN_IN = '/auth/start?utm_source=learn&utm_medium=cta&utm_campaign=free-key';
const NAV = [['/', 'Courses'], ['/labs', 'Labs'], ['/certification', 'Exam'], ['/books', 'Books'], ['/ask', 'Ask']];
const icon = (name, cls = 'ic') => `<img class="${cls}" src="/assets/icons/${name}.svg" alt="" width="36" height="36">`;
const level = (l) => ({ beginner: 'Basic', intermediate: 'Medium', advanced: 'Advanced' })[l] || l;
export const time = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} hr${min % 60 ? ` ${min % 60} min` : ''}`);
// A check may end with `exit 3`. In the learner's own terminal that would close the window, so the page shows it in ( ), a shell of its own.
export const shownCommand = (cmd) => (/\bexit \d/.test(cmd) ? `(${cmd})` : cmd);
// Text between these two is never looked up for a translation (scripts/uk.mjs, which also takes them out of every page).
export const AS_IS = ['<!--as-is-->', '<!--/as-is-->'];
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function layout({ path, title, description, body, nav = '', robots = '', picture = { file: '/og.png', alt: 'Flisk Learn: courses, labs and an exam' } }) {
  const url = `${SITE}${path === '/' ? '/' : path}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#04120A">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${robots ? `<meta name="robots" content="${robots}">` : `<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:url" content="${esc(url)}"><meta property="og:description" content="${esc(description)}"><meta property="og:site_name" content="Flisk Learn"><meta property="og:image" content="${SITE}${picture.file}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(picture.alt)}"><meta name="twitter:card" content="summary_large_image">`}
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=1">
<link rel="stylesheet" href="/fonts/fonts-9eff8e87.css" data-flisk-bar-font>
<link rel="stylesheet" href="/app.css">
<script src="/api/trace.js" defer></script>
<script src="/app.js" defer></script>
<script src="https://flisk.si/assets/bar.js" data-product="Learn" data-icon="learn-ai" data-accent="#22C55E" data-siblings="Cilytics,Ranker" data-text="Learn Flisk with short courses, labs and an exam." defer></script>
<script defer data-domain="learn.flisk.si" src="https://flisk.sh/a.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav"><div class="w"><a class="l" href="/"><img src="/favicon.svg" alt="" width="26" height="26">Flisk Learn</a><nav aria-label="Main">${NAV.map(([href, text]) => `<a href="${href}"${href === nav ? ' aria-current="page"' : ''}>${text}</a>`).join('')}</nav><div class="r" data-account></div></div></header>
<main id="main">${body}</main>
<footer><div class="w"><a href="/flisk-handbook.pdf">The Flisk Handbook (PDF)</a><a href="/flisk-handbook-extended.pdf">Extended Edition (PDF)</a><a href="/flisk-product-guide.pdf">Product Guide (PDF)</a><a href="https://roadmap.flisk.si/">What to learn next</a><a href="https://discord.gg/qMu5Xn8Kaq">Ask a person</a><a href="https://github.com/flisk-sh/learn">Improve this site</a><a href="/teach">Create your course</a><a href="/roadmap">Roadmap</a><a href="https://flisk.si/privacy/">Privacy</a><a href="https://flisk.si/terms/">Terms</a></div></footer>
</body>
</html>
`;
}

const signCardFor = (computer) => `<div class="sign" data-signcard${computer ? '' : ' data-no-computer'}><h3><a href="${SIGN_IN}" data-signin data-flisk-event="sign_in">Get a computer for the labs</a></h3><a class="b p" href="${SIGN_IN}" data-signin data-flisk-event="sign_in">Start free with GitHub</a><p>No card. Free to start. You can read, and take the practice exam, without signing in.</p></div>`;

const signCard = signCardFor(true);

// ---- one course
export const itemPath = (course, item) => (item.lab ? `/labs/${item.lab.id}` : `/courses/${course.id}/${item.slug}`);
// What the browser keeps as finished: a lesson by its name, a lab by its number of passed steps.
const itemKey = (course, item) => (item.lab ? `lab:${item.lab.id}:${item.lab.steps.length}` : `${course.id}/${item.slug}`);
const itemsOf = (course) => course.chapters.flatMap((c) => c.items);
// The steps that Flisk Analytics counts, only for a course that ends in an app of the learner's own. Its list shows ten names, so there are few, and each says which course.
const stepOf = (course, step) => (step && CERTIFICATES[course.id]?.work === 'app' ? ` data-flisk-event="${course.id}.${step}"` : '');
// A course that ends in a test (docs/adr/0032): the test is one more line of the outline, or nobody finds it. #learn-code is the place on the course page where it starts.
const testOf = (course) => (CERTIFICATES[course.id]?.work === 'test' ? { key: `test:${course.id}`, href: `/courses/${course.id}#learn-code`, title: 'Course test', size: count(TEST.asked, 'question') } : null);
const lastLesson = (chapters) => chapters.flatMap((c) => c.items).findLast((i) => !i.lab);
const finishOf = ({ chapters }, item) => (item === lastLesson(chapters) ? 'finish' : item === lastLesson(chapters.slice(0, Math.ceil(chapters.length / 2))) ? 'halfway' : '');
const facts = (course) => {
  const items = itemsOf(course), labs = items.filter((i) => i.lab).length, lessons = items.length - labs;
  return [course.level, time(items.reduce((n, i) => n + i.minutes, 0)), lessons ? count(lessons, 'lesson') : '', labs ? count(labs, 'lab') : '', CERTIFICATES[course.id] ? 'course certificate' : ''].filter(Boolean);
};
const card = (course) => `<a class="c tone-${course.track}" href="/courses/${course.id}" data-progress="${esc(itemsOf(course).map((i) => itemKey(course, i)).join(' '))}"><span class="cover">${icon(course.icon, 'art')}<span class="lvl">${esc(course.level)}</span></span><h3>${esc(course.title)}</h3><div class="m">${facts(course).slice(1).join(' · ')}</div><p>${esc(course.text)}</p><div class="meter" hidden><i></i></div><span class="m" data-count hidden></span></a>`;
const testRow = (course, t = testOf(course)) => (t ? `<div class="c"><h3><span class="n">${course.chapters.length + 1}</span>Your certificate</h3><ul class="items"><li><a href="${t.href}" data-item="${esc(t.key)}"><span class="tick"></span><b>${t.title}</b><span class="kind">${t.size}</span></a></li></ul></div>` : '');
const row = (course, item) => `<li><a href="${itemPath(course, item)}" data-item="${esc(itemKey(course, item))}"><span class="tick"></span><b>${esc(item.title)}</b><span class="kind${item.lab ? ' is-lab' : ''}">${item.lab ? 'Lab · ' : ''}${item.minutes} min</span></a></li>`;

// ---- career paths
const minutesOf = (courses) => courses.reduce((n, c) => n + itemsOf(c).reduce((m, i) => m + i.minutes, 0), 0);
const route = (p) => `<ol class="route">${p.courses.map((c) => `<li>${icon(c.icon)}<a href="/courses/${c.id}">${esc(c.title)}</a></li>`).join('')}</ol>`;
const pathCard = (p) => `<article class="pc pc-${p.id}"><p class="pc-time">${count(p.courses.length, 'course')} · about ${count(Math.round(minutesOf(p.courses) / 60), 'hour')}</p><h3>${esc(p.title)}</h3><p>${esc(p.who)}</p>${route(p)}<p class="get"><b>You walk away with:</b> ${esc(p.outcome)}</p><a class="b white" href="/paths/${p.id}">See this path</a></article>`;
export const pathPage = (p) => layout({
  path: `/paths/${p.id}`, nav: '/', title: `${p.title} | Flisk Learn`, description: `${p.who} ${p.outcome}`,
  body: `<div class="hero"><div class="w"><div><p class="crumb"><a href="/">Courses</a> › Path</p><h1>${esc(p.title)}</h1><p>${esc(p.who)}</p><p><b>You walk away with:</b> ${esc(p.outcome)}</p><div class="go"><a class="b p" href="/courses/${p.courses[0].id}">Start step 1</a></div><div class="tags"><span>${count(p.courses.length, 'course')}</span><span>${time(minutesOf(p.courses))}</span><span>Free</span></div></div>${signCard}</div></div>
${p.ideas ? `<section class="s"><div class="w"><h2>Bring your own trade</h2><div class="cats">${p.ideas.map((i) => `<div class="c">${esc(i)}</div>`).join('')}</div></div></section>` : ''}
<section class="s"><div class="w"><h2>Your steps, in order</h2><div class="grid steps-grid">${p.courses.map(card).join('')}</div></div></section>`,
});

// A track with no courses is not shown anywhere: its courses may arrive in a later change.
export const home = ({ tracks, paths = [], courses, lessonCount, labCount, shown = tracks.filter((t) => courses.some((c) => c.track === t.id)) }) => layout({
  path: '/', nav: '/', title: 'Flisk Learn: courses, labs and a free exam',
  description: 'Learn the Flisk ecosystem and AI engineering: short courses to read, labs that check your work, and a practice exam. Free.',
  body: `<div class="hero"><div class="w"><div><h1>Change your trade. Build your first app.</h1><p>Start with no experience at all. Short lessons, labs that check your work on a real computer, and something you made at the end.</p><div class="go"><a class="b p next-cta" data-next-cta data-continue href="/courses/first-code">Write your first program</a><a class="b white" href="#paths">Choose your path</a></div></div>${signCard}</div></div>
<section class="s" id="paths"><div class="w"><h2>Who are you today?</h2><div class="pcs">${paths.map(pathCard).join('')}</div></div></section>
<section class="s"><div class="w"><nav class="cats" aria-label="Course categories">${shown.map((t) => `<a class="c" href="#${t.id}"><h3>${esc(t.title)}</h3><span class="m">${count(courses.filter((c) => c.track === t.id).length, 'course')}</span></a>`).join('')}</nav></div></section>
<section class="s"><div class="w three"><div><b>1. Read a course</b>${count(lessonCount, 'lesson')}, most under 10 minutes.</div><div><b>2. Do a lab</b>${labCount} labs. A command checks each step, and a step for your own computer is marked by you.</div><div><b>3. Prove it</b>A certificate at the end of each course, a free exam for the Flisk certification, and a practice exam that shows what to study first.</div><div><b>4. Keep the book</b>Each course and exam area names the <a href="/books">handbook page</a> that explains it.</div></div></section>
${shown.map((t) => `<section class="s" id="${t.id}"><div class="w"><div class="row" style="align-items:flex-start"><h2 style="margin-bottom:8px">${esc(t.title)}</h2>${t.id === 'ecosystem' ? '<span class="badge">Prepares you for the exam</span>' : ''}</div><p class="m" style="font-size:16px;margin-bottom:20px">${esc(t.text)}</p><div class="grid">${courses.filter((c) => c.track === t.id).map(card).join('')}</div></div></section>`).join('')}
<section class="s"><div class="w"><div class="c"><h2>Do you teach with cheat sheets?</h2><p>Send us one that you made. We turn it into a course with you, with your name on it.</p><a class="b" href="/teach">Create your course</a></div></div></section>
<section class="s"><div class="w"><h2>The whole ecosystem</h2><div class="map" data-map></div><p class="nomap">The product map needs a wider screen. It is also in <a href="/flisk-handbook.pdf">the handbook</a>.</p></div></section>
<section class="s"><div class="w"><div class="c book"><img src="/flisk-handbook-cover.png" width="380" height="538" alt="Cover of The Flisk Handbook" loading="lazy"><div><h2>The Flisk Handbook</h2><p>The product map, which product to use when, and three designs drawn step by step. A few pages, made to print.</p><a class="b" href="/flisk-handbook.pdf">Open the PDF</a></div></div><div class="c book"><img src="/flisk-handbook-extended-cover.png" width="380" height="538" alt="Cover of The Flisk Handbook, Extended Edition" loading="lazy"><div><h2>The Extended Edition</h2><p>The same subject in 20 pages: a chapter for each exam area, five complete designs, and what each one costs you.</p><a class="b" href="/flisk-handbook-extended.pdf">Open the Extended Edition</a></div></div><div class="c book"><img src="/flisk-product-guide-cover.png" width="380" height="538" alt="Cover of The Flisk Product Guide" loading="lazy"><div><h2>The Flisk Product Guide</h2><p>Every product on its own entry: what it is for, when to use another one, an example, and what it costs. Made to look things up.</p><a class="b" href="/flisk-product-guide.pdf">Open the Product Guide</a></div></div></div></section>`,
});

// The strip on a course or a lesson: this course's first lab, its exam area and its first book page.
const coursePath = (course, current) => {
  const lab = itemsOf(course).find((i) => i.lab);
  return pathStrip(current, { course: `/courses/${course.id}`, lab: lab ? itemPath(course, lab) : '', exam: course.area ? `/exam#${course.area}` : '', book: course.book?.[0]?.href || '/books' });
};
// The end of a course that has a certificate (docs/adr/0022 and 0031). web/app.js fills it in.
const CERTIFICATE_CSS = '<link rel="stylesheet" href="/certificate.css">';
// What the certificate looks like, before anybody has one. web/certificate.js draws it, so it is always the sheet that people really get.
// `steps` are the lab steps of a certificate for labs (docs/adr/0031): how many Learn checks, and how many it cannot see.
const stepsOf = (course) => {
  const all = CERTIFICATES[course.id]?.work === 'labs' ? itemsOf(course).flatMap((i) => i.lab?.steps || []) : [], own = all.filter(isSelfStep).length;
  return { checked: all.length - own, own };
};
const sampleData = (course, { checked, own } = stepsOf(course)) => `data-sample="${esc(course.id)}"${checked ? ` data-checked="${checked}" data-own="${own}"` : ''}${CERTIFICATES[course.id]?.work === 'test' ? ` data-asked="${TEST.asked}" data-pass="${TEST.pass}"` : ''}`;
const sampleSheet = (course) => `<figure class="csample" ${sampleData(course)} hidden><div role="img" aria-label="Sample certificate"></div><figcaption class="m">A sample. Yours has your name, your date and its own number. When you make it public, its QR code opens a page that confirms it.</figcaption></figure>`;
const sampleCard = (course) => (CERTIFICATES[course.id] ? `<div class="c"><h3>Your certificate at the end</h3><a class="csample small" ${sampleData(course)} href="#certificate" hidden><div role="img" aria-label="Sample certificate"></div></a><p style="margin:12px 0 0">${{ app: 'Finish the project and get this.', labs: 'Pass the labs and get this.', test: 'Pass a short test and get this.' }[CERTIFICATES[course.id].work]} Free, for your CV and LinkedIn. <a href="#certificate">How to get it</a></p></div>` : '');
// What a certificate asks for, and what it proves.
const APP_TEXT = {
  ask: 'Finish the app, and Flisk Learn opens it like a visitor and checks it. When every line passes, you get a certificate for your LinkedIn profile. Free, and private until you share it.',
  proves: 'That you, the owner of this GitHub account, control a working app with a Node.js API, a React page, a password, and its own analytics, on the day of the check. Nobody watched you build it, and help from AI was allowed. The certificate says so.',
};
const labsText = ({ checked, own }) => ({
  ask: `Pass the ${checked} lab steps that Flisk Learn checks on the computer beside each lab, and you get a certificate for your LinkedIn profile. Free, and private until you share it.${own ? ` ${count(own, 'more step')} of the labs cannot be checked here. You do not need ${own === 1 ? 'it' : 'them'} for the certificate, and it says how many were not checked.` : ''}`,
  proves: `That ${checked} lab steps passed for the owner of this GitHub account, each checked by a command. Nobody watched, and help from AI was allowed. The certificate says that the work was not supervised.`,
});
const TEST_TEXT = {
  ask: `Pass a short test on this course, and you get a certificate for your LinkedIn profile. ${TEST.asked} questions, no clock, and the lessons may stay open. Free, and private until you share it.`,
  proves: `That the owner of this GitHub account gave at least ${TEST.pass} right answers to ${TEST.asked} questions about the course. Nobody watched, and looking things up was allowed. The certificate says so. It does not show how many were right.`,
};
const certificatePanel = (course, { title, repo = '', work } = CERTIFICATES[course.id] || {}) => {
  if (!title) return '';
  const { ask, proves } = work === 'app' ? APP_TEXT : work === 'test' ? TEST_TEXT : labsText(stepsOf(course));
  return `${CERTIFICATE_CSS}<section class="s" id="certificate"><div class="w slim"><div class="c cert" data-certificate="${esc(course.id)}" data-work="${work}" data-repo="${esc(repo)}" data-signin-href="${SIGN_IN}"><p class="k2">Course certificate</p><h2>${esc(title)}</h2>
<p>${ask}</p>
${sampleSheet(course)}<noscript><p><b>The check needs JavaScript.</b></p></noscript><div id="learn-code" data-certificate-state><p class="m">Loading…</p></div>
<details><summary>What it proves</summary><p>${proves}</p><p>It is a course certificate. The Flisk certification is a separate exam, <a href="/certification">Flisk Foundations</a>.</p></details></div></div></section>`;
};
// `note` is for the Ukrainian pages: which part of a page is still in English (docs/adr/0023).
const noteOf = (note) => (note ? `<p class="own">${esc(note)}</p>` : '');
// What comes after a finished course: the next one of each path that it is in. web/app.js shows it when everything is done.
const finishedBox = (course, paths) => {
  const next = paths.flatMap((p) => { const i = p.courses.findIndex((c) => c.id === course.id), to = p.courses[i + 1]; return i >= 0 && to ? [{ p, to }] : []; }).filter((n, i, all) => all.findIndex((x) => x.to.id === n.to.id) === i);
  return `<div class="c finished" data-finished hidden><h2>You finished this course</h2>${next.length ? `<p>Take one of these next:</p><ul>${next.map(({ p, to }) => `<li><a href="/courses/${to.id}">${esc(to.title)}</a> <span class="m">${esc(p.title)}</span></li>`).join('')}</ul>` : '<p>Choose what to learn next.</p>'}<p class="m"><a href="/">See all courses</a></p></div>`;
};
export const coursePage = (course, track, note = '', guides = [], paths = []) => {
  const first = itemsOf(course)[0];
  return layout({
    path: `/courses/${course.id}`, nav: '/', title: `${course.title} | Flisk Learn`, description: course.text, ...(CERTIFICATES[course.id]?.picture && { picture: { file: `/og/${course.id}.png`, alt: CERTIFICATES[course.id].picture } }),
    body: `<div class="hero"><div class="w"><div><p class="crumb"><a href="/">Courses</a> › <a href="/#${track.id}">${esc(track.title)}</a></p><div class="k">Course</div><h1>${esc(course.title)}</h1><p>${esc(course.text)}</p>${coursePath(course, 'course')}<div class="go"><a class="b p" data-continue${stepOf(course, 'start')} href="${itemPath(course, first)}">Start course</a></div><div class="tags">${facts(course).map((f) => `<span>${f}</span>`).join('')}</div></div>${signCardFor(itemsOf(course).some((i) => (i.lab ? !i.lab.steps.every(isSelfStep) : i.computer === 'fleet')))}</div></div>
<section class="s"><div class="w two"><div>
${finishedBox(course, paths)}${course.learn?.length ? `<div class="c"><h3 style="margin-bottom:10px">What you will learn</h3><ul>${course.learn.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
<h2 style="font-size:24px;margin:8px 0 0">Course outline</h2>
${noteOf(note)}${course.chapters.map((ch, i) => `<div class="c"><h3><span class="n">${i + 1}</span>${esc(ch.title)}</h3><ul class="items">${ch.items.map((it) => row(course, it)).join('')}</ul></div>`).join('\n')}
${testRow(course)}</div><div>
${sampleCard(course)}${course.before ? `<div class="c"><h3>Before you start</h3><p style="margin:8px 0 0">${esc(course.before)}</p></div>` : ''}
${course.book?.length ? `<div class="c"><h3>Read in the handbook</h3><p style="margin:8px 0 0">${refLinks(course.book).split(' · ').join('<br>')}</p><p class="m" style="margin:8px 0 0">The page number is the one printed on the page. <a href="/books">About the books</a></p></div>` : ''}
${guides.length ? `<div class="c"><h3>Short answers</h3><p style="margin:8px 0 0">${guides.map((g) => `<a href="/guides/${g.slug}">${esc(g.title)}</a>`).join('<br>')}</p></div>` : ''}
${course.area ? `<div class="c"><h3>Check yourself</h3><p style="margin:8px 0 12px">Answer the practice questions for this course.</p><a class="b sm" href="/exam#${course.area}">Try the questions</a></div>` : ''}
</div></div></section>${certificatePanel(course)}`,
  });
};

const testLink = (course, t = testOf(course)) => (t ? `<h3>Your certificate</h3><a href="${t.href}" data-item="${esc(t.key)}"><span class="tick" style="width:16px;height:16px;margin-top:4px"></span><span>${t.title}</span></a>` : '');
const toc = (course, current) => `<aside class="toc"><a href="/courses/${course.id}" class="toc-course">${esc(course.title)}</a><button type="button" class="sm" data-outline aria-expanded="false">Course outline</button><nav aria-label="Course outline">${course.chapters.map((ch) => `<h3>${esc(ch.title)}</h3>${ch.items.map((it) => `<a href="${itemPath(course, it)}" data-item="${esc(itemKey(course, it))}"${it === current ? ' aria-current="page"' : ''}><span class="tick" style="width:16px;height:16px;margin-top:4px"></span><span>${it.lab ? 'Lab: ' : ''}${esc(it.title)}</span></a>`).join('')}`).join('')}${testLink(course)}</nav></aside>`;
const nextOf = (course, item) => { const all = itemsOf(course); return all[all.indexOf(item) + 1]; };

// The learner's computer from Fleet: the terminal and the editor beside a lab or a lesson. web/app.js makes it work.
// A long path is cut to the folder and the file; the editor shows it in full.
const editButtons = (files) => files.map((f) => `<button type="button" class="tab" data-file="${esc(f)}">Edit ${esc(f.split('/').slice(-2).join('/'))}</button>`).join('');
// One window: a bar with the state, then either the welcome, the key form, or the terminal with its files as tabs.
const computerPanel = ({ what, note, folder, hidden = false, files = [], made = false }) => `<section class="box" data-computer data-state="off" aria-label="Your computer"${hidden ? ' hidden' : ''}><div class="win">
<div class="bar-top"><h2>Your computer</h2><span class="st" data-state-text>off</span><button type="button" class="quiet" data-stop aria-label="Stop the computer" hidden>Stop</button></div>
<div class="hello" data-hello><p class="ps" aria-hidden="true"><i>~</i> <b>$</b> <span class="caret"></span></p>
<p class="lead">A Linux computer, on this page</p>
<p>Run this ${what} on it. It is yours, and it cannot harm your own. Fleet, a service of Flisk, starts it at a provider that you choose.</p>
<div class="row left"><button type="button" class="p" data-open>Open a computer</button><a class="b p" href="${SIGN_IN}" data-signin data-flisk-event="sign_in" hidden>Start free with GitHub</a></div>${files.length ? `<div class="row left">${editButtons(files)}</div>` : ''}</div>
<form class="hello" data-connect hidden><p class="lead">One key, and it starts</p><p>Your computer runs at a provider that you choose. Fleet keeps the key; this site does not.</p>
<label class="field">1. Provider<select name="provider">${PROVIDERS.map((p) => `<option value="${p.id}" data-url="${p.url}">${esc(p.label)} · ${esc(p.note)}</option>`).join('')}</select></label>
<label class="field">2. Key<input name="key" type="password" autocomplete="off" required minlength="8" placeholder="paste it here"></label>
<a data-get-key href="${PROVIDERS[0].url}" target="_blank" rel="noopener">Get a key from ${esc(PROVIDERS[0].label)}</a>
<button class="p">Connect and open</button></form>
<div class="shell" data-shell hidden><div class="tabs"><button type="button" class="tab" data-tab-term aria-pressed="true">Terminal</button>${editButtons(files)}<button type="button" class="tab" data-tab-file aria-pressed="false" hidden></button></div>
<div class="screen" data-screen><pre class="term" data-term tabindex="0" aria-label="Terminal output"></pre>
<form class="line" data-line><label for="command"><i data-folder>${esc(folder)}</i> <b>$</b></label><input id="command" name="command" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Command" placeholder="type a command"></form></div>
<div class="ed" data-editor hidden><p class="ed-task" data-editor-task hidden></p><textarea spellcheck="false" aria-label="File contents"></textarea><div class="row"><span data-editor-name></span><span class="row left"><button type="button" class="quiet" data-close>Close</button><button type="button" class="p sm" data-save>Save to the computer</button></span></div></div></div>
<p class="say" data-say role="status"></p>
<details class="about"><summary>About this computer</summary><p>${note} It stops by itself, usually after an hour. ${made ? 'On the next one, run the first command of this lesson again and repeat your changes.' : 'Files that you save in the editor stay in this browser and come back on the next computer.'}</p></details>
</div></section>`;

const PHONE = '<p class="own on-phone">On a phone? Read it here, and do it later at a computer: you need a terminal for this one.</p>';
const OWN_LESSON = `${PHONE}<p class="own">Run the commands of this lesson on your own computer. The computer that this site can open for you cannot run them.</p>`;

export const lessonPage = (course, item) => {
  const next = nextOf(course, item), exam = testOf(course), fleet = item.computer === 'fleet';
  return layout({
    path: itemPath(course, item), nav: '/', title: `${item.title} | Flisk Learn`, description: item.description,
    body: `<div class="w read${fleet ? ' with-box"' + (item.made ? ' data-made' : '') + ' data-lesson="' + esc(course.id) : ''}">${toc(course, item)}<article class="prose">${coursePath(course, 'course')}${item.icons.length ? `<div class="icons">${item.icons.map((n) => icon(n)).join('')}</div>` : ''}<h1>${esc(item.title)}</h1><p class="m">${item.minutes} min</p>${item.computer === 'own' ? OWN_LESSON : ''}${item.html}
${readInBook(item.book || [])}
<p class="src">Source: ${AS_IS[0]}${item.sources.map(([t, u]) => `<a href="${esc(u)}">${esc(t)}</a>`).join(' · ')}${AS_IS[1]}</p>
<div class="pager"><a class="b p" data-finish="${esc(itemKey(course, item))}"${stepOf(course, finishOf(course, item))} href="${next ? itemPath(course, next) : exam?.href || `/courses/${course.id}`}">${next ? `Done. Next: ${esc(next.title)}` : exam ? 'Done. Take the course test' : 'Done. Finish the course'}</a></div></article>${fleet ? computerPanel({ what: 'lesson', folder: `~/lessons/${course.id}`, files: item.files, made: item.made, note: 'A Linux computer with Node.js. A command may take up to 60 seconds. The folder you go to with cd is kept, and the next lesson of this course starts there.' }) : ''}</div>`,
  });
};

// ---- one question that people search for, answered on one page (docs/adr/0026)
export const guidePage = (guide) => layout({
  path: `/guides/${guide.slug}`, title: `${guide.title} | Flisk Learn`, description: guide.description,
  body: `<div class="w"><article class="prose" style="margin:32px auto">
<h1>${esc(guide.title)}</h1>${guide.html}
<p class="src">Source: ${AS_IS[0]}${guide.sources.map(([t, u]) => `<a href="${esc(u)}">${esc(t)}</a>`).join(' · ')}${AS_IS[1]}</p>
<div class="c"><h3>Build a whole app this way</h3><p style="margin:8px 0 12px">The free course <a href="/courses/${guide.course.id}">${esc(guide.course.title)}</a> goes from an empty repository to a public address, with a password, tests and a certificate.</p><a class="b p" href="/courses/${guide.course.id}">See the course</a></div></article></div>`,
});

// ---- labs
export const labsPage = (courses) => layout({
  path: '/labs', nav: '/labs', title: 'Labs | Flisk Learn', description: 'Hands-on labs for AI engineering and the Flisk CLI. Each step is checked by a command.',
  body: `<div class="hero"><div class="w"><div><h1>Labs</h1><p>Do the work, then press Check. A step passes when its command succeeds on the computer. A step that needs your own computer, such as Docker, you do there and mark yourself; it shows as done by you, not as checked.</p></div>${signCard}</div></div>
<section class="s"><div class="w slim stack" style="gap:24px">${courses.filter((c) => itemsOf(c).some((i) => i.lab)).map((c) => `<div class="c" id="${c.id}"><h3><a href="/courses/${c.id}">${esc(c.title)}</a></h3><ul class="items">${itemsOf(c).filter((i) => i.lab).map((i) => row(c, i)).join('')}</ul></div>`).join('')}</div></section>`,
});

// A step that is only a visit gets a link to press. Its command says the address, for the test of the labs, and is nothing to copy.
const VISIT = /^echo (?:Open (https?:\/\/\S+) )?/;
const stepCommand = (s) => {
  const visit = s.hand && VISIT.exec(s.cmd);
  if (!visit) return `<div class="codebox"><pre><code>${esc(shownCommand(s.show || s.cmd))}</code></pre></div>`;
  return visit[1] ? `<p><a class="b sm" href="${esc(visit[1])}" target="_blank" rel="noopener">Open ${esc(visit[1].replace(/^https?:\/\//, ''))}</a></p>` : '';
};

export const labPage = (course, item) => {
  const { lab } = item, next = nextOf(course, item), nextTest = testOf(course);
  const everyStepOwn = lab.steps.every(isSelfStep);
  // Files of a step on the learner's own computer are named, with no Edit button: that opens a file on the computer beside the lab.
  const ownFiles = (s) => Boolean(lab.project || everyStepOwn || s.runs_on === 'own');
  return layout({
    path: `/labs/${lab.id}`, nav: '/labs', title: `${lab.title} | Flisk Learn`, description: lab.goal,
    body: `<div class="w read${everyStepOwn ? '' : ' with-box'}" data-lab="${esc(lab.id)}" data-most="${spoken(secondsFor(lab))}"${lab.history?.length ? ` data-history="${esc(lab.history.join(' '))}"` : ''}>
${toc(course, item)}<div class="do"><p class="m"><a href="/courses/${course.id}">${esc(course.title)}</a> · Lab · ${esc(level(lab.level))} · ${lab.minutes} min</p><h1 style="font-size:clamp(30px,4vw,40px)">${esc(lab.title)}</h1><p>${esc(lab.goal)}</p>
${lab.platform ? `<div class="c safe" data-safe hidden><b>Try it safely</b><p>Get to know Flisk Platform with projects of your own that are not real, before you work on your client's. Nothing you do there is deployed, public or paid, and it ends by itself. You start it on Platform.</p><a class="b p" href="${PRACTICE_URL}">Try it safely</a></div>` : ''}
${lab.build ? `<p><b>You build:</b> ${esc(lab.build)}</p>` : ''}
${lab.needs.length ? `<p style="margin-bottom:4px"><b>You need:</b></p><ul>${lab.needs.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
${lab.project ? `<p style="margin-top:12px"><b>Work in the folder</b> <code>${esc(lab.project)}</code>, the repository that you made in the first lesson. Run every command there.</p>` : lab.continues ? `<p><b>Start with your files</b> from ${lab.continues.map((id) => `<a href="/labs/${esc(id)}">lab ${esc(id.split('-')[0])}</a>`).join(' and ')}:</p><div class="codebox"><pre><code>${esc(lab.continues.map((id) => `cp -r ../${id}/. .`).join(' && '))}</code></pre></div>` : ''}
${lab.env?.length ? `<div class="c keys"><b>Keys for this lab</b><p>This lab calls a model with your key. The key lives in a .env file in this lab's folder on the computer, and nowhere else. Each lab has its own folder, so each lab needs its own .env. Use a hosted model: free ones are enough. A model on the computer itself works too, but one step can then take ${spoken(MODEL_SECONDS)}.</p><button type="button" class="sm" data-file=".env" data-template="${esc(lab.env.map((n) => `${n}=`).join('\n'))}\n">Edit .env</button></div>` : ''}
${lab.after?.length || lab.continues?.length ? `<p class="before"><b>Do these first:</b> ${[...new Set([...(lab.continues || []), ...(lab.after || [])])].map((id) => `<a href="/labs/${esc(id)}" data-requires="${esc(id)}">lab ${esc(id.split('-')[0])}</a>`).join(', ')}${lab.project ? '. You continue with the same files.' : '. This lab uses their files or what they started on the same computer.'}</p>` : ''}
${everyStepOwn ? `${PHONE}<div class="c own" data-own-lab><b>This lab runs on your own computer</b><p>${lab.project ? 'Your repository is there, and so is the browser that shows your page.' : `It needs ${lab.steps.some((s) => /docker/i.test(s.cmd)) ? 'Docker' : 'tools'} that the computer on this site does not have.`} Copy each command, run it on your own computer, then press "I did this". We do not check these steps, so they show as done by you.</p></div>` : ''}
${lab.steps.some((s) => s.product) ? '<p class="m" data-notice>Stuck on a step? Skip it and keep building. When a step that uses a Flisk product does not work, or you skip it, Flisk gets the product, the lab, the step, the exit code or the button you pressed, and the version of Learn. Never your name, your files or the output. <a href="https://flisk.si/privacy/">Privacy</a></p>\n' : ''}<ol class="steps">${lab.steps.map((s, i) => `
<li class="c" data-step="${esc(s.id)}"${isSelfStep(s) ? ' data-self-step' : ''}><h3><span class="n">${i + 1}</span>${esc(s.task)}</h3>${isSelfStep(s) && !lab.project ? `<p class="own" data-own>${s.runs_on === 'own' ? 'Runs on your own computer, not on the one beside this lab.' : 'You check this one yourself.'}</p>` : ''}${s.explain ? `<p>${esc(s.explain)}</p>` : ''}
${ownFiles(s) && s.files.length ? `<p class="m">You write: ${s.files.map((f) => `<code>${esc(f)}</code>`).join(', ')}</p>` : ''}
${stepCommand(s)}
<p><b>You pass when:</b> ${esc(s.expect)}</p>
<div class="row left">${isSelfStep(s) ? `<button type="button" class="p sm" data-self="${esc(s.id)}" aria-pressed="false">I did this${s.runs_on === 'own' && !s.hand ? ' on my computer' : ''}</button>` : `<button type="button" class="p sm" data-check="${esc(s.id)}">Check step ${i + 1}</button>`}${ownFiles(s) ? '' : s.files.map((f) => `<button type="button" class="sm" data-file="${esc(f)}">${f.endsWith('/') ? 'Add a file to' : 'Edit'} ${esc(f)}</button>`).join('')}</div>
<pre class="out" data-out hidden></pre><p class="verdict" data-verdict role="status" hidden></p><ul class="next" data-hints hidden></ul>
${s.product ? `<div class="prod" data-product><span>This step uses <b>${esc(s.product)}</b>. Stuck?</span><button type="button" class="sm" data-report="failed" data-of="${esc(s.id)}">It did not work</button><button type="button" class="sm" data-report="could-not-try" data-of="${esc(s.id)}">Skip this step</button><span class="m" data-reported role="status"></span></div>` : ''}</li>`).join('')}
</ol>
${item.solution ? `<details class="answer"><summary>Stuck, or finished? Compare with our solution</summary>${item.solution.map(({ name, content }) => `<p class="m"><code>${esc(name)}</code></p><div class="codebox"><pre><code>${esc(content)}</code></pre></div>`).join('')}</details>` : ''}
<p class="src">${lab.docs.length ? `Read more: ${lab.docs.map((d) => `<a href="${esc(d.url)}">${esc(d.label)}</a>`).join(' · ')}<br>` : ''}${lab.solution && !item.solution ? `Stuck, or finished? <a href="https://github.com/flisk-sh/learn/tree/main/solutions/${esc(lab.id)}">Compare with our solution</a>.<br>` : ''}Working on your own computer? Run each command there and compare the result with "You pass when". A step that only the computer beside this lab can check stays unchecked until you open it.</p>
<div class="pager"><a class="b" href="${next ? itemPath(course, next) : nextTest?.href || `/courses/${course.id}`}">${next ? `Next: ${esc(next.title)}` : nextTest ? 'Take the course test' : 'Back to the course'}</a></div></div>
${computerPanel({ what: 'lab', folder: `~/labs/${lab.id}`, hidden: everyStepOwn, note: `Commands run in <code>labs/${esc(lab.id)}</code> for up to ${spoken(secondsFor(lab))}. Each one starts a new shell, so put keys in a <code>.env</code> file there.` })}</div>`,
  });
};

// ---- exam
// The certification that a pass gives (docs/adr/0030), before anybody has one. web/certificate.js draws it.
const sampleBadge = `<div class="bsample" id="badge" data-badge-sample><h2>Your certification when you pass</h2><figure class="csample" data-sample="foundations" hidden><div role="img" aria-label="Sample certificate"></div></figure><p class="m">Pass the exam, and this is yours for 12 months: a sheet to print, a picture for a post, and a page that anyone can check. It shows your name, your dates and the pass mark, and never your score. Only you see it until you press Make public.</p></div>`;
// Every course certificate, beside the exam and never mixed with it (docs/adr/0030): their names at the top, and under the exam a card for each, with its silver badge and how you get it.
const HOW = { app: 'Finish the course project', labs: 'Pass the labs of the course', test: 'Pass a short course test' };
const certificateCard = (course, { title, work } = CERTIFICATES[course.id]) => `<a class="c" href="/courses/${course.id}#certificate"><span class="cbadge" data-badge="${esc(course.id)}" aria-hidden="true"></span><span class="k2">Course certificate</span><h3>${esc(title)}</h3><p>${HOW[work]}</p></a>`;
const withCertificate = (courses) => courses.filter((c) => CERTIFICATES[c.id]);
const courseCertificates = (courses) => `<section class="s" id="course-certificates"><div class="w"><h2>Course certificates</h2><p class="lead">Every course has a certificate of its own, in silver. It says that you finished that one course, and it never ends. The Flisk Foundations certification above is the only one in gold, and only the exam gives it.</p><div class="grid">${withCertificate(courses).map((c) => certificateCard(c)).join('')}</div></div></section>`;
export const certPage = (exam, courses) => layout({
  path: '/certification', nav: '/certification', title: 'Certificates and the Flisk Foundations exam | Flisk Learn', description: 'What the Flisk Foundations exam covers, a practice exam you can take now, and the certificate of each course.',
  body: `${CERTIFICATE_CSS}<div class="hero"><div class="w awards"><div class="intro"><h1>Certificates</h1>${pathStrip('exam')}</div>
<div class="award gold"><p class="k">Certification</p><h2><span class="hx" aria-hidden="true"></span>${esc(exam.exam)}</h2><p>Show that you know which Flisk product does what, and how to change one safely.</p><div class="go"><a class="b p" href="/exam/foundations">Take the exam</a><a class="b white" href="/exam">Practise first</a></div><div class="tags"><span>40 questions</span><span>60 minutes</span><span>Pass at 70%</span><span>Free</span><span>A certificate for LinkedIn</span></div><p class="more">The practice exam needs no sign-in. It shows your weak areas and the course for each one.</p></div>
<div class="award"><p class="k">Course certificates</p><h2>One for each course</h2><ul>${withCertificate(courses).map((c) => `<li><a href="/courses/${c.id}#certificate"><span class="hx" aria-hidden="true"></span>${esc(CERTIFICATES[c.id].title)}</a></li>`).join('')}</ul><p class="more"><a href="#course-certificates">See the certificates of the courses</a></p></div></div></div>
<section class="s"><div class="w slim">${sampleBadge}<h2>What is in it</h2><div class="c">${exam.domains.map((d) => `<div class="row"><a href="/courses/${d.id}"><b>${esc(d.title)}</b></a><span>${d.weight}%</span></div><div class="bar"><i style="width:${Math.round(d.weight / 30 * 100)}%"></i></div>`).join('')}</div></div></section>${courseCertificates(courses)}`,
});

export const examPage = (exam) => layout({
  path: '/exam', nav: '/certification', title: 'Practice exam 1 | Flisk Learn', description: `${exam.questions.length} practice questions on the Flisk ecosystem. Every answer is explained.`,
  body: `<section class="s"><div class="w slim" data-exam><h1>Practice exam 1</h1>${pathStrip('exam')}<p>${exam.questions.length} questions across five areas. No sign-in, and your answers stay in this browser.</p><p>This one is only for practice and gives no certification. <a href="/certification#badge">The real exam gives you one</a>.</p><noscript><p><b>The practice exam needs JavaScript.</b></p></noscript><div class="grid" style="margin:24px 0"><article class="c"><h3>Review</h3><p>See why after each answer. No clock.</p><button class="p" data-mode="review">Start review</button></article><article class="c"><h3>Timed</h3><p>30 minutes. Answers are explained at the end.</p><button data-mode="timed">Start timed</button></article></div><h3>Or one area, in review mode</h3><div class="tabs" style="margin-top:12px">${exam.domains.map((d) => `<button class="sm" data-mode="${d.id}">${esc(d.title)}</button>`).join('')}</div></div></section>`,
});

const RULE_LIST = [
  ['40 questions in 60 minutes', 'The clock keeps running when you close the page. Your answers stay in this browser until you send them.'],
  ['Pass with 28 right answers', 'That is 70%. A question with two right answers counts only when you choose both. A wrong answer costs nothing.'],
  ['Open book', 'You may read the docs. Nobody watches, and your result says so.'],
  ['One try every 3 days', 'The 3 days start when you press Start. The next exam has other questions.'],
];
export const realExamPage = (note = '') => layout({
  path: '/exam/foundations', nav: '/certification', title: 'Take the Flisk Foundations exam | Flisk Learn', description: 'The Flisk Foundations exam: 40 questions, 60 minutes, pass at 70%. Free, with a GitHub sign-in.',
  body: `${CERTIFICATE_CSS}<section class="s"><div class="w slim" data-foundations data-signin-href="${SIGN_IN}"><h1>Flisk Foundations exam</h1><p>Show that you know which Flisk product does what, and how to change one safely.</p>${noteOf(note)}<noscript><p><b>The exam needs JavaScript.</b></p></noscript><div data-exam-state aria-live="polite"><p class="m">Loading…</p></div>${sampleBadge}<h2 style="font-size:24px;margin:32px 0 12px">Before you start</h2><div class="c"><ul class="rules">${RULE_LIST.map(([a, b]) => `<li><b>${a}.</b> ${b}</li>`).join('')}</ul></div><p class="m" style="margin-top:16px">We keep your GitHub name, the date and your score for each area. You can delete them here. <a href="https://flisk.si/privacy/">Privacy</a></p></div></section>`,
});

// ---- books
export const booksPage = ({ books, courses, exam, areas }) => {
  const uses = (b) => ({
    courses: courses.filter((c) => c.book?.some((r) => r.book === b.id)),
    areas: exam.domains.filter((d) => (areas[d.id] || []).some((r) => r.book === b.id)),
  });
  const pageOf = (refs, b) => refs.filter((r) => r.book === b.id).map((r) => r.page).join(', ');
  return layout({
    path: '/books', nav: '/books', title: 'The handbook books | Flisk Learn', description: 'Three PDF books about the Flisk ecosystem: who each one is for, and which courses and exam areas it helps with.',
    body: `<div class="hero"><div class="w"><div><div class="k">Book</div><h1>The handbook books</h1><p>The last step of the path. The courses and the exam point to the exact page that explains each topic, so you can read it when you need it.</p>${pathStrip('book')}</div><div class="sign"><h3>Which page?</h3><p style="margin:8px 0 0">Page numbers on this site are the ones printed on the pages, as in each book's contents. The cover has no number, so a PDF viewer counts one more. Our links open the right page either way.</p></div></div></div>
<section class="s"><div class="w">${books.map((b) => { const u = uses(b); return `<div class="c book" id="${b.id}"><img src="/${b.file.replace(/\.pdf$/, '')}-cover.png" width="380" height="538" alt="Cover of ${esc(b.title)}" loading="lazy"><div><h2>${esc(b.title)}</h2><p><b>For:</b> ${esc(b.who)}</p><p>${esc(b.what)}</p><p class="m">${b.pages} numbered pages</p><div class="go"><a class="b p" href="/${b.file}">Open the PDF</a></div>
${u.courses.length ? `<h3 style="margin-top:20px">Courses it helps with</h3><ul>${u.courses.map((c) => `<li><a href="/courses/${c.id}">${esc(c.title)}</a> <span class="m">page ${pageOf(c.book, b)}</span></li>`).join('')}</ul>` : ''}
${u.areas.length ? `<h3 style="margin-top:16px">Exam areas it helps with</h3><ul>${u.areas.map((d) => `<li><a href="/exam#${d.id}">${esc(d.title)}</a> <span class="m">page ${pageOf(areas[d.id], b)}</span></li>`).join('')}</ul>` : ''}</div></div>`; }).join('')}</div></section>`,
  });
};

// ---- ask
const EXAMPLES = ['How do I add a backend service?', 'What is service.json?', 'How do I run database migrations?', 'How do I see why a service is unhealthy?'];
export const askPage = (note = '') => layout({
  path: '/ask', nav: '/ask', title: 'Ask the Flisk docs | Flisk Learn', description: 'Ask a question about Flisk and get an answer from the docs, with the pages named.',
  body: `<section class="s"><div class="w slim ask"><h1>Ask the docs</h1><p>You get an answer from the Flisk docs, with the pages it came from.</p>${noteOf(note)}<div class="thread" data-thread aria-live="polite"></div><form class="stack" data-ask><textarea name="q" autofocus maxlength="400" aria-label="Your question" placeholder="How do I add a backend service?"></textarea><div><button class="p">Ask</button> <button type="button" class="mic" data-voice-mic aria-label="Talk" hidden><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button></div></form><script src="/voice-mic.js" defer></script><div class="tabs" style="margin-top:24px">${EXAMPLES.map((q) => `<button type="button" class="sm" data-example>${esc(q)}</button>`).join('')}</div></div></section>`,
});

export const roadmapPage = (html) => layout({ path: '/roadmap', title: 'Roadmap | Flisk Learn', description: 'What Flisk Learn builds next, scored by impact, confidence and ease, with the evidence for each line.', body: `<section class="s"><div class="w"><article class="prose wide">${html}</article></div></section>` });
export const privacyPage = (html) => layout({ path: '/privacy', title: 'Privacy | Flisk Learn', description: 'What Flisk Learn keeps in your browser and on a server, and which other services a page loads.', body: `<section class="s"><div class="w slim"><article class="prose">${html}</article></div></section>` });
// Courses by other people (docs/adr/0033). Nothing is uploaded here: a person writes to us, in public, and we answer.
const COURSE_IDEA = `https://github.com/flisk-sh/learn/issues/new?title=${encodeURIComponent('Course idea: ')}&body=${encodeURIComponent('Link to a cheat sheet that you made:\n\nWhat a learner can do after your course:\n')}`;
export const teachPage = () => layout({
  path: '/teach', title: 'Create your course | Flisk Learn', description: 'Made a cheat sheet about an IT topic? Flisk Learn turns it into a course with you, with your name on it.',
  body: `<section class="s"><div class="w slim" style="display:grid;gap:16px"><h1>Create your course</h1><p>Made a cheat sheet about an IT topic? Send it to us. We write a first draft of a course from it, and you correct it.</p>
<div class="c"><h2>What you get</h2><ul><li>A draft course made from your sheet</li><li>Practice on a real computer, a test and a certificate for your learners</li><li>Your name and your link at the top of the course</li><li>Your course as files that you can take with you</li></ul></div>
<div class="c"><h2>What you do</h2><ul><li>Send a sheet that you made yourself</li><li>Correct the draft and say yes before it goes live</li><li>Answer when a learner finds a mistake</li></ul></div>
<div class="c"><h2>The terms</h2><ul><li>Send only what you made yourself and are allowed to share.</li><li>You keep the copyright.</li><li>You let Flisk Learn show, translate and correct your course.</li><li>You can take your course down at any time. Certificates that people already have stay valid.</li><li>We may refuse or remove a course. We check every command before it reaches a learner.</li><li>It is free. Nobody pays, and you get no money from it. If that changes, we ask you first.</li><li>Your course is not under the MIT licence of this site\'s code.</li></ul></div>
<p class="m">Learn is new, so we cannot promise you many learners.</p>
<p><a class="b p" href="${COURSE_IDEA}">Send us your sheet</a> <a class="b" href="https://discord.gg/qMu5Xn8Kaq">Send it on Discord</a></p><p class="m">GitHub and Discord need a free account. Other people can read what you write there.</p></div></section>`,
});
export const notFound = () => layout({ path: '/404', robots: 'noindex', title: 'Page not found | Flisk Learn', description: 'This page does not exist.', body: '<section class="s"><div class="w slim"><h1>Page not found</h1><p>The address may be old, or mistyped.</p><a class="b p" href="/">See all courses</a></div></section>' });
