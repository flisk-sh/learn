// The built site: every page and file of dist/, made in memory by scripts/build.mjs.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'bun:test';
import { items as guideEntries, mapProducts, problems } from '../docs/handbook/products/check.mjs';
import { build } from '../scripts/build.mjs';
import { labsData, labsJson } from '../scripts/labs-data.mjs';
import { CERTIFICATES } from '../src/certificate-kinds.js';
import { LOOK } from '../web/certificate.js';

const { files, pages, ukrainian, courses, exam } = build();
const ukPages = new Map([...ukrainian.pages].map(([path, html]) => [path === '/' ? '/uk' : `/uk${path}`, html]));
const everyPage = new Map([...pages, ...ukPages]);
const SITE = 'https://learn.flisk.si';
const text = (f) => String(files.get(f));
const items = courses.flatMap((c) => c.chapters.flatMap((ch) => ch.items));

describe('content', () => {
  test('src/data/labs.json is up to date (run: bun scripts/labs-data.mjs)', async () => {
    expect(await Bun.file(new URL('../src/data/labs.json', import.meta.url)).text()).toBe(labsJson());
  });
  test('every lab is in exactly one course, and has a page', () => {
    const used = items.filter((i) => i.lab).map((i) => i.lab.id);
    const byName = (a, b) => a.localeCompare(b);
    expect([...used].sort(byName)).toEqual(Object.keys(labsData().labs).sort(byName));
    for (const id of used) expect(pages.has(`/labs/${id}`)).toBe(true);
  });
  test('every lesson has a title, a time, a source and an icon that exists', () => {
    for (const l of items.filter((i) => !i.lab)) {
      expect(l.title).toBeTruthy();
      expect(l.minutes).toBeGreaterThan(0);
      expect(l.sources.length).toBeGreaterThan(0);
      for (const n of l.icons) expect(files.has(`assets/icons/${n}.svg`), n).toBe(true);
    }
    for (const c of courses) expect(files.has(`assets/icons/${c.icon}.svg`), c.icon).toBe(true);
  });
  test('the exam has a course for each area, and enough choices in each question', () => {
    for (const d of exam.domains) expect(courses.some((c) => c.area === d.id && c.id === d.id), d.id).toBe(true);
    expect(exam.domains.reduce((n, d) => n + d.weight, 0)).toBe(100);
    for (const q of exam.questions) {
      expect(exam.domains.some((d) => d.id === q.domain)).toBe(true);
      expect(q.options.length).toBeGreaterThan(q.answers);
      expect(q.why).toBeTruthy();
      expect(q.source).toStartWith('https://');
    }
  });
});

describe('pages', () => {
  test('every link and file on this site exists', () => {
    const redirects = text('_redirects').split('\n').map((l) => l.split(' ')[0]);
    for (const [path, html] of [...everyPage, ['/404', text('404.html')]]) {
      for (const [, to] of html.replace(/<pre>[\s\S]*?<\/pre>/g, '').matchAll(/(?:href|src)="(\/[^"/][^"]*|\/)"/g)) {
        const [clean, id] = to.split('?')[0].split('#');
        if (clean.startsWith('/auth/') || clean === '/api/trace.js') continue; // the Worker answers these
        expect(everyPage.has(clean || '/') || files.has(clean.slice(1)) || redirects.includes(clean), `${path} links to ${to}`).toBe(true);
        if (id && !/^(\/uk)?\/exam$/.test(clean) && !id.startsWith('page=')) expect(everyPage.get(clean || path), `${path} links to ${to}`).toContain(`id="${id}"`);
      }
    }
  });
  test('each page has one h1, a title, a description and its own canonical address', () => {
    const titles = new Set();
    for (const [path, html] of everyPage) {
      expect(html.match(/<h1[ >]/g), path).toHaveLength(1);
      expect(html).toContain(`<link rel="canonical" href="${SITE}${path}">`);
      expect(/<meta name="description" content="([^"]{20,})">/.test(html), path).toBe(true);
      expect(html).toContain('property="og:title"');
      titles.add(`${ukPages.has(path)} ${/<title>(.*?)<\/title>/.exec(html)[1]}`);
    }
    expect(titles.size).toBe(everyPage.size);
  });
  test('each page loads the bar and Flisk Analytics, and has a skip link', () => {
    for (const [, html] of everyPage) {
      expect(html).toContain('<script defer data-domain="learn.flisk.si" src="https://flisk.sh/a.js"></script>');
      expect(html).toContain('src="https://flisk.si/assets/bar.js"');
      expect(html).toContain('<a class="skip" href="#main">');
    }
  });
  test('sign-in uses the standard words and tags', () => {
    expect(pages.get('/')).toContain('href="/auth/start?utm_source=learn&utm_medium=cta&utm_campaign=free-key" data-signin data-flisk-event="sign_in">Start free with GitHub</a>');
    expect(pages.get('/')).toContain('No card. Free to start.');
  });
  test('a lab shows each step with its command, its check and what passes', () => {
    for (const { lab } of items.filter((i) => i.lab)) {
      const html = pages.get(`/labs/${lab.id}`);
      // A step on the learner's own computer has no Check button: it has "I did this" (docs/adr/0010).
      for (const s of lab.steps) expect(html).toContain(s.runs_on === 'own' || s.hand ? `data-self="${s.id}"` : `data-check="${s.id}"`);
      expect(html).toContain('You pass when:');
    }
  });
  test('the real exam and the practice exam are both one press away', () => {
    expect(pages.get('/certification')).toContain('href="/exam/foundations"');
    expect(pages.get('/certification')).toContain('href="/exam"');
  });
  test('the exam pages show the certification before anybody has one, as a sample, and the practice exam says that it gives none', () => {
    for (const path of ['/certification', '/exam/foundations']) {
      expect(pages.get(path), path).toContain('data-sample="foundations"');
      expect(pages.get(path), path).toContain('href="/certificate.css"');
    }
    expect(pages.get('/exam')).not.toContain('data-badge-sample');
    expect(pages.get('/exam')).toContain('gives no certification. <a href="/certification#badge">');
    expect(pages.get('/certification')).toContain('id="badge"');
  });
  test('the certification page lists the certificate of every course, under the exam and in silver (ADR 30)', () => {
    for (const html of [pages.get('/certification'), ukPages.get('/uk/certification')]) {
      const [exam, courses] = html.split('id="course-certificates"');
      expect(exam).toContain('data-sample="foundations"');
      const top = exam.slice(0, exam.indexOf('data-sample="foundations"'));
      for (const id of Object.keys(CERTIFICATES)) expect(top, id).toContain(`/courses/${id}#certificate"`);
      expect([...courses.matchAll(/data-badge="([^"]+)"/g)].map(([, id]) => id).sort()).toEqual(Object.keys(CERTIFICATES).sort());
      for (const id of Object.keys(CERTIFICATES)) {
        expect(courses, id).toContain(`/courses/${id}#certificate"`);
        expect(pages.get(`/courses/${id}`), id).toContain('id="certificate"');
      }
    }
    for (const id of Object.keys(CERTIFICATES)) for (const lang of ['en', 'uk']) expect(LOOK[id][lang].badge.gold, id).toBeUndefined();
  });
  test('the exam page has a file with every question', () => {
    expect(JSON.parse(text('exam.json')).questions).toHaveLength(exam.questions.length);
  });
  test('the browser script is valid JavaScript', () => {
    expect(() => new Function(text('app.js'))).not.toThrow();
  });
});

describe('files', () => {
  test('old addresses are redirected', () => {
    expect(text('_redirects')).toContain('/practice/* /labs/:splat 301');
    expect(text('_redirects')).toContain('/learn /ask 301');
  });
  test('the sitemap lists every page', () => {
    for (const path of pages.keys()) expect(text('sitemap.xml')).toContain(`<loc>${SITE}${path}</loc>`);
    expect(text('sitemap.xml')).not.toContain('404');
  });
  test('robots.txt allows only llms.txt past its rules', () => {
    const robots = text('robots.txt');
    expect([...robots.matchAll(/^Allow: (\S+)$/gm)].map((m) => m[1])).toEqual(['/llms.txt']);
    for (const rule of ['Disallow: /*?', 'Disallow: /api/', 'Disallow: /auth/', `Sitemap: ${SITE}/sitemap.xml`]) expect(robots).toContain(`${rule}\n`);
  });
  test('llms.txt names the site first and links only to pages that exist', () => {
    expect(text('llms.txt')).toStartWith('# Flisk Learn\n');
    for (const [, path] of text('llms.txt').matchAll(/\]\(https:\/\/learn\.flisk\.si(\/[^)]*)\)/g)) expect(pages.has(path), path).toBe(true);
  });
  // The deploy looks for these words on the live site. When a headline changed without them, the deploy of a good site failed.
  test('the words the deploy checks for are on the built pages', () => {
    const deploy = readFileSync(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
    const checks = [...deploy.matchAll(/^ {8}(\/\S*) 200 (.+)$/gm)];
    expect(checks.length).toBeGreaterThan(3);
    for (const [, path, words] of checks) expect(String(pages.get(path)).includes(words), `${path}: ${words}`).toBe(true);
  });
  test('security.txt names the advisories page and is not about to expire', () => {
    const t = text('.well-known/security.txt');
    expect(t).toContain('Contact: https://github.com/flisk-sh/learn/security/advisories/new');
    expect(Date.parse(/^Expires: (\S+)$/m.exec(t)[1])).toBeGreaterThan(Date.now() + 180 * 86400e3);
  });
  test('the touch icon is a 180x180 PNG, and the page not found is not indexed', () => {
    const b = Buffer.from(files.get('apple-touch-icon.png'));
    expect([b.readUInt32BE(16), b.readUInt32BE(20)]).toEqual([180, 180]);
    expect(text('404.html')).toContain('name="robots" content="noindex"');
  });
  test('the handbook and its cover are published', () => {
    expect(Buffer.from(files.get('flisk-handbook.pdf')).toString('latin1', 0, 5)).toBe('%PDF-');
    expect(Buffer.from(files.get('flisk-handbook-cover.png')).toString('latin1', 1, 4)).toBe('PNG');
  });
  test('the extended handbook has 20 pages, is linked beside the short one, and shows only icons that exist', () => {
    expect(Buffer.from(files.get('flisk-handbook-extended.pdf')).toString('latin1')).toMatch(/\/Count 20\n/);
    expect(Buffer.from(files.get('flisk-handbook-extended-cover.png')).toString('latin1', 1, 4)).toBe('PNG');
    for (const href of ['/flisk-handbook.pdf', '/flisk-handbook-extended.pdf']) expect(pages.get('/')).toContain(`href="${href}"`);
    const html = readFileSync(new URL('../docs/handbook/extended/extended.html', import.meta.url), 'utf8');
    expect(html.match(/class="pg/g)).toHaveLength(20);
    const icons = [...html.matchAll(/data-i="([^"]+)"/g)].map((m) => m[1]);
    expect(icons.length).toBeGreaterThan(0);
    for (const icon of icons) expect(files.has(`assets/icons/${icon}.svg`), icon).toBe(true);
  });
  test('the product guide has an entry for every product on the map, and the PDF is the one that was built', () => {
    expect(problems()).toEqual([]);
    expect(guideEntries.length).toBeGreaterThanOrEqual(Object.keys(mapProducts()).length);
    expect(Buffer.from(files.get('flisk-product-guide.pdf')).toString('latin1')).toMatch(/\/Count 28\n/);
    expect(Buffer.from(files.get('flisk-product-guide-cover.png')).toString('latin1', 1, 4)).toBe('PNG');
  });

  test('every book uses the official product icons (ADR 8)', () => {
    const icons = new Set(readdirSync(new URL('../web/assets/icons/', import.meta.url)).map((f) => f.replace('.svg', '')));
    for (const f of ['handbook.html', 'extended/extended.js', 'products/figures.js']) {
      const js = readFileSync(new URL(`../docs/handbook/${f}`, import.meta.url), 'utf8');
      const code = f.endsWith('.html') ? js : `${readFileSync(new URL('../docs/handbook/shared/draw.js', import.meta.url), 'utf8')}\n${js}`;
      const plain = new Set([...code.slice(code.indexOf('const G = {'), code.indexOf('const TINT')).matchAll(/^  (\w+): /gm)].map((m) => m[1]));
      expect(plain.size).toBeGreaterThan(5);
      expect([...plain].filter((k) => icons.has(k))).toEqual([]); // a plain drawing must not stand in for a product
      const used = [...js.matchAll(/\['([\w*-]+)', -?\d+, -?\d+, '/g)].map((m) => m[1]);
      expect(used.length).toBeGreaterThan(5);
      expect(used.filter((k) => !plain.has(k) && !icons.has(k))).toEqual([]);
    }
    for (const p of ['ship', 'login', 'connectors']) expect(icons.has(p)).toBe(true);
  });
  test('the footer links all three books', () => {
    const footer = /<footer>.*<\/footer>/s.exec(pages.get('/'))[0];
    for (const book of ['flisk-handbook', 'flisk-handbook-extended', 'flisk-product-guide']) expect(footer).toContain(`<a href="/${book}.pdf">`);
  });
});

describe('sign-in card', () => {
  test('its heading is a sign-in link, like the button below it', () => {
    const cards = [...pages.values()].map(String).filter((html) => html.includes('data-signcard'));
    expect(cards.length).toBeGreaterThan(0);
    for (const html of cards) {
      const href = html.match(/data-signcard(?: data-no-computer)?><h3><a href="([^"]+)" data-signin data-flisk-event="sign_in">Get a computer for the labs<\/a><\/h3>/)?.[1];
      expect(href).toBeTruthy();
      expect(html).toContain(`<a class="b p" href="${href}" data-signin data-flisk-event="sign_in">`);
    }
  });
});

test('an answer that opens on a click is a real element on the page, open and closed as often', () => {
  let seen = 0;
  for (const [path, page] of pages) {
    const html = String(page), count = (re) => (html.match(re) || []).length;
    expect(html, path).not.toMatch(/&lt;\/?(details|summary)&gt;/);
    seen += count(/<details class="answer">/g);
    expect(count(/<details/g), path).toBe(count(/<\/details>/g));
  }
  expect(seen).toBeGreaterThan(5);
});

// Courses by other people (docs/adr/0033): a person must be able to find the page, and to reach us from it.
test('the home page and every footer lead to the page that asks for courses, in both languages', () => {
  const { pages, ukrainian } = build();
  for (const [path, html] of pages) expect(html, path).toContain('<a href="/teach">Create your course</a>');
  expect(pages.get('/teach')).toContain('https://github.com/flisk-sh/learn/issues/new?title=Course%20idea');
  expect(ukrainian.pages.get('/teach')).toContain('Створи свій курс');
});

test('the page that asks for courses states the terms before anyone sends a sheet, in both languages', () => {
  const { pages, ukrainian } = build();
  const page = pages.get('/teach');
  for (const term of ['You keep the copyright.', 'You can take your course down at any time.', 'you get no money from it', 'is not under the MIT licence']) {
    expect(page, term).toContain(term);
  }
  expect(page.indexOf('The terms')).toBeLessThan(page.indexOf('Send us your sheet'));
  expect(ukrainian.pages.get('/teach')).toContain('Умови');
});
