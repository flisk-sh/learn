// Learn in Ukrainian (docs/adr/0023, 0024): nothing on a Ukrainian page is forgotten, and a translation follows its English text.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'bun:test';
import { build } from '../scripts/build.mjs';
import { allWords, liveWords, mark, ukQuestions, withCode } from '../scripts/uk.mjs';
import { WANTS_UK } from '../src/lang-choice.js';
import { itemPath } from '../src/site.js';
import { hasLatin, translator } from '../web/translate.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const { files, pages, ukrainian, courses } = build();
const SITE = 'https://learn.flisk.si';

describe('nothing is forgotten', () => {
  test('every text on a Ukrainian page has a translation (add it to content/uk/pages.yaml)', () => {
    expect(ukrainian.missing).toEqual([]);
  });
  test('no text is translated twice, because the second one would win without a word', () => {
    for (const f of ['live', 'pages']) {
      const keys = [...read(`content/uk/${f}.yaml`).matchAll(/^("(?:[^"\\]|\\.)*"):/gm)].map(([, k]) => k);
      expect(keys.filter((k, i) => keys.indexOf(k) !== i), f).toEqual([]);
    }
  });
  test('a translation uses only what its English text has', () => {
    for (const [from, to] of Object.entries(allWords())) {
      const has = (from.match(/\{n?\}/g) || []).length;
      for (const [, i] of to.matchAll(/\{(\d)[^}]*\}/g)) expect(Number(i), from).toBeLessThan(has);
    }
  });
  test('no one is asked to be a he or a she, and no em dash stands where Ukrainian has other means', () => {
    const texts = [...Object.values(allWords()), ...readdirSync(new URL('../content/uk/labs', import.meta.url)).map((f) => read(`content/uk/labs/${f}`))];
    for (const t of texts) expect(t).not.toMatch(/(?<!\p{L})[Тт]и (?:не )?\p{L}+(?:в|ла|вся|лася)(?!\p{L})/u);
  });
});

describe('what the page says later is translated too', () => {
  const translate = translator(liveWords());
  // Sentences that the code puts together. Each is written here as a person reads it.
  const joined = [
    'Your 1 saved file is back on the new computer.', 'Your 3 saved files are back on the new computer.', 'Sign in to open a computer for this lab.', 'Sign in to open a computer for this lesson. You can also run the commands on your own.',
    'Fine, keep building: go on with the next step.', 'main.py (new file)', 'main.py (not saved)', 'Not yet (exit 1). You pass when: 401', 'Making your certification public…', 'Making your certificate private…',
    'Never your score, your answers or the questions. You can make it private again at any time.', 'Never your password, your keys or the other settings of your app. You can make it private again at any time.',
    'Your certificate is private. Its page says "withdrawn" when someone opens it. The old copy can stay for a few hours, sometimes longer.', 'Public. Anyone with this address can see the certificate page:',
    'Question 4, answered', 'Question 4 of 40 · Run an app locally', '30 of 40 right. The pass mark is 28.', '4 of 6 done. You can check 1 more time this hour.', '4 of 6 done. You can check 3 more times this hour.',
    'You can check 10 times an hour. You can check again at 14:05.', 'The model did not answer. These are the closest passages in the docs.', 'a-b.app.flisk.si answered 500. The front page must answer 200. The log in Ship says what went wrong.',
    'GET /api/learn answered 404. It must answer 200 with {"code": "…"}, the value of LEARN_CODE.', 'GET /api/jobs did not answer in time. Try again in a minute.', 'A program is missing. Check the steps of this lab in order.',
    'The page does not have the Flisk Analytics tag. Put it inside <head> in index.html, with data-domain="a-b.app.flisk.si", then deploy again.',
  ];
  test.each(joined)('%s', (text) => expect(translate(text)).toMatch(/\p{Script=Cyrillic}/u));
  test('every sentence an answer of the server has as an error', () => {
    const pagesOfTheirOwn = ['bad request', 'not found', 'GET or POST']; // never shown by our pages
    for (const f of ['index', 'exam', 'certificate', 'labs']) for (const [, , said] of read(`src/${f}.js`).matchAll(/\berror: (['"])((?:(?!\1).)+)\1/g)) {
      if (!pagesOfTheirOwn.includes(said) && hasLatin(said) && /^[A-Z].* /.test(said) && !['That code is taken.', 'Say which exam.'].includes(said)) expect([said, translate(said) !== undefined]).toEqual([said, true]);
    }
  });
  test('every sentence that app.js and certificate.js say in one piece', () => {
    const missing = [];
    for (const f of ['app', 'certificate', 'certificate-name']) for (const [, , said] of read(`web/${f}.js`).replace(/^\s*\/\/.*$/gm, '').matchAll(/(['"])((?:(?!\1)[^\\\n])+)\1/g)) {
      if (/^[A-Z][\w’,]* .*[a-z][.?…]$/.test(said) && !joined.some((j) => j.includes(said)) && translate(said) === undefined && !joined.some((j) => j.startsWith(said.slice(0, -1)))) missing.push(said);
    }
    // Two halves of a longer sentence, translated whole in live.yaml.
    expect(missing.filter((m) => !Object.keys(liveWords()).some((k) => k.includes(m)))).toEqual([]);
  });
});

describe('the course in Ukrainian follows the English one', () => {
  const lessons = readdirSync(new URL('../content/uk/lessons', import.meta.url), { recursive: true }).filter((f) => f.endsWith('.md')), labs = readdirSync(new URL('../content/uk/labs', import.meta.url));
  test.each(['node-react', 'first-code', 'claude-projects'])('the whole course %s is translated: every lesson and every lab', (id) => {
    const course = courses.find((c) => c.id === id);
    for (const i of course.chapters.flatMap((c) => c.items)) expect(ukrainian.pages.has(itemPath(course, i)), i.title).toBe(true);
    expect(ukrainian.pages.get(`/courses/${id}`)).not.toContain('позначені EN');
  });
  // A failing name here means: the English text changed. Read what changed, change the Ukrainian, then write the new mark in `of`.
  test.each([...lessons.map((f) => `lessons/${f}`), ...labs.map((f) => `labs/${f}`)])('%s was made from the English text of today', (f) => {
    expect(/^of: "?(\w+)"?$/m.exec(read(`content/uk/${f}`))[1], 'the new mark').toBe(mark(`content/${f}`));
  });
  test('the code to save and the commands are the same in both languages', () => {
    const code = (html) => html.match(/(?<=<pre[^>]*>)[\s\S]*?(?=<\/pre>)/g) || [];
    for (const f of [...lessons, ...labs]) {
      const [path] = [...ukrainian.pages.keys()].filter((p) => p.endsWith(`/${f.split('/').pop().replace(/\.\w+$/, '')}`));
      expect(code(ukrainian.pages.get(path)), path).toEqual(code(pages.get(path)));
    }
  });
  test('a lesson cannot lose, repeat or move a block of code', () => {
    const english = 'a\n```sh\none\n```\nb\n```sh\ntwo\n```\n';
    expect(withCode('а\n<<1>>\nб\n<<2>>\n', english, 'x')).toBe('а\n```sh\none\n```\nб\n```sh\ntwo\n```\n');
    for (const bad of ['<<1>>', '<<2>>\n<<1>>', '<<1>>\n<<1>>\n<<2>>']) expect(() => withCode(bad, english, 'x')).toThrow('once each, in order');
  });
});

describe('the practice exam in Ukrainian asks the same and has the same answers (docs/adr/0029)', () => {
  const english = JSON.parse(String(files.get('exam.json'))), uk = JSON.parse(String(files.get('uk/exam.json')));
  test('it was made from the English questions of today', () => {
    expect(Bun.YAML.parse(read('content/uk/exam/foundations-practice-1.yaml')).of, 'the new mark').toBe(mark('content/exam/foundations-practice-1.json'));
  });
  test('the right answers, their number, the area and the source are those of the English question', () => {
    const facts = (exam) => exam.questions.map(({ id, domain, answers, source, options }) => ({ id, domain, answers, source, options: options.length }));
    expect(facts(uk)).toEqual(facts(english));
    expect(uk.domains).toEqual(english.domains);
  });
  // An option that was swapped, or lost its command, shows here: the names, commands, files and numbers of each text stay in their place.
  const names = (text) => (text.match(/(?<!\w)--?[a-z][a-z-]+|[\w./-]*[./_][\w./-]*\w\/?|\b\d+\b|\b(?:Docker|Tiltfile|Fleet|Ship|Pages|Citable|GPTBot|OpenAI|GEL|NATS|Cloudflare|Discord|OAuth|Python|Doctor|Fix|flisk [a-z]+)\b|\b(?:open|claimed|submitted|accepted)(?=,|$)/g) || []).sort();
  test.each(english.questions.map((q, i) => [q.id, q, uk.questions[i]]))('%s', (_, from, to) => {
    expect(names(to.q)).toEqual(names(from.q));
    from.options.forEach((option, i) => expect(names(to.options[i]), option).toEqual(names(option)));
    for (const text of [to.q, to.why]) expect(text).toMatch(/\p{Script=Cyrillic}/u);
    expect(/\(Обери два\.\)$/.test(to.q), 'says how many to choose').toBe(from.answers === 2);
    for (const text of [to.q, to.why, ...to.options]) expect(text).not.toMatch(/(?<!\p{L})[Тт]и (?:не )?\p{L}+(?:в|ла|вся|лася)(?!\p{L})|—/u);
  });
  test('a translation cannot say which answer is right, or lose an option', () => {
    const one = english.questions.slice(0, 1);
    expect(() => ukQuestions(one)).toThrow('must have the questions');
    const changed = english.questions.map((q, i) => (i ? q : { ...q, options: q.options.slice(1) }));
    expect(() => ukQuestions(changed)).toThrow('3 different options');
  });
});

describe('two languages, one site', () => {
  const ukPath = (p) => (p === '/' ? '/uk' : `/uk${p}`);
  test('a page and its other language name each other, to a person and to a search engine', () => {
    for (const [path, html] of ukrainian.pages) {
      expect(html).toContain('<html lang="uk">');
      expect(html).toContain(`<a data-lang="en" lang="en" hreflang="en" href="${path}" onclick=`);
      expect(pages.get(path)).toContain(`<a data-lang="uk" lang="uk" hreflang="uk" href="${ukPath(path)}" onclick=`);
      for (const one of [html, pages.get(path)]) for (const [code, to] of [['en', path], ['uk', ukPath(path)], ['x-default', path]]) expect(one).toContain(`<link rel="alternate" hreflang="${code}" href="${SITE}${to}">`);
      expect(String(files.get('sitemap.xml'))).toContain(`${SITE}${ukPath(path)}<`);
    }
  });
  test('a page that is only in English leads to the nearest one in Ukrainian, and claims no translation', () => {
    const only = [...pages].filter(([path]) => !ukrainian.pages.has(path));
    expect(only.length).toBeGreaterThan(50);
    for (const [, html] of only) {
      expect(ukrainian.pages.has((/data-lang="uk"[^>]* href="\/uk([^"]*)"/.exec(html)[1]) || '/')).toBe(true);
      expect(html).not.toContain('rel="alternate" hreflang');
    }
  });
  test('a wrong address is answered in the language of its part of the site', () => {
    const en = String(files.get('404.html')), uk = String(files.get('uk/404.html'));
    expect(uk).toContain('<html lang="uk">');
    expect(uk).toContain('<h1>Сторінку не знайдено</h1>');
    expect(uk).toContain('href="/uk">Усі курси</a>');
    expect(uk).toContain('hreflang="en" href="/" onclick=');
    expect(en).toContain('hreflang="uk" href="/uk" onclick=');
    for (const html of [en, uk]) { expect(html).toContain('name="robots" content="noindex"'); expect(html).not.toContain('rel="alternate" hreflang'); }
    expect(ukrainian.pages.has('/404')).toBe(false);
  });
  test('only the first page chooses a language by itself', () => {
    for (const [path, html] of pages) expect(html.includes('location.replace('), path).toBe(path === '/');
  });
  test('one choice for every flisk.si site: the cookie, an older choice here, the browser, English', () => {
    const wants = ({ cookie = '', old = null, languages = ['en-US'] }) => new Function('document', 'localStorage', 'navigator', `return ${WANTS_UK}`)({ cookie }, { getItem: () => old }, { languages });
    expect(wants({ cookie: 'a=1; flisk_lang=uk; b=2', old: '"en"' })).toBe(true);
    expect(wants({ cookie: 'flisk_lang=en', old: '"uk"', languages: ['uk'] })).toBe(false);
    expect(wants({ cookie: 'flisk_lang=en; flisk_lang=uk' })).toBe(true); // the older one of a single site comes first
    expect(wants({ cookie: 'flisk_lang=de', old: '"en"', languages: ['uk'] })).toBe(false);
    expect(wants({ cookie: 'flisk_lang=de', languages: ['de', 'uk-UA', 'en'] })).toBe(true);
    expect(wants({ languages: ['en', 'uk'] })).toBe(false);
    expect(wants({ languages: ['de'] })).toBe(false);
  });
  test('a click on the other language keeps it for every flisk.si site', () => {
    const click = /onclick="([^"]*)"/.exec(pages.get('/'))[1];
    const kept = (hostname) => { const written = []; new Function('document', 'location', 'localStorage', click)({ set cookie(v) { written.push(v); } }, { hostname, protocol: 'https:' }, { removeItem: (k) => written.push(`no ${k}`) }); return written; };
    expect(kept('learn.flisk.si')).toEqual(['flisk_lang=; Path=/; Max-Age=0', 'flisk_lang=uk; Path=/; Max-Age=31536000; SameSite=Lax; Domain=.flisk.si; Secure', 'no learn:lang']);
    expect(kept('localhost')).toEqual(['flisk_lang=uk; Path=/; Max-Age=31536000; SameSite=Lax; Secure', 'no learn:lang']);
  });
  test('the note for the build never reaches a page', () => {
    for (const html of [...pages.values(), ...ukrainian.pages.values()]) expect(html).not.toContain('<!--as-is');
  });
});

describe('the words that go with a number', () => {
  const t = translator({ '{n} lessons': '{0} {0:урок|уроки|уроків}', 'Lab: {}': 'Лаба: {0}', One: 'Один', 'Known.': 'Відоме.', 'Also known.': 'Теж відоме.' });
  test.each([[1, 'урок'], [2, 'уроки'], [4, 'уроки'], [5, 'уроків'], [11, 'уроків'], [12, 'уроків'], [14, 'уроків'], [21, 'урок'], [22, 'уроки'], [111, 'уроків'], [0, 'уроків']])('%i', (n, word) => expect(t(`${n} lessons`)).toBe(`${n} ${word}`));
  test('spaces stay, a part is translated when it is known, and an unknown text is left alone', () => {
    expect(t('  One ')).toBe('  Один ');
    expect(t('Lab: One')).toBe('Лаба: Один');
    expect(t('Lab: Two')).toBe('Лаба: Two');
    expect(t('One · 3 lessons')).toBe('Один · 3 уроки');
    expect(t('Known. Also known.')).toBe('Відоме. Теж відоме.');
    expect(t('Known. Not known.')).toBeUndefined();
    expect(t('Two')).toBeUndefined();
    expect(t('constructor')).toBeUndefined();
  });
});
