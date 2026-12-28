// The certificate in the browser (docs/adr/0022, part 7, and 0031): the preview, the name on it, the print and the two pictures. Everything is drawn
// here and sent nowhere, except the name when the person saves it. web/app.js loads this file only when there is a certificate to show.
import { badge, post, sheet } from './certificate-art.js';
import { certificateName } from './certificate-name.js';
import { qrModules } from './qr.js';

// What stands on each kind, in each language of the certificate (docs/adr/0025). The English title is in src/certificate-kinds.js and
// web/app.js too; flisk-sh/badges has the same words in src/learn.mjs.
export const LOOK = {
  // The certification (docs/adr/0030): the only gold one. The areas are those of the exam.
  foundations: {
    en: { title: 'Flisk Foundations', skills: 'Run locally  ·  Agents and models  ·  Publish  ·  Safe changes  ·  Sign-in and connections', badge: { gold: true, lines: ['Flisk', 'Foundations'], ribbon: 'CERTIFIED' } },
    uk: { title: 'Flisk Foundations', skills: 'Локальний запуск  ·  Агенти й моделі  ·  Публікація  ·  Безпечні зміни  ·  Вхід і підключення', badge: { gold: true, lines: ['Flisk', 'Foundations'], ribbon: 'СЕРТИФІКОВАНО' } },
  },
  'node-react': {
    en: { title: 'Node.js and React on Flisk', skills: 'Node.js  ·  Express  ·  React  ·  REST API  ·  Testing  ·  Deployment  ·  Analytics', badge: { lines: ['Node.js', 'and React'], ribbon: 'PROJECT CHECKED' } },
    uk: { title: 'Node.js і React на Flisk', skills: 'Node.js  ·  Express  ·  React  ·  REST API  ·  Тестування  ·  Деплой  ·  Аналітика', badge: { lines: ['Node.js', 'і React'], ribbon: 'ПРОЄКТ ПЕРЕВІРЕНО' } },
  },
  'first-code': {
    en: { title: 'First Program in JavaScript', skills: 'Terminal  ·  JavaScript  ·  Web page', badge: { lines: ['First', 'program'], ribbon: 'LABS PASSED' } },
    uk: { title: 'Перша програма на JavaScript', skills: 'Термінал  ·  JavaScript  ·  Вебсторінка', badge: { lines: ['Перша', 'програма'], ribbon: 'ЛАБИ ПРОЙДЕНО' } },
  },
  run: {
    en: { title: 'Run an App with Flisk', skills: 'Flisk CLI  ·  Project setup  ·  Services', badge: { lines: ['Run an app', 'with Flisk'], ribbon: 'LABS PASSED' } },
    uk: { title: 'Запуск застосунку з Flisk', skills: 'Flisk CLI  ·  Створення проєкту  ·  Сервіси', badge: { lines: ['Запуск', 'з Flisk'], ribbon: 'ЛАБИ ПРОЙДЕНО' } },
  },
  platform: {
    en: { title: 'A Client Website on Flisk', skills: 'Website  ·  Node.js  ·  AI receptionist  ·  Deployment  ·  Launch', badge: { lines: ['Client', 'website'], ribbon: 'LABS PASSED' } },
    uk: { title: 'Сайт для клієнта на Flisk', skills: 'Вебсайт  ·  Node.js  ·  AI-адміністратор  ·  Деплой  ·  Запуск', badge: { lines: ['Сайт для', 'клієнта'], ribbon: 'ЛАБИ ПРОЙДЕНО' } },
  },
  sandboxes: {
    en: { title: 'Sandboxes for Agents', skills: 'Sandboxes  ·  E2B  ·  Fleet providers  ·  Host', badge: { lines: ['Agent', 'sandboxes'], ribbon: 'LABS PASSED' } },
    uk: { title: 'Пісочниці для агентів', skills: 'Пісочниці  ·  E2B  ·  Провайдери Fleet  ·  Host', badge: { lines: ['Пісочниці', 'для агентів'], ribbon: 'ЛАБИ ПРОЙДЕНО' } },
  },
  models: {
    en: { title: 'Working with AI Models', skills: 'Local models  ·  Chat API  ·  Model comparison  ·  Tool calls  ·  Structured output', badge: { lines: ['AI', 'models'], ribbon: 'LABS PASSED' } },
    uk: { title: 'Робота з моделями AI', skills: 'Локальні моделі  ·  Chat API  ·  Порівняння моделей  ·  Виклик інструментів  ·  Структуровані відповіді', badge: { lines: ['Моделі', 'AI'], ribbon: 'ЛАБИ ПРОЙДЕНО' } },
  },
  knowledge: {
    en: { title: 'Knowledge for AI Assistants', skills: 'Embeddings  ·  RAG  ·  Evals  ·  Datasets  ·  Fine-tuning', badge: { lines: ['AI', 'knowledge'], ribbon: 'LABS PASSED' } },
    uk: { title: 'Знання для AI-асистентів', skills: 'Ембединги  ·  RAG  ·  Оцінювання  ·  Набори даних  ·  Донавчання', badge: { lines: ['Знання', 'для AI'], ribbon: 'ЛАБИ ПРОЙДЕНО' } },
  },
  harness: {
    en: { title: 'The Agent Harness', skills: 'Permissions  ·  Budgets  ·  MCP servers  ·  Hardening  ·  Open-weight models', badge: { lines: ['Agent', 'harness'], ribbon: 'LABS PASSED' } },
    uk: { title: 'Обв’язка для агента', skills: 'Дозволи  ·  Бюджети  ·  Сервери MCP  ·  Захист  ·  Відкриті моделі', badge: { lines: ['Обв’язка', 'агента'], ribbon: 'ЛАБИ ПРОЙДЕНО' } },
  },
  reliable: {
    en: { title: 'Reliable AI Systems', skills: 'LLM judges  ·  Tracing  ·  Memory  ·  Durable flows  ·  Parallel work', badge: { lines: ['Reliable', 'AI'], ribbon: 'LABS PASSED' } },
    uk: { title: 'Надійні AI-системи', skills: 'LLM-судді  ·  Трасування  ·  Пам’ять  ·  Стійкі процеси  ·  Паралельна робота', badge: { lines: ['Надійний', 'AI'], ribbon: 'ЛАБИ ПРОЙДЕНО' } },
  },
  deliver: {
    en: { title: 'AI for a Customer', skills: 'Discovery  ·  Security  ·  Tool policy  ·  Deployment  ·  Handover', badge: { lines: ['AI for a', 'customer'], ribbon: 'LABS PASSED' } },
    uk: { title: 'AI для замовника', skills: 'Аналіз потреб  ·  Безпека  ·  Правила для інструментів  ·  Деплой  ·  Передача', badge: { lines: ['AI для', 'замовника'], ribbon: 'ЛАБИ ПРОЙДЕНО' } },
  },
  agents: {
    en: { title: 'Agents, Computers and Models', skills: 'Fleet  ·  Run My Agents  ·  Flisk Inference  ·  Flisk Jobs  ·  Chat', badge: { lines: ['Agents and', 'computers'], ribbon: 'TEST PASSED' } },
    uk: { title: 'Агенти, комп’ютери й моделі', skills: 'Fleet  ·  Run My Agents  ·  Flisk Inference  ·  Flisk Jobs  ·  Chat', badge: { lines: ['Агенти й', 'комп’ютери'], ribbon: 'ТЕСТ СКЛАДЕНО' } },
  },
  publish: {
    en: { title: 'Publish and Get Found', skills: 'Pages  ·  Ship  ·  Citable  ·  README Score  ·  Flisk Analytics', badge: { lines: ['Publish and', 'get found'], ribbon: 'TEST PASSED' } },
    uk: { title: 'Публікація і видимість', skills: 'Pages  ·  Ship  ·  Citable  ·  README Score  ·  Flisk Analytics', badge: { lines: ['Публікація', 'й видимість'], ribbon: 'ТЕСТ СКЛАДЕНО' } },
  },
  change: {
    en: { title: 'Change Things Safely', skills: 'GEL  ·  Safe deploys  ·  Migrations  ·  Traces  ·  Cilytics', badge: { lines: ['Change', 'safely'], ribbon: 'TEST PASSED' } },
    uk: { title: 'Безпечні зміни', skills: 'GEL  ·  Безпечний деплой  ·  Міграції  ·  Traces  ·  Cilytics', badge: { lines: ['Безпечні', 'зміни'], ribbon: 'ТЕСТ СКЛАДЕНО' } },
  },
  identity: {
    en: { title: 'Sign-in and Connections', skills: 'Flisk Login  ·  Signed tokens  ·  Connectors  ·  Approvals', badge: { lines: ['Sign-in and', 'connections'], ribbon: 'TEST PASSED' } },
    uk: { title: 'Вхід і підключення', skills: 'Flisk Login  ·  Підписані токени  ·  Connectors  ·  Підтвердження', badge: { lines: ['Вхід і', 'підключення'], ribbon: 'ТЕСТ СКЛАДЕНО' } },
  },
  business: {
    en: { title: 'Flisk Business for Owners', skills: 'Website check  ·  AI search  ·  Email settings  ·  First customer', badge: { lines: ['Flisk', 'Business'], ribbon: 'TEST PASSED' } },
    uk: { title: 'Flisk Business для власників', skills: 'Перевірка сайту  ·  Пошук через AI  ·  Налаштування пошти  ·  Перший клієнт', badge: { lines: ['Flisk', 'Business'], ribbon: 'ТЕСТ СКЛАДЕНО' } },
  },
  docker: {
    en: { title: 'Docker Basics for Flisk', skills: 'Images  ·  Containers  ·  Ports  ·  Volumes  ·  Dockerfile  ·  Compose', badge: { lines: ['Docker', 'basics'], ribbon: 'TEST PASSED' } },
    uk: { title: 'Основи Docker для Flisk', skills: 'Образи  ·  Контейнери  ·  Порти  ·  Томи  ·  Dockerfile  ·  Compose', badge: { lines: ['Основи', 'Docker'], ribbon: 'ТЕСТ СКЛАДЕНО' } },
  },
  tilt: {
    en: { title: 'Tilt Basics for Flisk', skills: 'Tiltfile  ·  Live update  ·  Tilt screen  ·  Common errors', badge: { lines: ['Tilt', 'basics'], ribbon: 'TEST PASSED' } },
    uk: { title: 'Основи Tilt для Flisk', skills: 'Tiltfile  ·  Live update  ·  Екран Tilt  ·  Типові помилки', badge: { lines: ['Основи', 'Tilt'], ribbon: 'ТЕСТ СКЛАДЕНО' } },
  },
  cloudflare: {
    en: { title: 'Cloudflare Workers Basics', skills: 'Workers  ·  Static assets  ·  KV  ·  D1  ·  Durable Objects  ·  Free plan', badge: { lines: ['Workers', 'basics'], ribbon: 'TEST PASSED' } },
    uk: { title: 'Основи Cloudflare Workers', skills: 'Workers  ·  Статичні файли  ·  KV  ·  D1  ·  Durable Objects  ·  Безкоштовний план', badge: { lines: ['Основи', 'Workers'], ribbon: 'ТЕСТ СКЛАДЕНО' } },
  },
  'claude-projects': {
    en: { title: 'Working with Claude Projects', skills: 'Goals  ·  Instructions  ·  Threads  ·  Approvals  ·  Checking results  ·  Routines', badge: { lines: ['Claude', 'Projects'], ribbon: 'TEST PASSED' } },
    uk: { title: 'Робота з Claude Projects', skills: 'Цілі  ·  Інструкції  ·  Треди  ·  Дозволи  ·  Перевірка результатів  ·  Регулярні завдання', badge: { lines: ['Claude', 'Projects'], ribbon: 'ТЕСТ СКЛАДЕНО' } },
  },
};
export const EXAM = { work: 'exam', asked: 40, mark: 70 }; // RULES in src/exam.js; a test compares them
const LANGUAGES = [['en', 'English'], ['uk', 'Українська']];

/**
 * The sheet with made-up values, for a person who does not have one yet. "SAMPLE" is no possible code (codes have no L), and the word
 * across the sheet stays readable in a screenshot. `id` keeps the drawings of one page apart. `steps` is { work, checked, own } for labs, { work, asked, pass } for a test and { until } for the exam.
 */
export function sampleSheet(kind, { lang, date, url, id, ...steps }) {
  const language = LOOK[kind][lang] ? lang : 'en', [name, word] = { en: ['Your Name', 'SAMPLE'], uk: ['Твоє Ім’я', 'ЗРАЗОК'] }[language];
  return sheet({ ...LOOK[kind][language], ...steps, ...(kind === 'foundations' ? EXAM : { until: undefined }), lang: language, name, login: 'your-github-name', date, code: 'SAMPLE', url, qr: qrModules(url) })
    .replace(/ id="/g, ` id="${id}-`).replace(/url\(#/g, `url(#${id}-`)
    .replace(/<\/svg>$/, `<text transform="translate(1915 1330) rotate(-24)" text-anchor="middle" font-size="430" font-weight="800" letter-spacing="20" fill="#b3261e" fill-opacity=".16" font-family="'Flisk Sans',Arial,sans-serif">${word}</text></svg>`);
}

/** The badge of one kind, for a page that shows many: each drawing keeps its own ids. */
export const kindBadge = (kind, lang) => badge((LOOK[kind][lang] || LOOK[kind].en).badge).replace(/ id="/g, ` id="${kind}-`).replace(/url\(#/g, `url(#${kind}-`);

// ---- fonts inside a picture. A picture made from an SVG does not see the fonts of the page, so the picture gets the files it needs as
// data. The files and their letters are those of flisk.si/assets/fonts/flisk-sans.css, at the same commit. raw.githubusercontent.com lets
// every site read them.
export const FONTS = 'https://raw.githubusercontent.com/flisk-sh/flisk-themes/74f6513ef3cd8a1fc40f27742d69591d3f010536/fonts/flisk-sans/';
const FACES = [
  ['Flisk Sans', 'flisk-sans-latin', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F'],
  ['Flisk Sans', 'flisk-sans-latin-ext', 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2C60-2C7F, U+A720-A7FF'],
  ['Flisk Sans', 'flisk-sans-cyrillic', 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1'],
  ['Flisk Sans', 'flisk-sans-cyrillic-ext', 'U+0460-052F, U+1C80-1C8A, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F'],
  ['Flisk Sans', 'flisk-sans-greek', 'U+0370-0377, U+037A-037F, U+0384-038A, U+038C, U+038E-03A1, U+03A3-03FF'],
  ['Flisk Sans', 'flisk-sans-vietnamese', 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9'],
  ['JetBrains Mono', 'flisk-code-latin', 'U+0000-00FF'],
];
/** The names of the font files that a text needs. The code of a certificate always needs the last one. */
export const fontsFor = (text) => FACES.filter(([, file, ranges]) => file === 'flisk-code-latin' || ranges.split(', ').some((r) => {
  const [from, to = from] = r.slice(2).split('-').map((h) => parseInt(h, 16));
  return [...text].some((c) => c.codePointAt(0) >= from && c.codePointAt(0) <= to);
})).map(([, file]) => file);
const asData = (blob) => new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = fail; r.readAsDataURL(blob); });
const loaded = new Map(); // file name -> promise of its data
const fontData = (file) => {
  if (!loaded.has(file)) {
    const ask = fetch(`${FONTS}${file}.woff2`, { credentials: 'omit', signal: AbortSignal.timeout(8000) }).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`${file}: ${r.status}`)))).then((b) => asData(new Blob([b], { type: 'font/woff2' })));
    ask.catch(() => loaded.delete(file)); // the next press asks again
    loaded.set(file, ask);
  }
  return loaded.get(file);
};
const fontCss = async (text) => (await Promise.all(fontsFor(text).map(async (file) => {
  const [family, , ranges] = FACES.find((f) => f[1] === file);
  return `@font-face{font-family:'${family}';font-weight:100 900;src:url(${await fontData(file)}) format('woff2');unicode-range:${ranges}}`;
}))).join('');

/** One SVG as a PNG of `width` x `height`. `ownFont` is false when the typeface did not load, and the computer's own was used. */
export async function toPng(svg, width, height) {
  const css = await fontCss(svg).catch(() => '');
  const inside = svg.indexOf('>') + 1; // where the opening <svg ...> ends
  const whole = `<svg width="${width}" height="${height}" ${svg.slice('<svg '.length, inside)}<style>${css}</style>${svg.slice(inside)}`;
  const src = URL.createObjectURL(new Blob([whole], { type: 'image/svg+xml' })), image = new Image(width, height), canvas = document.createElement('canvas');
  try {
    image.src = src; await image.decode();
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    // Safari says a picture is ready before the fonts in it are, so it is drawn twice, and the second one stays.
    for (const wait of [0, css ? 250 : 0]) { await new Promise((done) => { setTimeout(done, wait); }); ctx.clearRect(0, 0, width, height); ctx.drawImage(image, 0, 0, width, height); }
    const blob = await new Promise((done) => { canvas.toBlob(done, 'image/png'); });
    if (!blob) throw new Error('no picture');
    return { blob, ownFont: Boolean(css) };
  } finally { URL.revokeObjectURL(src); }
}
const download = (blob, name) => {
  const to = document.createElement('a'); to.href = URL.createObjectURL(blob); to.download = name; to.click();
  setTimeout(() => URL.revokeObjectURL(to.href), 60_000);
};

// ---- print. The sheet is put into this page as its only visible part, so the fonts are there already and the text stays text. The rule
// for the paper is there only from the button until the person touches the page again: printing the course itself is not changed. The
// `afterprint` event is not used, because Safari on a phone sends it while the print window is still open.
// Chrome and Firefox take the paper size from the page. Safari asks the person, and may add margins, so its sheet is a little smaller.
export const SAFARI = /^Apple/.test(globalThis.navigator?.vendor || '');
let undoPrint = () => {};
export async function printSheet(svg, title) {
  undoPrint();
  const page = document.createElement('div'), rule = document.createElement('style'), before = document.title;
  page.className = `cprint${SAFARI ? ' cfree' : ''}`; page.setAttribute('aria-hidden', 'true'); page.translate = false;
  // The preview has the same drawing with the same ids. It is hidden on paper, and a hidden gradient does not paint.
  page.innerHTML = svg.replace(/ id="/g, ' id="print-').replace(/url\(#/g, 'url(#print-');
  rule.textContent = '@page{size:A4 landscape;margin:0}';
  document.head.append(rule); document.body.append(page); document.documentElement.classList.add('cprinting');
  document.title = title; // the name of the PDF
  const events = ['pointerdown', 'keydown'];
  undoPrint = () => {
    page.remove(); rule.remove(); document.documentElement.classList.remove('cprinting'); document.title = before;
    for (const e of events) removeEventListener(e, undoPrint, true);
    undoPrint = () => {};
  };
  await Promise.race([document.fonts.ready, new Promise((done) => { setTimeout(done, 3000); })]);
  for (const e of events) addEventListener(e, undoPrint, true);
  window.print();
}

// ---- the parts of the panel. web/app.js puts them where they belong, and tells `note` whether the public page is there.
/**
 * `a` is the certificate or the passed exam, `about` its login, date(lang), until(lang) for the exam, and address. `save(name)` answers as the server does, and `saved()` is called
 * after it. `lang` is the language it starts in, and `chose(lang)` hears of another one. `tools` are the small helpers of web/app.js.
 */
export function certificateParts(a, about, { save, saved, suggest = '', lang: first, chose, tools: { el, button } }) {
  const modules = qrModules(about.url);
  const kind = a.kind || 'foundations';
  let lang = LOOK[kind][first] ? first : 'en';
  const look = () => LOOK[kind][lang], suffix = () => (lang === 'en' ? '' : `-${lang}`);
  const all = (name) => ({ ...about, lang, date: about.date(lang), name, code: a.badge.code, qr: modules, ...look(), ...(a.checked && { work: 'labs', checked: a.checked, own: a.own }), ...(a.asked && { work: 'test', asked: a.asked, pass: a.pass }), ...(a.kind ? { until: undefined } : { ...EXAM, until: about.until(lang) }) }); // only the exam ends
  const preview = el('div', 'csheet'), own = `c${a.started}-`; // two certificates on one page must not share an id: the second would get the metal of the first
  const draw = (name) => { preview.innerHTML = sheet(all(name)).replace(/ id="/g, ` id="${own}`).replace(/url\(#/g, `url(#${own}`); };
  preview.translate = false;
  // The name that this person put on another certificate is typed in already. It counts when they press Save name.
  const typedFirst = a.name || certificateName(suggest).name || '';
  draw(typedFirst);

  const form = el('form', 'cname'), label = el('label', '', 'Name on the certificate'), input = el('input'), go = el('button', 'sm', 'Save name'), help = el('p', 'm'), say = el('p', 'm');
  input.id = `name-${a.started}`; input.name = 'name'; label.htmlFor = input.id; input.value = typedFirst; input.autocomplete = 'name'; input.maxLength = 120; input.spellcheck = false;
  help.id = `${input.id}-help`; say.id = `${input.id}-say`; input.setAttribute('aria-describedby', `${help.id} ${say.id}`);
  help.textContent = `Type your name as on your CV. The certificate also shows github.com/${about.login}. Leave this empty to show only your GitHub name.`;
  say.setAttribute('role', 'status');
  form.append(label, input, go, help, say);

  // The language of the sheet and the pictures. It is a choice of its own: a person who reads this page in Ukrainian may want to send an
  // English certificate, and the other way round.
  const pick = el('fieldset', 'clang');
  pick.append(el('legend', '', 'Language of the certificate'));
  for (const [code, text] of LANGUAGES) {
    const row = el('label'), radio = el('input'), word = el('span', '', text);
    radio.type = 'radio'; radio.name = `lang-${a.started}`; radio.value = code; radio.checked = code === lang; word.lang = code; word.translate = false;
    radio.addEventListener('change', () => { lang = code; chose(code); draw(certificateName(input.value).name ?? a.name ?? ''); done.textContent = ''; });
    row.append(radio, word); pick.append(row);
  }
  form.prepend(pick);

  const files = el('div', 'cfiles'), row = el('div', 'row left'), note = el('p', 'm'), done = el('p', 'm'), buttons = [];
  done.setAttribute('role', 'status');
  const work = (text, act) => {
    const b = button(text, 'sm', async () => {
      done.textContent = 'Drawing…'; buttons.forEach((x) => { x.disabled = true; });
      try { done.textContent = await act(); } catch { done.textContent = 'That did not work in this browser. Try again, or open this page in another browser.'; }
      state(); if (document.activeElement === document.body) b.focus();
    });
    buttons.push(b); return b;
  };
  const picture = async (svg, width, height, name, text) => { const { blob, ownFont } = await toPng(svg, width, height); download(blob, name); return `${text}${ownFont ? '' : " The Flisk typeface did not load, so the picture has your computer's own. Press the button again to retry."}`; };
  row.append(
    work('Print or save as PDF', async () => { await printSheet(sheet(all(a.name || '')), `${(a.kind ? { en: 'Course certificate', uk: 'Сертифікат курсу' } : { en: 'Certification', uk: 'Сертифікація' })[lang]} - ${a.name || about.login} - ${look().title}`); return SAFARI ? 'In the print window, choose A4 and landscape. To get a file, choose Save as PDF.' : 'To get a file, choose Save as PDF in the print window. The page is A4, landscape.'; }),
    work('Download for LinkedIn', () => picture(post(all(a.name || '')), 2400, 1254, `flisk-certificate-${a.badge.code}${suffix()}.png`, 'Saved. 2400 x 1254 pixels, the shape LinkedIn uses for a picture in a post.')),
    work('Download the badge', () => picture(badge(look().badge), 1320, 1320, `flisk-badge-${kind}${suffix()}.png`, 'Saved. 1320 x 1320 pixels, with nothing behind the badge.')),
  );
  files.append(el('h4', '', 'Print it or share it'), note, row, done);

  // The print and the pictures always have the saved name, so they never differ from the public page.
  let wait;
  const typed = () => certificateName(input.value);
  let isWaiting = false; // the line under the buttons asks to save the name first
  const state = () => {
    const { name, error } = typed(), changed = !error && name !== (a.name || '');
    go.disabled = !changed;
    buttons.forEach((b) => { b.disabled = changed || Boolean(error); });
    if (changed || error) done.textContent = 'Save the name first. Then print or download.';
    else if (isWaiting) done.textContent = '';
    isWaiting = changed || Boolean(error);
  };
  input.addEventListener('input', () => {
    const { name, error } = typed();
    say.className = error ? 'bad' : 'm'; say.textContent = error || ''; input.toggleAttribute('aria-invalid', Boolean(error));
    state(); clearTimeout(wait);
    if (!error) wait = setTimeout(() => draw(name), 80);
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { name, error } = typed();
    if (error || go.disabled) return;
    go.disabled = true; input.readOnly = true; say.className = 'm'; say.textContent = 'Saving…';
    const r = await save(name);
    input.readOnly = false;
    if (r.error) {
      say.className = 'bad'; say.textContent = `${r.error}${r.nextAt ? ` You can change it again at ${new Date(r.nextAt).toLocaleTimeString(document.documentElement.lang || 'en', { hour: '2-digit', minute: '2-digit' })}.` : ''}`;
      go.disabled = false; return;
    }
    a.name = r.certificate.name || ''; input.value = a.name; clearTimeout(wait); draw(a.name);
    say.textContent = saved(); state(); input.focus();
  });
  state();
  return { preview, form, files, note: (text) => { note.textContent = text; } };
}
