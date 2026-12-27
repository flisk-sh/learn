// The drawing of the certificate (ADR 22, part 7): what stands on it, that every name fits, and that a name cannot break out of the text.
import { describe, expect, test } from 'bun:test';
import { CERTIFICATES } from '../src/certificate-kinds.js';
import { badge, ems, fit, post, sheet } from '../web/certificate-art.js';
import { EXAM_SIZE, RULES } from '../src/exam.js';
import { EXAM, fontsFor, LOOK, sampleSheet } from '../web/certificate.js';
import { qrModules } from '../web/qr.js';

const url = 'https://badges.flisk.si/learn/K7QF3M9XH2TD/';
const facts = { login: 'ada-example', title: 'Node.js and React on Flisk', date: 'December 24, 2026', code: 'K7QF3M9XH2TD', url, qr: qrModules(url), ...LOOK['node-react'].en };
const texts = (svg) => [...svg.matchAll(/<text [^>]*font-size="([\d.]+)"[^>]*>([^<]*)<\/text>/g)].map(([, size, text]) => ({ size: Number(size), text }));
const sizeOf = (svg, text) => texts(svg).find((t) => t.text === text)?.size;

describe('what stands on it', () => {
  test('the sheet: the name, the account, the date, the code, the address, and how it was checked', () => {
    const all = texts(sheet({ ...facts, name: 'Ada Example' })).map((t) => t.text);
    for (const must of ['Ada Example', 'github.com/ada-example', facts.title, `Course topics: ${facts.skills}`, facts.date, facts.code, 'Verify: badges.flisk.si/learn/K7QF3M9XH2TD/',
      'Checked automatically on the live app. The work was not supervised.', 'PROJECT CHECKED', 'COURSE CERTIFICATE', 'This is a course certificate. The Flisk certification is a separate exam, Flisk Foundations.']) expect(all).toContain(must);
  });
  test('the picture for a post has the account under every name too', () => {
    const all = texts(post({ ...facts, name: 'Ada Example' })).map((t) => t.text);
    for (const must of ['Ada Example', 'github.com/ada-example', facts.title, facts.date, facts.code]) expect(all).toContain(must);
  });
  test('a screen reader gets the account with the name, because nobody checked the name', () => {
    for (const draw of [sheet, post]) expect(draw({ ...facts, name: 'Ada Example' })).toContain('role="img" aria-label="Course certificate: Ada Example, Node.js and React on Flisk, December 24, 2026, code K7QF3M9XH2TD, github.com/ada-example"');
  });
  test('without a name the GitHub login stands there', () => {
    for (const draw of [sheet, post]) for (const name of ['', undefined]) expect(texts(draw({ ...facts, name })).map((t) => t.text)).toContain('ada-example');
  });
  test('every certificate that Learn gives has its words', () => {
    for (const kind of Object.keys(CERTIFICATES)) for (const lang of ['en', 'uk']) { const look = LOOK[kind][lang]; expect(look.skills).toBeString(); expect(badge(look.badge)).toContain(look.badge.ribbon); }
  });
  test('a certificate for labs says how many steps were checked, and how many were not (ADR 31)', () => {
    const labs = { ...facts, ...LOOK.knowledge.en, name: 'Ada Example', work: 'labs' }, words = (draw, c) => texts(draw(c)).map((t) => t.text);
    expect(words(sheet, { ...labs, checked: 10, own: 10 })).toContain('10 of 20 lab steps were checked by a command. The other 10 were not checked. The work was not supervised.');
    expect(words(sheet, { ...labs, checked: 19, own: 0 })).toContain('All 19 lab steps were checked by a command. The work was not supervised.');
    expect(words(post, { ...labs, checked: 10, own: 10 })).toContain('passed 10 of 20 lab steps, each checked by a command');
    expect(words(sheet, { ...labs, ...LOOK.knowledge.uk, lang: 'uk', checked: 10, own: 10 })).toContain('Кроків лаб перевірено командою: 10 з 20. Не перевірено: 10. Робота виконувалася без нагляду.');
    for (const draw of [sheet, post]) expect(words(draw, { ...labs, checked: 10, own: 10 }).join()).not.toMatch(/live app|full-stack/);
  });
  test('no certificate of a course uses the words of the exam, or its gold (ADR 30)', () => {
    for (const kind of Object.keys(CERTIFICATES)) for (const lang of ['en', 'uk']) for (const draw of [sheet, post]) {
      const svg = draw({ ...facts, ...LOOK[kind][lang], lang, name: 'Ada', ...(CERTIFICATES[kind].work === 'labs' && { work: 'labs', checked: 3, own: 3 }) });
      expect(texts(svg).filter((t) => !/^(This is a course certificate|Це сертифікат курсу)/.test(t.text)).map((t) => t.text).join('\n')).not.toMatch(/\bexams?\b|certifi(ed|cation)|іспит|сертифікаці/i);
      expect(svg).not.toMatch(/#c9a227|#f6e3a1/);
    }
  });
  test('the certification is gold, and says the pass mark, the end date and never a score (ADR 30)', () => {
    for (const lang of ['en', 'uk']) for (const draw of [sheet, post]) {
      const svg = draw({ ...facts, ...LOOK.foundations[lang], ...EXAM, lang, name: 'Ada', until: 'December 24, 2027' });
      expect(svg).toContain('#c9a227');
      expect(texts(svg).map((t) => t.text)).toContain('December 24, 2027');
      expect(svg).not.toMatch(/course certificate|сертифікат курсу/i);
    }
    expect(sheet({ ...facts, ...LOOK.foundations.en, ...EXAM, until: 'x' })).toContain('Exam: 40 questions from a private set, pass mark 70%.');
    expect([EXAM.asked, EXAM.mark]).toEqual([EXAM_SIZE, RULES.pass * 100]);
  });
  test('text is text: nothing in it becomes a tag', () => {
    const bad = '"><script>&\'';
    for (const svg of [sheet({ ...facts, name: bad, login: bad, title: bad }), post({ ...facts, name: bad }), badge({ lines: [bad], ribbon: bad })]) {
      expect(svg).not.toContain('<script');
      expect(svg).toContain('&quot;&gt;&lt;script&gt;&amp;&#39;');
    }
  });
  test('the sheet, the picture and the badge can stand on one page: no id is used twice', () => {
    const ids = [sheet(facts), post(facts), badge(facts.badge)].flatMap((svg) => [...svg.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('in Ukrainian (ADR 25)', () => {
  const uk = { ...facts, ...LOOK['node-react'].uk, lang: 'uk', date: '24 грудня 2026 р.', name: 'Ада Приклад' };
  test('only names, addresses and the names of tools stay in Latin letters', () => {
    const names = /learn\.flisk\.si|github(?:\.com\/ada-example)?|badges\.flisk\.si\/learn\/\w+\/|K7QF3M9XH2TD|Node\.js|JS|Express|React|REST API|Flisk|Learn|Foundations|flisk\.si/gi;
    for (const draw of [sheet, post]) for (const { text } of texts(draw(uk))) expect(text.replace(names, '')).not.toMatch(/[A-Za-z]{2}/);
  });
  test('it has the same facts as the English one', () => {
    for (const draw of [sheet, post]) { const all = texts(draw(uk)).map((t) => t.text).join('\n'); for (const must of [uk.name, 'github.com/ada-example', uk.title, uk.date, uk.code]) expect(all).toContain(must); }
  });
  test('a certificate without a language is the English one, so older callers get what they had', () => {
    expect(sheet({ ...facts, lang: 'en' })).toBe(sheet(facts));
  });
});

describe('every name fits', () => {
  test('a short name has the full size, and a long one gets smaller', () => {
    expect(sizeOf(sheet({ ...facts, name: 'Ada Example' }), 'Ada Example')).toBe(168);
    expect(sizeOf(post({ ...facts, name: 'Ada Example' }), 'Ada Example')).toBe(70);
    const long = 'Олександра Христофоренко-Кучеренко', size = sizeOf(sheet({ ...facts, name: long }), long);
    expect(size).toBeGreaterThan(75);
    expect(size).toBeLessThan(168);
  });
  // The widest in Flisk Sans or Arial, measured in Chrome (2026-12-24) in parts of the font size.
  test('no letter is counted smaller than it is', () => {
    const measured = { W: 1, M: 0.92, m: 0.89, w: 0.78, i: 0.28, a: 0.56, Q: 0.78, Ж: 1.08, Щ: 1.04, Ш: 1.02, Ю: 1.01, Ы: 0.99, М: 0.92, щ: 0.9, ж: 0.84, м: 0.74, ъ: 0.73, Ø: 0.78, ơ: 0.72, Ư: 0.88, ľ: 0.42, ď: 0.72, Æ: 1, Ǆ: 1.34, Ѡ: 1.34, Ω: 0.75, 漢: 1, あ: 1.02, 한: 1, ش: 1.22, ש: 0.81, औ: 1.03, ஔ: 1.69 };
    for (const [letter, width] of Object.entries(measured)) expect([letter, ems(letter) >= width]).toEqual([letter, true]);
    expect(ems('한')).toBeLessThan(1.2); // one letter, not its three parts
    expect(ems('é')).toBeLessThan(0.8);
  });
  test('60 of the widest letters, and a GitHub name of 39', () => {
    for (const letter of ['W', 'Ж', '漢', 'ஔ']) {
      const name = letter.repeat(60);
      expect(sizeOf(sheet({ ...facts, name }), name) * ems(name)).toBeLessThanOrEqual(1690);
      expect(sizeOf(post({ ...facts, name }), name) * ems(name)).toBeLessThanOrEqual(704);
    }
    const address = `github.com/${'m'.repeat(39)}`;
    expect(sizeOf(sheet({ ...facts, login: 'm'.repeat(39) }), address) * ems(address)).toBeLessThanOrEqual(1340);
    expect(sizeOf(post({ ...facts, login: 'm'.repeat(39) }), address) * ems(address)).toBeLessThanOrEqual(580);
    expect(fit('ab', 1000, 40)).toBe(40);
  });
});

test('a picture loads only the font files that its text needs', () => {
  expect(fontsFor('Ada Example')).toEqual(['flisk-sans-latin', 'flisk-code-latin']);
  expect(fontsFor('Олександра Приклад')).toEqual(['flisk-sans-latin', 'flisk-sans-cyrillic', 'flisk-code-latin']);
  expect(fontsFor('Zoë Nowak-Dąbrowska')).toContain('flisk-sans-latin-ext');
  expect(fontsFor('Nguyễn')).toContain('flisk-sans-vietnamese');
});

test('only the certification has an end date: a sample of a course does not show one', () => {
  for (const [kind, { en }] of Object.entries(LOOK)) {
    const all = texts(sampleSheet(kind, { lang: 'en', date: 'December 27, 2026', until: 'December 27, 2027', url, id: 's', ...(CERTIFICATES[kind]?.work === 'test' && { work: 'test', asked: 10, pass: 8 }) })).map((t) => t.text);
    expect(all, kind).toContain(en.title);
    expect(all, kind).not.toContain('undefined');
    expect(all.includes('December 27, 2027'), kind).toBe(kind === 'foundations');
  }
});
