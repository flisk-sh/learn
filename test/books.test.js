// The path course -> lab -> exam -> book (docs/adr/0011): categories, book references, the /books page, the path strip.
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'bun:test';
import { checkBooks, pathStrip, resolveRefs } from '../src/books.js';
import { build } from '../scripts/build.mjs';
import { home } from '../src/site.js';

const { files, pages, courses, exam, books, areas } = build();
const BOOKS = [{ id: 'extended', title: 'The Extended', label: 'Extended Edition', file: 'x.pdf', cover: 1, pages: 19, who: 'a', what: 'b' }];

describe('book references', () => {
  test('a page is shown as printed, and the link adds the cover', () => {
    const [r] = resolveRefs([{ book: 'extended', page: 7 }], BOOKS, 'test');
    expect(r).toMatchObject({ page: 7, label: 'Extended Edition', href: '/x.pdf#page=8' });
  });
  test('an unknown book, or a page outside the book, stops the build', () => {
    expect(() => resolveRefs([{ book: 'nope', page: 1 }], BOOKS, 'course run')).toThrow(/course run: unknown book "nope"/);
    expect(() => resolveRefs([{ book: 'extended', page: 20 }], BOOKS, 'course run')).toThrow(/page 20 is not in Extended Edition/);
    expect(() => resolveRefs([{ book: 'extended', page: 0 }], BOOKS, 'x')).toThrow();
    expect(() => resolveRefs([{ book: 'extended', page: 1.5 }], BOOKS, 'x')).toThrow();
    expect(() => resolveRefs({ book: 'extended' }, BOOKS, 'x')).toThrow(/must be a list/);
  });
  test('a book needs its numbers, and its id is unique', () => {
    expect(() => checkBooks([{ ...BOOKS[0], pages: undefined }])).toThrow(/pages/);
    expect(() => checkBooks([BOOKS[0], BOOKS[0]])).toThrow(/twice/);
  });
  test('the pages in courses.yaml match the real PDFs', () => {
    for (const b of books) {
      const pdf = readFileSync(new URL(`../docs/handbook/${b.file}`, import.meta.url)).toString('latin1');
      const count = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length;
      expect(count, b.file).toBe(b.pages + b.cover);
    }
  });
});

describe('every course and exam area names its book page', () => {
  test('the five courses and five areas have a link into a PDF with #page=', () => {
    for (const c of courses.filter((x) => x.area)) {
      expect(c.book.length, c.id).toBeGreaterThan(0);
      expect(pages.get(`/courses/${c.id}`)).toContain('Read in the handbook');
      for (const r of c.book) expect(pages.get(`/courses/${c.id}`)).toContain(`href="${r.href}">${r.label}, page ${r.page}</a>`);
    }
    for (const d of exam.domains) expect(areas[d.id].length, d.id).toBeGreaterThan(0);
    expect(JSON.parse(String(files.get('exam.json'))).domains.every((d) => d.book.length > 0 && d.book[0].href.includes('#page='))).toBe(true);
  });
  test('each link opens one PDF page more than the printed page (the cover has no number)', () => {
    const r = courses.find((c) => c.id === 'run').book.find((x) => x.book === 'extended');
    expect(r.href).toBe(`/flisk-handbook-extended.pdf#page=${r.page + 1}`);
    expect(files.has('flisk-handbook-extended.pdf')).toBe(true);
  });
});

describe('/books', () => {
  test('lists the three PDFs, who each is for, and the courses and exam areas they help with', () => {
    const html = pages.get('/books');
    expect(html).toContain('<h1>The handbook books</h1>');
    for (const b of books) {
      expect(html).toContain(`href="/${b.file}"`);
      expect(html).toContain(b.who);
    }
    expect(html).toContain('href="/courses/run"');
    expect(html).toContain('href="/exam#identity"');
    expect(String(files.get('sitemap.xml'))).toContain('/books</loc>');
    expect(String(files.get('llms.txt'))).toContain('/books');
  });
  test('every page of the header has Books, and the header stays short', () => {
    for (const [, html] of pages) expect(/<nav aria-label="Main"[^>]*>(.*?)<\/nav>/s.exec(html)[1].match(/<a /g)).toHaveLength(5);
  });
});

describe('categories', () => {
  test('the home page links each track that has courses, with plain anchors', () => {
    const html = pages.get('/');
    for (const id of ['ecosystem', 'tools', 'ai']) {
      expect(html).toContain(`<a class="c" href="#${id}">`);
      expect(html).toContain(`<section class="s" id="${id}">`);
    }
  });
  test('a track with no courses is not shown', () => {
    const tracks = [{ id: 'full', title: 'Has a course', text: 'a' }, { id: 'empty', title: 'Nothing yet', text: 'b' }];
    const html = home({ tracks, courses: [{ ...courses[0], track: 'full' }], lessonCount: 1, labCount: 1 });
    expect(html).toContain('href="#full"');
    expect(html).not.toContain('Nothing yet');
    expect(html).not.toContain('href="#empty"');
  });
});

describe('the path strip', () => {
  test('marks where the learner is, and has all four kinds of page, with no numbers', () => {
    const html = pathStrip('exam');
    expect(html.match(/<li>/g)).toHaveLength(4);
    expect(html).toContain('aria-current="true">Exam</a>');
    expect(html).not.toMatch(/\d<\/b>/);
    expect(html.match(/aria-current/g)).toHaveLength(1);
  });
  test('a step with no address is not a link', () => {
    expect(pathStrip('course', { lab: '' })).toContain('<span class="off"');
  });
  test('a course that is not in the exam has no Exam', () => {
    expect(pages.get('/courses/cloudflare')).not.toContain('>Exam</a></li>');
    expect(pages.get('/courses/run')).toContain('>Exam</a></li>');
  });
  test('is on course, lesson, exam and certification pages, not on a lab', () => {
    const lessonPath = [...pages.keys()].find((p) => /^\/courses\/run\/./.test(p));
    for (const p of ['/courses/run', lessonPath, '/exam', '/certification', '/books']) expect(pages.get(p), p).toContain('class="path"');
    expect(pages.get('/labs/01-installed')).not.toContain('class="path"');
    expect(pages.get('/courses/run')).toContain('href="/exam#run"');
  });
});

describe('the exam result', () => {
  test('links a weak area to its course and to its book pages', () => {
    const js = String(files.get('app.js'));
    expect(js).toContain('for (const b of d.book || [])');
    expect(js).toContain('book: books[id]');
  });
});
