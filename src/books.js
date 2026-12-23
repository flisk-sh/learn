// The three books (PDFs in docs/handbook) and the pages that courses, lessons and exam areas point to. Declared in
// content/courses.yaml; the build calls these functions and stops when a page is not in its book (docs/adr/0011).
//
// Page numbers in the YAML are the numbers PRINTED on the pages, the ones in each book's table of contents. The cover
// has no number, so the PDF viewer's own page counter is `cover` pages higher: printed page 7 opens at #page=8.
// A reference is { book, page } and is written once per topic; the link is made here, never typed by hand.
import { esc } from './site.js';

export function checkBooks(books) {
  const seen = new Set();
  for (const b of books) {
    for (const k of ['id', 'title', 'label', 'file', 'who', 'what']) if (!b[k]) throw new Error(`books: ${b.id || '?'} has no ${k}`);
    if (!Number.isInteger(b.pages) || b.pages < 1) throw new Error(`books: ${b.id} needs pages, the number of numbered pages`);
    if (!Number.isInteger(b.cover) || b.cover < 0) throw new Error(`books: ${b.id} needs cover, the number of unnumbered pages before page 1`);
    if (seen.has(b.id)) throw new Error(`books: ${b.id} is listed twice`);
    seen.add(b.id);
  }
  return books;
}

// [{ book: 'extended', page: 7 }] -> [{ book, page, label, href }]. Throws for an unknown book or a page outside it.
export function resolveRefs(refs, books, where) {
  if (refs === undefined || refs === null) return [];
  if (!Array.isArray(refs)) throw new Error(`${where}: book must be a list of { book, page }`);
  return refs.map((r) => {
    const b = books.find((x) => x.id === r?.book);
    if (!b) throw new Error(`${where}: unknown book "${r?.book}" (known: ${books.map((x) => x.id).join(', ')})`);
    if (!Number.isInteger(r.page) || r.page < 1 || r.page > b.pages) throw new Error(`${where}: page ${r.page} is not in ${b.label}, which has pages 1 to ${b.pages}`);
    return { book: b.id, page: r.page, label: b.label, href: `/${b.file}#page=${r.page + b.cover}` };
  });
}

export const refLinks = (refs) => refs.map((r) => `<a href="${esc(r.href)}">${esc(r.label)}, page ${r.page}</a>`).join(' · ');
export const readInBook = (refs) => (refs.length ? `<p class="readin"><b>Read in the handbook:</b> ${refLinks(refs)}</p>` : '');

// The four steps, with the learner's place marked. A step without an address is shown, but not as a link.
export function pathStrip(current, { course = '/#ecosystem', lab = '/labs', exam = '/certification', book = '/books' } = {}) {
  const steps = [['course', 'Course', course], ['lab', 'Lab', lab], ['exam', 'Exam', exam], ['book', 'Book', book]];
  return `<ol class="path" aria-label="Your path: course, lab, exam, book">${steps.map(([id, name, href], i) => {
    const inner = `<b>${i + 1}</b> ${name}`;
    if (id === current) return `<li><a href="${esc(href)}" aria-current="step">${inner}</a></li>`;
    return href ? `<li><a href="${esc(href)}">${inner}</a></li>` : `<li><span class="off" title="This course has no lab yet">${inner}</span></li>`;
  }).join('')}</ol>`;
}
