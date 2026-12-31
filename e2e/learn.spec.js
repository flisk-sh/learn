import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

// The page's error reporter, /api/trace.js, is a script of the site and not a call to mock.
const API = /\/api\/(?!trace\.js$)[^/]*$/;

const LAB = '10-local-model';

test('the main pages open signed out, with no script errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const [path, heading] of [['/', 'Change your trade. Build your first app.'], ['/labs', 'Labs'], ['/certification', 'Certificates'], ['/exam', 'Practice exam 1'], ['/ask', 'Ask the docs'], ['/books', 'The handbook books']]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('a finished lesson is remembered, and the course continues from the next one', async ({ page }) => {
  await page.goto('/courses/agents/pick-where-it-runs');
  await page.getByRole('link', { name: /^Done\. Next:/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Get a computer from Fleet' })).toBeVisible();
  await page.goto('/courses/agents');
  await expect(page.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/courses/agents/a-computer-from-fleet');
});

test('pointing at a product on the map says what it does', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.locator('[data-map] a[href="https://learn.flisk.si/"]').hover();
  await expect(page.locator('[data-map]').getByText('Opens learn.flisk.si')).toBeVisible();
});

test('the practice exam explains an answer and gives a result', async ({ page }) => {
  await page.goto('/exam#identity');
  for (let i = 0; i < 2; i += 1) {
    const kind = (await page.getByRole('checkbox').count()) ? 'checkbox' : 'radio';
    for (let k = 0; k < (kind === 'checkbox' ? 2 : 1); k += 1) await page.getByRole(kind).nth(k).check();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await expect(page.getByRole('link', { name: 'Read the source' })).toBeVisible();
    await page.getByRole('button', { name: /Next|See result/ }).click();
  }
  await expect(page.getByRole('heading', { level: 1, name: /%$/ })).toBeVisible();
});

test('the practice exam starts when Start is pressed before the questions are here', async ({ page }) => {
  let send;
  const held = new Promise((done) => { send = done; });
  await page.route('**/exam.json', async (route) => { await held; await route.continue(); });
  await page.goto('/exam');
  await page.locator('[data-mode]').first().click();
  await expect(page.locator('#question')).toHaveCount(0);
  send();
  await expect(page.locator('#question')).toBeVisible();
});

test('the practice exam in Ukrainian: the right answers of the English one give 100%', async ({ page, request }) => {
  const english = (await (await request.get('/exam.json')).json()).questions, uk = (await (await request.get('/uk/exam.json')).json()).questions;
  await page.goto('/uk/exam');
  await page.getByRole('button', { name: 'Почати', exact: false }).first().click();
  for (let i = 0; i < english.length; i += 1) {
    const heading = await page.locator('#question').textContent(), n = uk.findIndex((q) => q.q === heading);
    for (let k = 0; k < english[n].answers; k += 1) await page.locator('label.opt').filter({ has: page.getByText(uk[n].options[k], { exact: true }) }).locator('input').check();
    await page.getByRole('button', { name: 'Перевірити відповідь' }).click();
    await expect(page.locator('.why')).toContainText('Правильно.');
    await page.getByRole('button', { name: /Далі|Результат|Показати результат/ }).click();
  }
  await expect(page.getByRole('heading', { level: 1, name: '100%' })).toBeVisible();
});

test('a sign-in that failed and a wrong address speak the chosen language', async ({ page }) => {
  await page.goto('/auth/done');
  await expect(page.getByRole('heading', { level: 1, name: 'Sign-in did not finish' })).toBeVisible();
  await page.evaluate(() => { document.cookie = 'flisk_lang=uk; Path=/'; });
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Вхід не завершено' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Спробуй ще раз' })).toHaveAttribute('href', '/auth/start');
  await expect(page).toHaveTitle('Вхід не завершено | Flisk Learn');
  expect((await page.goto('/uk/no-such-page')).status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Сторінку не знайдено' })).toBeVisible();
  await page.getByRole('link', { name: 'Усі курси' }).click();
  await expect(page).toHaveURL(/\/uk$/);
});

test('checking a lab step signed out asks for GitHub sign-in, and nothing else', async ({ page }) => {
  await page.goto(`/labs/${LAB}`);
  for (const n of [1, 2, 3]) await expect(page.getByRole('button', { name: `Check step ${n}` })).toBeVisible();
  await page.getByRole('button', { name: 'Check step 1' }).click();
  await expect(page.getByText('Sign in first: the check runs on a computer that you open here.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start free with GitHub' })).toBeVisible();
});

test('steps finished on practice.flisk.si arrive with the learner', async ({ page }) => {
  await page.goto('/labs/01-installed#done=01-installed:version,doctor');
  await expect(page.locator('[data-step="version"]')).toHaveAttribute('data-done', '1');
  expect(new URL(page.url()).hash).toBe('');
  // Anybody can write such a link, so its steps never look checked.
  await expect(page.locator('[data-step="version"]')).toHaveAttribute('data-byself', '1');
  expect(await page.evaluate(() => localStorage.getItem('learn:done'))).toBeNull();
});

test('a learner who is not signed in marks the steps, and the lab shows as finished by them', async ({ page }) => {
  await page.goto('/labs/01-installed');
  for (const id of ['version', 'doctor']) {
    const step = page.locator(`[data-step="${id}"]`);
    await step.getByRole('button', { name: 'I did this on my computer' }).click();
    await expect(step.getByText('Marked done by you. The site did not check this step.')).toBeVisible();
  }
  await expect(page.locator('[data-item^="lab:01-installed"]').first()).toHaveAttribute('data-done', '1');
  await page.locator('[data-step="doctor"]').getByRole('button', { name: 'Done by you. Undo' }).click();
  await expect(page.locator('[data-step="doctor"]')).toHaveAttribute('data-done', '');
});

test('no page is wider than a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const path of ['/', '/books', `/labs/${LAB}`, '/courses/run', '/paths/first-app', '/labs/76-salon-launch', '/labs/70-local-worker', '/labs/93-tracker-ship', '/courses/node-react/ship-it', '/courses/publish/pages-or-ship', '/exam']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375);
  }
});

test('/auth/start sends the learner to the Flisk sign-in', async ({ request }) => {
  test.skip(process.env.BASE_URL !== 'https://learn.flisk.si', 'needs the live sign-in key');
  const res = await request.get('/auth/start', { maxRedirects: 0 });
  expect(res.status()).toBe(302);
  expect(res.headers().location).toMatch(/^https:\/\/login\.flisk\.si\/start\?return=https%3A%2F%2Flearn\.flisk\.si%2Fauth%2Fdone/);
});

test('a computer that stopped on its own is let go, and a new one opens and takes files', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'learn_name', value: 'ada', url: baseURL }]);
  await page.addInitScript(() => { if (!sessionStorage.seeded) { sessionStorage.seeded = '1'; localStorage.setItem('learn:computer', JSON.stringify('upstash_old')); } });
  const saved = [];
  await page.route(API, async (route) => {
    const path = new URL(route.request().url()).pathname, body = route.request().postDataJSON();
    if (path === '/api/computer') return route.fulfill({ json: { id: 'upstash_new', provider: 'upstash' } });
    if (body.computer === 'upstash_old') return route.fulfill({ status: 410, json: { error: 'That computer is gone. Open a new one.', gone: true } });
    if (path === '/api/file' && 'content' in body) { saved.push(body); return route.fulfill({ json: { ok: true } }); }
    if (path === '/api/file') return route.fulfill({ json: { content: '', fresh: true } });
    return route.fulfill({ json: { exitCode: 0, output: '3' } });
  });
  await page.goto('/labs/50-discovery');
  const panel = page.locator('[data-computer]');
  await expect(panel).toHaveAttribute('data-state', 'running');
  await panel.locator('[name="command"]').fill('ls interviews | wc -l');
  await panel.locator('[name="command"]').press('Enter');
  // No click needed: a new one opens and the command runs there.
  await expect(panel.locator('[data-term]')).toContainText('This is a new one.\n3');
  await expect(panel).toHaveAttribute('data-state', 'running');
  page.once('dialog', (d) => d.accept('anna.md'));
  await page.getByRole('button', { name: 'Add a file to interviews/' }).click();
  await page.getByLabel('File contents').fill('20 claims a day');
  await page.getByRole('button', { name: 'Save to the computer' }).click();
  await expect(panel.getByText('interviews/anna.md (saved)')).toBeVisible();
  expect(saved).toEqual([{ computer: 'upstash_new', lab: '50-discovery', path: 'interviews/anna.md', content: '20 claims a day' }]);
});

test('a new computer gets the files of the days before, and never a key', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'learn_name', value: 'ada', url: baseURL }]);
  await page.addInitScript(() => localStorage.setItem('learn:files', JSON.stringify({ '72-salon-build': { 'index.html': 'old', 'tool.mjs': 'tool' }, '73-salon-ready': { 'index.html': 'new' }, '20-embeddings': { 'x.py': 'other project' } })));
  const saved = [];
  await page.route(API, async (route) => {
    const path = new URL(route.request().url()).pathname, body = route.request().postDataJSON();
    if (path === '/api/computer') return route.fulfill({ json: { id: 'new-1', provider: 'upstash' } });
    if (path === '/api/file' && 'content' in body) saved.push(`${body.lab}/${body.path}=${body.content}`);
    return route.fulfill({ json: path === '/api/file' ? { content: '', fresh: true, ok: true } : { exitCode: 0, output: '' } });
  });
  await page.goto('/labs/74-salon-receptionist');
  await page.locator('[data-open]').click();
  await expect(page.getByText('Your 2 saved files are back on the new computer.')).toBeVisible();
  expect(saved).toEqual(['73-salon-ready/index.html=new', '73-salon-ready/tool.mjs=tool', '74-salon-receptionist/index.html=new', '74-salon-receptionist/tool.mjs=tool']);
  await page.getByRole('button', { name: 'Edit receptionist.mjs' }).first().click();
  await page.getByLabel('File contents').fill('answer');
  await page.getByRole('button', { name: 'Save to the computer' }).click();
  await expect(page.getByText('receptionist.mjs (saved)')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('learn:files'))['74-salon-receptionist'])).toEqual({ 'receptionist.mjs': 'answer' });
});

test('a slow check shows that it still runs, and how long it may take', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'learn_name', value: 'ada', url: baseURL }]);
  await page.route(API, async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/check') { await new Promise((r) => setTimeout(r, 8000)); return route.fulfill({ json: { ok: true, exitCode: 0, command: 'judge', output: 'done', expect: '' } }); }
    return route.fulfill({ json: path === '/api/computer' ? { id: 'new-1', provider: 'e2b' } : { exitCode: 0, output: '' } });
  });
  await page.goto('/labs/40-evals-judge');
  const step = page.locator('[data-step="judge"]');
  await step.locator('[data-check]').click();
  await expect(step.getByText(/Still running: \d+ seconds\. This lab gives a step up to 4 minutes/)).toBeVisible({ timeout: 8000 });
  await expect(step.getByText('Step passed.')).toBeVisible({ timeout: 8000 });
  await expect(step.locator('[data-out]')).toContainText('done');
});

test('a key in .env is not kept in the browser', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'learn_name', value: 'ada', url: baseURL }]);
  await page.route(API, (route) => route.fulfill({ json: route.request().url().endsWith('/api/computer') ? { id: 'new-1' } : { content: '', fresh: true, ok: true } }));
  await page.goto('/labs/11-chat-api');
  await page.getByRole('button', { name: 'Edit .env' }).click();
  await page.getByLabel('File contents').fill('API_KEY=secret');
  await page.getByRole('button', { name: 'Save to the computer' }).click();
  await expect(page.getByText('.env (saved)')).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('secret');
});

test('each account has its own progress, and an old tab keeps to its own', async ({ page, baseURL }) => {
  const as = (value) => page.context().addCookies([{ name: 'learn_name', value, url: baseURL }]);
  const read = (p) => p.evaluate(() => ({ now: localStorage.getItem('learn:read'), owner: localStorage.getItem('learn:owner'), ada: localStorage.getItem('learn:read@ada'), ben: localStorage.getItem('learn:read@ben') }));
  const finish = (p) => p.locator('[data-finish]').evaluate((a) => { a.addEventListener('click', (e) => e.preventDefault()); a.click(); });
  await page.goto('/courses/agents/pick-where-it-runs');
  await finish(page); // before the sign-in: it goes to the account that signs in
  await as('ada');
  await page.reload();
  await expect(page.getByRole('link', { name: 'Switch account' })).toHaveAttribute('href', '/auth/start?switch=1');
  const first = (await read(page)).now;
  expect(first).toContain('pick-where-it-runs');

  await as('ben');
  const other = await page.context().newPage();
  await other.goto('/courses/agents/a-computer-from-fleet');
  expect(await read(other)).toEqual({ now: null, owner: '"ben"', ada: first, ben: null });
  await finish(page); // the old tab of ada
  expect(await read(other)).toEqual({ now: null, owner: '"ben"', ada: first, ben: null });
  await finish(other);

  await as('ada');
  await other.reload();
  const back = await read(other);
  expect(back.now).toBe(first);
  expect(back.ada).toBe(null);
  expect(back.ben).toContain('a-computer-from-fleet');
});

test('a session that ended is not shown as signed in', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'learn_name', value: 'ada', url: baseURL }]);
  await page.route(API, (route) => route.fulfill({ status: 401, json: { error: 'Start free with GitHub to open a computer.', signIn: true } }));
  await page.goto('/labs/72-salon-build');
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await page.locator('[data-open]').click();
  await expect(page.getByText('Your sign-in has ended.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign out' })).toHaveCount(0);
});

test('the certification page shows a silver badge for each course, and a card leads to its certificate', async ({ page }) => {
  await page.goto('/certification');
  await page.getByRole('link', { name: 'See the certificates of the courses' }).click();
  const cards = page.locator('#course-certificates a.c');
  const all = await cards.count();
  expect(all).toBeGreaterThan(15);
  await expect(page.locator('#course-certificates svg')).toHaveCount(all);
  await cards.filter({ hasText: 'Working with Claude Projects' }).click();
  await expect(page).toHaveURL(/\/courses\/claude-projects#certificate$/);
  await expect(page.locator('#certificate')).toBeVisible();
});

test('the real exam: a closed page loses nothing, and the result can be deleted', async ({ page }) => {
  test.skip(Boolean(process.env.BASE_URL), 'an exam on the live site belongs to a person');
  test.setTimeout(90_000); // 40 questions, one by one: more than the usual 30 seconds on a busy computer
  await page.goto('/exam/foundations');
  await expect(page.getByRole('link', { name: 'Sign in with GitHub to start' })).toBeVisible();
  const sample = page.getByRole('heading', { name: 'Your certification when you pass' });
  await expect(sample).toBeVisible();
  await page.goto('http://localhost:8897/exam/foundations');
  await expect(sample).toBeVisible();
  page.on('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Start the exam' }).click();
  for (let i = 1; i <= 40; i += 1) {
    await expect(page.getByText(`Question ${i} of 40`)).toBeVisible({ timeout: 30_000 });
    // The local run has made-up questions whose right options say so.
    for (const box of await page.locator('label.opt', { hasText: 'right' }).all()) await box.locator('input').check();
    if (i === 20) {
      // A damaged entry in this browser, for questions still to come: it is left out, and the exam goes on.
      await page.evaluate(() => {
        const mine = JSON.parse(localStorage.getItem('learn:exam'));
        mine.pick[24] = { not: 'a list' }; mine.pick[25] = [99, -1];
        localStorage.setItem('learn:exam', JSON.stringify(mine));
      });
      await page.reload();
      await expect(page.getByText('Question 20 of 40')).toBeVisible();
      await expect(page.locator('label.opt input:checked').first()).toBeVisible();
    }
    await page.getByRole('button', { name: i < 40 ? 'Next' : 'Review and send' }).click();
  }
  await expect(page.getByRole('heading', { name: 'You answered every question' })).toBeVisible();
  // No connection: the answers stay, and can be sent again.
  await page.route('**/api/exam/finish', (r) => r.abort());
  await page.getByRole('button', { name: 'Send my answers' }).click();
  await expect(page.getByRole('heading', { name: 'Your answers are not sent yet' })).toBeVisible();
  await page.unroute('**/api/exam/finish');
  await page.getByRole('button', { name: 'Send again' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'You passed' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('40 of 40 right')).toBeVisible();
  await page.getByRole('button', { name: 'See all my results' }).click();
  await expect(page.getByText(/You can start your next exam on/)).toBeVisible();
  await expect(sample).toBeHidden(); // the real one is there
  await page.getByRole('button', { name: 'Delete my results' }).click();
  await expect(page.getByText('Your results are deleted.')).toBeVisible();
  await expect(sample).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start the exam' })).toHaveCount(0);
});

// The share panel on a passed result (ADR 14). badges.flisk.si is not reached: its answers are made up here, with the header GitHub Pages sends.
const pageAnswer = (status) => ({ status, headers: { 'access-control-allow-origin': '*', 'content-type': 'text/html' }, body: status === 200 ? '<p>badge</p>' : 'not found' });
async function passTheExam(page) {
  await page.goto('http://localhost:8898/exam/foundations');
  page.on('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Start the exam' }).click();
  for (let i = 1; i <= 40; i += 1) {
    await expect(page.getByText(`Question ${i} of 40`)).toBeVisible({ timeout: 30_000 });
    for (const box of await page.locator('label.opt', { hasText: 'right' }).all()) await box.locator('input').check();
    await page.getByRole('button', { name: i < 40 ? 'Next' : 'Review and send' }).click();
  }
  await page.getByRole('button', { name: 'Send my answers' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'You passed' })).toBeVisible({ timeout: 30_000 }); // the local run builds the site again for each request
}

test('the badge panel: private first, public on a click, LinkedIn fields, private again; a page that cannot be checked; an expired badge; a failed delete keeps the results', async ({ page, context }) => {
  const patient = expect.configure({ timeout: 30_000 }); // one long test on a local server that builds the site for each request
  test.skip(Boolean(process.env.BASE_URL), 'an exam on the live site belongs to a person');
  test.setTimeout(240_000);
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://localhost:8898' });
  const asked = [];
  let answer = 404;
  await page.route('https://badges.flisk.si/**', (r) => { asked.push(r.request().method()); return r.fulfill(pageAnswer(answer)); });
  const linkedin = [];
  page.on('request', (r) => { if (/linkedin\.com/.test(r.url())) linkedin.push(r.url()); });
  await passTheExam(page);

  // Private: it says what becomes public, and nothing was asked of badges.flisk.si or LinkedIn.
  const panel = page.locator('.bpanel');
  await patient(panel.getByText('Private. Only you can see this result.')).toBeVisible();
  await patient(panel.getByText('open book, not supervised')).toBeVisible();
  await patient(panel.getByText('Never your score, your answers or the questions.')).toBeVisible();
  expect(asked).toEqual([]);
  // The certification itself is gold, with the pass mark and the end date, and takes a name like a course certificate (ADR 30).
  const drawn = panel.locator('.csheet svg');
  await patient(drawn).toContainText('CERTIFICATION');
  for (const words of ['CERTIFIED', 'Valid until', 'pass mark 70%']) await patient(drawn).toContainText(words);
  await panel.getByRole('textbox', { name: 'Name on the certificate' }).fill('Ada Example');
  await panel.getByRole('button', { name: 'Save name' }).click();
  await patient(panel.getByText('Saved.', { exact: true })).toBeVisible();

  // Make public with the keyboard. The page is not there yet: the words, the link, Check now. Focus lands on Make private.
  await page.getByRole('button', { name: 'Make public' }).focus();
  await page.keyboard.press('Enter');
  await patient(panel.getByText('Your page is being published. This takes a few hours, sometimes longer.')).toBeVisible();
  await patient(page.getByRole('button', { name: 'Make private' })).toBeFocused();
  const tryLink = panel.getByRole('link', { name: /Try your page/ });
  await patient(tryLink).toHaveAttribute('href', /^https:\/\/badges\.flisk\.si\/learn\/[0-9A-HJKMNP-TV-Z]{12}\/$/);
  await patient(tryLink).toHaveAttribute('rel', 'noopener noreferrer');
  expect(asked).toEqual(['HEAD']); // one question, no timer
  await page.waitForTimeout(1500);
  expect(asked).toEqual(['HEAD']);
  const code = (await tryLink.getAttribute('href')).split('/')[4];
  expect(await (await page.request.get(`http://localhost:8898/api/badge/${code}`)).json()).toMatchObject({ status: 'valid' });
  expect((await (await page.request.get('http://localhost:8898/api/badges/public.json')).json()).badges).toMatchObject([{ code, badge: 'foundations', name: 'Ada Example' }]);

  // The page goes live: Check now says so, and does not ask Flisk's Worker.
  answer = 200;
  await page.getByRole('button', { name: 'Check now' }).click();
  await patient(panel.getByText('Your page is live.').first()).toBeVisible();
  expect(asked).toEqual(['HEAD', 'HEAD']);

  // LinkedIn: a plain link with the right dates in UTC, and a Copy button for every field.
  const add = panel.getByRole('link', { name: /Add to LinkedIn profile/ });
  const url = new URL(await add.getAttribute('href'));
  const passed = new Date(), until = new Date(passed); until.setUTCDate(until.getUTCDate() + 365);
  expect(url.origin + url.pathname).toBe('https://www.linkedin.com/profile/add');
  expect(Object.fromEntries(url.searchParams)).toMatchObject({ startTask: 'CERTIFICATION_NAME', name: 'Flisk Foundations Certification', organizationId: '147050572', certUrl: `https://badges.flisk.si/learn/${code}/`, certId: code });
  expect(Number(url.searchParams.get('issueYear'))).toBe(passed.getUTCFullYear());
  expect(Number(url.searchParams.get('issueMonth'))).toBe(passed.getUTCMonth() + 1);
  expect(Number(url.searchParams.get('expirationYear'))).toBeGreaterThanOrEqual(passed.getUTCFullYear());
  await patient(add).toHaveAttribute('rel', 'noopener noreferrer');
  await patient(panel.getByText('LinkedIn may open an empty form')).toBeVisible();
  for (const [name, value] of [['name', 'Flisk Foundations Certification'], ['issuing organization', 'flisk.si'], ['credential id', code], ['credential url', `https://badges.flisk.si/learn/${code}/`]]) {
    await panel.getByRole('button', { name: `Copy ${name}` }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(value);
    await patient(panel.getByText(/copied\./)).toBeVisible();
  }
  await patient(panel.getByRole('textbox', { name: 'Issue date' })).toHaveValue(/^[A-Z][a-z]+ 20\d\d$/);
  await patient(panel.getByRole('textbox', { name: 'Expiration date' })).toHaveValue(/^[A-Z][a-z]+ 20\d\d$/);
  const share = panel.getByRole('link', { name: /Post on LinkedIn/ });
  expect(new URL(await share.getAttribute('href')).searchParams.get('url')).toBe(`https://badges.flisk.si/learn/${code}/`);
  await patient(share).toHaveAttribute('rel', 'noopener noreferrer');
  await patient(panel.getByRole('textbox', { name: 'Post in English' })).toHaveValue(/open book, not supervised/);
  expect(linkedin).toEqual([]); // nothing is sent to LinkedIn until the person presses a link

  // "See all my results" shows the same state, then Make private takes it down at once.
  await page.getByRole('button', { name: 'See all my results' }).click();
  await patient(page.getByRole('button', { name: 'Make private' })).toBeVisible();
  await patient(drawn).toContainText('Ada Example'); // the name saved a moment ago
  await page.getByRole('button', { name: 'Make private' }).click();
  await patient(page.getByRole('button', { name: 'Make public' })).toBeFocused();
  expect((await page.request.get(`http://localhost:8898/api/badge/${code}`)).status()).toBe(404);
  expect(await (await page.request.get('http://localhost:8898/api/badges/public.json')).json()).toEqual({ badges: [] });
  await page.reload();
  await patient(page.locator('.bpanel').getByText('Private. Only you can see this result.')).toBeVisible();

  // A browser that cannot ask GitHub says so, and nothing stays greyed.
  const blind = await context.newPage();
  await blind.route('https://badges.flisk.si/**', (r) => r.abort());
  await blind.goto('http://localhost:8898/exam/foundations');
  await blind.getByRole('button', { name: 'Make public' }).click();
  await patient(blind.locator('.bpanel').getByText(/This browser could not check/)).toBeVisible();
  await patient(blind.getByRole('button', { name: 'Check now' })).toBeEnabled();
  await patient(blind.getByRole('link', { name: /Add to LinkedIn profile/ })).toBeVisible();
  await blind.getByRole('button', { name: 'Make private' }).click();
  await patient(blind.getByRole('button', { name: 'Make public' })).toBeVisible();
  await blind.close();

  // Thirteen months later, in this browser only: the certification expired and cannot be made public.
  const late = await context.newPage();
  await late.clock.install({ time: Date.now() + 400 * 864e5 });
  await late.goto('http://localhost:8898/exam/foundations');
  await patient(late.locator('.bpanel').getByText(/This certification expired on .* cannot be made public/)).toBeVisible();
  await patient(late.getByRole('button', { name: 'Make public' })).toHaveCount(0);
  await late.close();

  // A delete that fails keeps the results and the button, and says why.
  await page.route('**/api/exam/delete', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'We could not take your badge page down, so nothing was deleted. Try again in a minute.', badgeFailed: true }) }));
  await page.getByRole('button', { name: 'Delete my results' }).click();
  await patient(page.getByRole('alert')).toContainText('nothing was deleted');
  await patient(page.getByRole('button', { name: 'Delete my results' })).toBeEnabled();
  await patient(page.getByText('40 of 40')).toBeVisible();
  await page.unroute('**/api/exam/delete');
  await page.getByRole('button', { name: 'Delete my results' }).click();
  await patient(page.getByText('Your results are deleted.')).toBeVisible();
});

// The outline of the course is beside every lesson and lab. Where there is no room for it, a button opens it.
test('a lab and a lesson show the outline of their course, at every width', async ({ page }) => {
  for (const path of ['/labs/80-first-program', '/labs/90-tracker-api', '/courses/first-code/the-terminal']) {
    for (const width of [1440, 1181, 1100, 901, 375]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(path);
      const list = page.getByRole('navigation', { name: 'Course outline' }), open = page.getByRole('button', { name: 'Course outline' }), where = `${path} at ${width}`;
      if (await open.isVisible()) { expect(width, where).toBeLessThan(1181); await expect(list, where).toBeHidden(); await open.click(); await expect(open).toHaveAttribute('aria-expanded', 'true'); }
      await expect(list, where).toBeVisible();
      await expect(list.locator('[aria-current=page]'), where).toHaveAttribute('href', path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), where).toBeLessThanOrEqual(width);
    }
  }
});

test('a course with a certificate shows a sample of it, marked as a sample, in both languages', async ({ page }) => {
  for (const [path, name, word, person] of [['/courses/node-react', 'Sample certificate', 'SAMPLE', 'Your Name'], ['/uk/courses/node-react', 'Зразок сертифіката', 'ЗРАЗОК', 'Твоє Ім’я']]) {
    await page.goto(path);
    const samples = page.getByRole('img', { name });
    await expect(samples).toHaveCount(2);
    for (const one of await samples.all()) { await expect(one).toBeVisible(); await expect(one).toContainText(word); await expect(one).toContainText(person); }
  }
  await page.goto('/courses/docker');
  await expect(page.getByRole('img', { name: 'Sample certificate' }).last()).toContainText('8 of 10 right answers are needed to pass.');
});

// The Ship lesson links to the code. The sample certificate above it is drawn later, and must not push the code off the screen.
test('the link to LEARN_CODE in the Ship lesson ends at the code, in both languages', async ({ page }) => {
  test.skip(Boolean(process.env.BASE_URL), 'the code on the live site belongs to a person');
  for (const lang of ['', '/uk']) {
    await page.goto(`http://localhost:8899${lang}/courses/node-react/ship-it`);
    await page.locator('a[href$="/courses/node-react#learn-code"]').click();
    await expect(page).toHaveURL(new RegExp(`:8899${lang}/courses/node-react#learn-code$`));
    await expect(page.locator('#certificate [data-sample]')).toBeVisible();
    await expect(page.locator('#learn-code').getByRole('textbox', { name: 'LEARN_CODE' })).toBeInViewport({ ratio: 1 });
  }
});

// docs/adr/0022: the end of a course with a certificate. The local run has a pretend app: "broken" in the name does not pass.
test('the certificate: the code for Ship, a check that says what to fix, a pass, and the way to LinkedIn', async ({ page }) => {
  test.skip(Boolean(process.env.BASE_URL), 'a certificate on the live site belongs to a person');
  test.setTimeout(90_000);
  await page.route('https://badges.flisk.si/**', (r) => r.fulfill(pageAnswer(404)));
  await page.goto('http://localhost:8899/courses/node-react#certificate');
  const panel = page.locator('#certificate'), repo = panel.getByLabel('Your repository on GitHub'), check = panel.getByRole('button', { name: 'Check my app' });
  await expect(panel.getByRole('textbox', { name: 'LEARN_CODE' })).toHaveValue(/^[0-9A-HJKMNP-TV-Z]{20}$/);
  await expect(repo).toHaveValue('job-tracker');
  await repo.fill('broken');
  await check.click();
  await expect(panel.getByText('3 of 6 done.')).toBeVisible();
  await expect(panel.locator('[data-state="bad"]')).toHaveCount(3);
  await repo.fill('job-tracker');
  await check.click();
  await expect(panel.getByRole('heading', { name: 'Your app passed every check' })).toBeVisible();
  await expect(panel.locator('[data-state="ok"]')).toHaveCount(6);
  await expect(panel.locator('[data-sample]')).toHaveCount(0); // the real one takes the place of the sample
  await expect(panel.getByRole('img', { name: /^Course certificate: dev-learner, Node\.js and React on Flisk/ })).toBeVisible();
  await expect(panel.getByText('Private. Only you can see it here.')).toBeVisible();
  await panel.getByRole('button', { name: 'Make public' }).click();
  await expect(panel.getByText('This page checks when you open it and when you make the certificate public.')).toBeVisible();
  const add = new URL(await panel.getByRole('link', { name: 'Add to LinkedIn profile' }).getAttribute('href'));
  expect(add.searchParams.get('name')).toBe('Course: Node.js and React on Flisk');
  expect(add.searchParams.get('certUrl')).toMatch(/^https:\/\/badges\.flisk\.si\/learn\/[0-9A-HJKMNP-TV-Z]{12}\/$/);
  const { certificates } = await (await page.request.get('http://localhost:8899/api/badges/public.json')).json();
  expect(certificates).toMatchObject([{ badge: 'node-react', login: 'dev-learner', repo: 'job-tracker', host: 'job-tracker-dev-learner.app.flisk.si' }]);
});

// docs/adr/0031: the labs of a course. On the local run every command passes.
test('the certificate for labs comes with the last step, and its page says what was checked', async ({ page }) => {
  test.skip(Boolean(process.env.BASE_URL), 'a certificate on the live site belongs to a person');
  test.setTimeout(90_000);
  const site = 'http://localhost:8897', panel = page.locator('#certificate');
  await page.route('https://badges.flisk.si/**', (r) => r.fulfill(pageAnswer(404)));
  await page.goto(`${site}/courses/first-code#certificate`);
  await expect(panel.getByText('0 of 4 steps passed')).toBeVisible();
  await expect(panel.locator('[data-sample]')).toBeVisible();
  // A mark in the browser is not a step that the server saw.
  await page.evaluate(() => localStorage.setItem('learn:done', JSON.stringify({ '80-first-program': ['node', 'program', 'x', 'y'] })));
  await page.reload();
  await expect(panel.getByText('0 of 4 steps passed')).toBeVisible();
  await page.goto(`${site}/labs/80-first-program`);
  await page.request.post(`${site}/api/connect`, { data: { provider: 'e2b', key: 'a-pretend-key' }, headers: { origin: site } });
  await page.locator('[data-open]').click();
  await expect(page.locator('[data-shell]')).toBeVisible();
  const steps = page.locator('[data-step]');
  for (let i = 0; i < 4; i += 1) { await steps.nth(i).locator('[data-check]').click(); await expect(steps.nth(i).getByText('Step passed.')).toBeVisible({ timeout: 15_000 }); }
  await steps.nth(3).getByRole('link', { name: 'See your certificate: First Program in JavaScript' }).click();
  await expect(panel.getByRole('img', { name: /^Course certificate: dev-learner, First Program in JavaScript/ })).toBeVisible();
  await expect(panel.locator('.csheet')).toContainText('All 4 lab steps were checked by a command.');
  await expect.poll(() => panel.evaluate((e) => Math.round(e.getBoundingClientRect().top))).toBeLessThan(120); // the link ends at the certificate, right under the header
  await expect(panel.getByText('how many lab steps we checked, 4 of 4')).toBeVisible();
  await page.goto(`${site}/uk/exam/foundations`);
  await expect(page.getByText(/^Лаби пройдено/)).toBeVisible();
  await expect(page.getByText('Зараховані кроки лаб')).toBeVisible();
});

test('the test at the end of a course: not passed names the lessons, passed gives the certificate', async ({ page }) => {
  test.skip(Boolean(process.env.BASE_URL), 'a certificate on the live site belongs to a person');
  const site = 'http://localhost:8897', panel = page.locator('#certificate'), sets = panel.locator('fieldset');
  const answer = async (wrong) => { await expect(sets).toHaveCount(10); for (let i = 0; i < 10; i += 1) await sets.nth(i).getByText(i < wrong ? 'wrong one' : 'right', { exact: true }).click(); };
  await page.route('https://badges.flisk.si/**', (r) => r.fulfill(pageAnswer(404)));
  await page.goto(`${site}/courses/docker#certificate`);
  await panel.getByRole('button', { name: 'Start the test' }).click();
  await answer(3);
  // A page that was closed gives back the same questions and the choices.
  await page.reload();
  await panel.getByRole('button', { name: 'Continue the test' }).click();
  await expect(panel.locator('input:checked')).toHaveCount(10);
  await panel.getByRole('button', { name: 'Send my answers' }).click();
  await expect(panel.getByText('7 of 10 right. 8 are needed to pass.')).toBeVisible();
  await expect(panel.getByText(/^You can take the test again at/)).toBeVisible();
  await expect(panel.getByRole('button', { name: /the test$/ })).toHaveCount(0);
  await page.goto(`${site}/uk/courses/tilt#certificate`);
  await panel.getByRole('button', { name: 'Почати тест' }).click();
  await answer(2);
  await panel.getByRole('button', { name: 'Надіслати відповіді' }).click();
  await expect(panel.locator('.csheet')).toContainText('Основи Tilt для Flisk');
  await expect(panel.locator('.csheet')).not.toContainText('undefined'); // a course certificate has no end date
  await expect(panel.getByText('прохідний бал, 8 з 10')).toBeVisible();
  await page.goto(`${site}/exam/foundations`);
  await expect(page.getByText(/^Your course test passed on/)).toBeVisible();
});

// docs/adr/0022, part 7: the name on the certificate, the print and the pictures. The files are looked at, not only the buttons.
const pngSize = async (download) => { const b = readFileSync(await download.path()); return [b.subarray(1, 4).toString(), b.readUInt32BE(16), b.readUInt32BE(20)]; };
test('the certificate: a name with a live preview, one printed page, and the two pictures', async ({ page }) => {
  test.skip(Boolean(process.env.BASE_URL), 'a certificate on the live site belongs to a person');
  test.setTimeout(120_000);
  let fonts = true;
  await page.route('https://badges.flisk.si/**', (r) => r.fulfill(pageAnswer(404)));
  await page.route('https://raw.githubusercontent.com/**', (r) => (fonts ? r.fulfill({ path: 'web/fonts/inter-normal-400-cyrillic.woff2', contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' } }) : r.abort()));
  await page.addInitScript(() => { window.print = () => { window.printed = document.title; }; });
  await page.request.post('http://localhost:8898/api/exam/delete', { data: {}, headers: { origin: 'http://localhost:8898' } });
  await page.goto('http://localhost:8898/courses/node-react#certificate');
  const panel = page.locator('#certificate'), name = panel.getByLabel('Name on the certificate'), save = panel.getByRole('button', { name: 'Save name' }), sheet = panel.locator('.csheet');
  const print = panel.getByRole('button', { name: 'Print or save as PDF' }), post = panel.getByRole('button', { name: 'Download for LinkedIn' }), badge = panel.getByRole('button', { name: 'Download the badge' });
  await panel.getByRole('button', { name: 'Check my app' }).click();
  await expect(sheet).toContainText('github.com/dev-learner');
  await expect(panel.getByText('The QR code and the web address on it do not work yet.')).toBeVisible();
  // Make public comes first, and printing is still possible.
  expect(await panel.getByRole('button').allTextContents()).toEqual(['Save name', 'Make public', 'Print or save as PDF', 'Download for LinkedIn', 'Download the badge']);
  await expect(print).toBeEnabled();

  // The preview follows the typing. A bad name says why, and a name that is not saved cannot be printed.
  await expect(save).toBeDisabled();
  await name.fill('Ada 123');
  await expect(panel.getByText('Use only letters')).toBeVisible();
  await expect(save).toBeDisabled();
  await name.fill('Олександра  Приклад');
  await expect(sheet).toContainText('Олександра Приклад');
  await expect(print).toBeDisabled();
  await expect(panel.getByText('Save the name first.')).toBeVisible();
  await name.press('Enter');
  await expect(panel.getByText('Saved.', { exact: true })).toBeVisible();
  await expect(name).toHaveValue('Олександра Приклад');
  await expect(name).toBeFocused();
  await expect(panel.getByText('the name on the certificate, Олександра Приклад')).toBeVisible();

  // Every name stays inside its line, on the sheet and on the picture, also with the widest letters.
  const wide = await page.evaluate(async () => {
    const { sheet: big, post: small } = await import('/certificate-art.js'), out = [], box = document.createElement('div');
    document.body.append(box);
    for (const [draw, room, account] of [[big, 1690, 1340], [small, 704, 580]]) for (const letter of ['W', 'Ж', 'm', 'щ', '漢', 'ش', 'ஔ', 'é']) {
      const login = 'm'.repeat(39), text = letter.repeat(60);
      box.innerHTML = draw({ name: text, login, title: 'T', skills: 's', date: 'd', code: 'c', url: 'https://x', qr: [[true]], badge: { lines: ['a'], ribbon: 'b' } });
      const width = (t) => [...box.querySelectorAll('text')].find((x) => x.textContent === t).getComputedTextLength();
      if (width(text) > room || width(`github.com/${login}`) > account) out.push([letter, room, width(text), width(`github.com/${login}`)]);
    }
    box.remove();
    return out;
  });
  expect(wide).toEqual([]);

  // The print: one A4 page, landscape, only the sheet, and its text is text. Then the page is as before.
  const title = await page.title();
  await print.click();
  await expect.poll(() => page.evaluate(() => window.printed)).toBe('Course certificate - Олександра Приклад - Node.js and React on Flisk');
  for (const options of [{ preferCSSPageSize: true, printBackground: true }, { preferCSSPageSize: true, printBackground: false }, { format: 'Letter', landscape: true }, { format: 'A4', margin: { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' } }]) {
    const pdf = (await page.pdf(options)).toString('latin1');
    expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
    if (options.preferCSSPageSize) expect(pdf.match(/\/MediaBox\s*\[([^\]]+)\]/)[1].trim().split(/\s+/).map((v) => Math.round(Number(v)))).toEqual([0, 0, 842, 595]);
    expect(pdf).toMatch(/\/FontFile/);
    expect(pdf).not.toMatch(/\/Subtype\s*\/Image/);
  }
  await page.emulateMedia({ media: 'print' });
  expect(await page.evaluate(() => [...document.body.children].filter((x) => x.getClientRects().length).map((x) => x.className))).toEqual(['cprint']);
  await page.emulateMedia({ media: 'screen' });
  await panel.getByRole('heading', { name: /^Your course certificate/ }).click();
  await expect(page).toHaveTitle(title);
  await expect(page.locator('.cprint')).toHaveCount(0);

  // The two pictures, with the typeface and without it.
  const files = async () => {
    const [one] = await Promise.all([page.waitForEvent('download'), post.click()]);
    expect(one.suggestedFilename()).toMatch(/^flisk-certificate-[0-9A-HJKMNP-TV-Z]{12}\.png$/);
    expect(await pngSize(one)).toEqual(['PNG', 2400, 1254]);
    const [two] = await Promise.all([page.waitForEvent('download'), badge.click()]);
    expect(two.suggestedFilename()).toBe('flisk-badge-node-react.png');
    expect(await pngSize(two)).toEqual(['PNG', 1320, 1320]);
  };
  await files();
  await expect(panel.getByText('Saved. 1320 x 1320 pixels, with nothing behind the badge.')).toBeVisible();
  const clear = await page.evaluate(async () => {
    const { toPng } = await import('/certificate.js'), { badge: draw } = await import('/certificate-art.js');
    const { blob } = await toPng(draw({ lines: ['a'], ribbon: 'b' }), 1320, 1320), c = document.createElement('canvas').getContext('2d');
    c.drawImage(await createImageBitmap(blob), 0, 0, 300, 150);
    return [c.getImageData(1, 1, 1, 1).data[3], c.getImageData(150, 75, 1, 1).data[3]];
  });
  expect(clear).toEqual([0, 255]);
  fonts = false;
  await page.reload();
  await expect(sheet).toContainText('Олександра Приклад');
  await files();
  await expect(panel.getByText('The Flisk typeface did not load')).toBeVisible();

  // Public: the list has the name, and follows a change.
  const list = async () => (await (await page.request.get('http://localhost:8898/api/badges/public.json')).json()).certificates[0];
  await panel.getByRole('button', { name: 'Make public' }).click();
  await expect(panel.getByText('The QR code and the web address on it work when your page is live.')).toBeVisible();
  expect(await list()).toMatchObject({ login: 'dev-learner', name: 'Олександра Приклад' });
  await name.fill('Ada Example');
  await save.click();
  await expect(panel.getByText('Saved. Your public page shows it when it is built again')).toBeVisible();
  expect((await list()).name).toBe('Ada Example');
  await page.request.post('http://localhost:8898/api/exam/delete', { data: {}, headers: { origin: 'http://localhost:8898' } });
});

// docs/adr/0010: a step on your own computer is marked by the learner, kept apart from a checked step, and old progress stays valid.
test('a step for your own computer is marked by the learner and shown as not checked', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('learn:done')) localStorage.setItem('learn:done', JSON.stringify({ '20-embeddings': ['embed', 'search'] })); });
  await page.goto('/labs/20-embeddings');
  const step = page.locator('[data-step="db"]');
  await expect(step.getByText('Runs on your own computer, not on the one beside this lab.')).toBeVisible();
  await expect(step.locator('[data-check]')).toHaveCount(0);
  await expect(page.locator('[data-step="embed"]')).toHaveAttribute('data-done', '1');
  await step.getByRole('button', { name: 'I did this on my computer' }).click();
  await expect(step.getByText('Marked done by you. The site did not check this step.')).toBeVisible();
  await expect(step).toHaveAttribute('data-byself', '1');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('learn:self')))).toEqual({ '20-embeddings': ['db'] });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('learn:done')))).toEqual({ '20-embeddings': ['embed', 'search'] });
  await step.getByRole('button', { name: 'Done by you. Undo' }).click();
  await expect(step).not.toHaveAttribute('data-byself', '1');
});

test('a course names the handbook page, and the link opens the PDF at that page', async ({ page }) => {
  await page.goto('/courses/run');
  await expect(page.getByText('Read in the handbook').first()).toBeVisible();
  const link = page.getByRole('link', { name: 'Extended Edition, page 5' }).first();
  await expect(link).toHaveAttribute('href', '/flisk-handbook-extended.pdf#page=6');
  await expect(page.getByRole('navigation', { name: 'Course categories' })).toHaveCount(0);
  await expect(page.locator('.path a[aria-current]')).toHaveText(/Course/);
  await page.goto('/');
  await page.getByRole('link', { name: /AI Engineering/ }).first().click();
  expect(new URL(page.url()).hash).toBe('#ai');
});

test('the header fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/books');
  const box = await page.locator('header.nav').boundingBox();
  expect(box.height).toBeLessThanOrEqual(130);
  for (const name of ['Courses', 'Labs', 'Exam', 'Books', 'Ask']) await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name })).toBeVisible();
});

test('the exam keeps only a number from the server as its start time in this browser', async ({ page }) => {
  test.skip(Boolean(process.env.BASE_URL), 'an exam on the live site belongs to a person');
  const open = { started: '123', endsAt: Date.now() + 3_600_000, sendBy: Date.now() + 7_200_000, questions: [{ domain: 'run', q: 'Made-up question', answers: 1, options: ['one', 'two'] }] };
  await page.route('**/api/exam', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ open }) }));
  await page.goto('http://localhost:8897/exam/foundations');
  await expect(page.getByText('Question 1 of 1')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('learn:exam')).started)).toBe(123);
});

test('the terminal lesson has a computer, and Run sends its commands there', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'learn_name', value: 'ada', url: baseURL }]);
  const sent = [];
  await page.route(API, async (route) => {
    const path = new URL(route.request().url()).pathname, body = route.request().postDataJSON();
    sent.push([path, body]);
    return route.fulfill({ json: path === '/api/computer' ? { id: 'new-1', provider: 'upstash' } : path === '/api/file' ? { content: '', fresh: true, ok: true } : { exitCode: 0, output: '/home/u/lessons/first-code' } });
  });
  await page.goto('/courses/first-code/the-terminal');
  const panel = page.locator('[data-computer]');
  await expect(panel.locator('[data-open]')).toBeVisible();
  await page.getByRole('button', { name: 'Run', exact: true }).first().click();
  await expect(panel).toHaveAttribute('data-state', 'running');
  await expect(panel.locator('[data-term]')).toContainText('/home/u/lessons/first-code');
  await panel.locator('[name="command"]').fill('ls');
  await panel.locator('[name="command"]').press('Enter');
  await expect(panel.locator('[data-term]')).toContainText('$ ls');
  expect(sent.at(-1)).toEqual(['/api/run', { computer: 'new-1', course: 'first-code', command: 'ls' }]);
  // The next lesson uses the same computer, and its file is kept under the course.
  await page.goto('/courses/first-code/your-first-program');
  await expect(panel).toHaveAttribute('data-state', 'running');
  await page.getByRole('button', { name: 'Edit price.js' }).click();
  await page.getByLabel('File contents').fill('console.log(1)');
  await page.getByRole('button', { name: 'Save to the computer' }).click();
  await expect(panel.getByText('price.js (saved)')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('learn:files')))).toEqual({ 'course:first-code': { 'price.js': 'console.log(1)' } });
});

test('on a phone, the computer is on the first screen of a lesson and a lab', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ['/courses/first-code/the-terminal', '/labs/80-first-program']) {
    await page.goto(path);
    expect((await page.locator('[data-computer]').boundingBox()).y, path).toBeLessThan(600);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375);
  }
});

test('text that is not saved survives a look at the terminal, and Run goes back to it', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'learn_name', value: 'ada', url: baseURL }]);
  await page.route(API, async (route) => {
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({ json: path === '/api/computer' ? { id: 'new-1', provider: 'e2b' } : path === '/api/file' ? { content: 'old', ok: true, folder: '/home/u' } : { exitCode: 0, output: 'Total: 10', folder: '~/lessons/first-code/my-first-tool' } });
  });
  await page.goto('/courses/first-code/your-first-program');
  const panel = page.locator('[data-computer]'), text = page.getByLabel('File contents');
  await panel.getByRole('button', { name: 'Edit price.js' }).click();
  await text.fill('new');
  await expect(panel.getByText('price.js (not saved)')).toBeVisible();
  await panel.getByRole('button', { name: 'Terminal' }).click();
  await expect(text).toBeHidden();
  await panel.getByRole('button', { name: 'Edit price.js' }).click();
  await expect(text).toHaveValue('new');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(panel.locator('[data-term]')).toContainText('Total: 10');
  await expect(panel.locator('[data-folder]')).toHaveText('~/lessons/first-code/my-first-tool');
  await panel.locator('[name="command"]').press('ArrowUp');
  await expect(panel.locator('[name="command"]')).toHaveValue('node price.js 4 2.5');
  // The next page does not guess the folder: cd is kept on the computer, so only a command can tell.
  await page.goto('/courses/first-code/the-terminal');
  await expect(panel.locator('[data-folder]')).toBeEmpty();
  await page.getByRole('button', { name: 'Run', exact: true }).first().click();
  await expect(panel.locator('[data-folder]')).toHaveText('~/lessons/first-code/my-first-tool');
});

// From here the computer is a real shell (LEARN_DEV_SHELL), so what the lesson promises has to be what happens.
test.describe('a lesson on a computer that runs its commands', () => {
  test.skip(Boolean(process.env.BASE_URL), 'needs the local stand-in for Fleet');
  const SITE = 'http://localhost:8899';
  const start = async (page) => {
    await page.goto(`${SITE}/courses/first-code/the-terminal`);
    const panel = page.locator('[data-computer]');
    await page.getByRole('button', { name: 'Run', exact: true }).first().click();
    // The first test has no provider yet and pastes a key; the stand-in keeps it for the next one.
    await expect(panel.locator('[data-connect], [data-shell]').filter({ visible: true })).toBeVisible();
    if (await panel.locator('[data-connect]').isVisible()) {
      await panel.locator('[name="key"]').fill('a-long-test-key');
      await panel.getByRole('button', { name: 'Connect and open' }).click();
      await expect(panel).toHaveAttribute('data-state', 'running');
      await page.getByRole('button', { name: 'Run', exact: true }).first().click();
    }
    await expect(panel.locator('[data-folder]')).toHaveText('~/lessons/first-code/my-first-tool');
    return panel;
  };
  const program = async (page, panel) => {
    await page.goto(`${SITE}/courses/first-code/your-first-program`);
    await panel.getByRole('button', { name: 'Edit price.js' }).click();
    await page.getByLabel('File contents').fill(await page.locator('.prose pre code.language-js').first().textContent());
    await page.getByRole('button', { name: 'Save to the computer' }).click();
    await expect(panel.getByText('price.js (saved)')).toBeVisible();
  };
  test('the first two lessons work from beginning to end', async ({ page }) => {
    const panel = await start(page), term = panel.locator('[data-term]');
    await expect(term).toContainText('/lessons/first-code\n');
    await program(page, panel);
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(term).toContainText('Total: 10');
  });
  test('when the computer has stopped, Run opens a new one, puts the file back and runs', async ({ page }) => {
    const panel = await start(page), term = panel.locator('[data-term]');
    await program(page, panel);
    const old = await page.evaluate(() => JSON.parse(localStorage.getItem('learn:computer')));
    // Fleet loses the computer behind the page's back, as a provider does after an hour.
    await page.evaluate((computer) => fetch('/api/stop', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ computer }) }), old);
    await page.reload();
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(term).toContainText('This is a new one.');
    await expect(term).toContainText('Total: 10');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('learn:computer')))).not.toBe(old);
  });
});

// docs/adr/0023 and 0025: Ukrainian is a choice. The page, what appears on it later, and the certificate.
test.describe('in Ukrainian', () => {
  test.use({ locale: 'uk-UA' });
  test('the first page follows the browser until somebody chooses, and other addresses stay what they are', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/uk$/);
    await page.goto('/labs/90-tracker-api');
    await expect(page).toHaveURL(/\/labs\/90-tracker-api$/);
    await page.getByRole('link', { name: 'Українська' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Збудуй API і замкни його' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'uk');
    await page.getByRole('link', { name: 'English', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Build the API, and lock it' })).toBeVisible();
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Українська' })).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });
  test('the certificate has a language of its own', async ({ page }) => {
    test.skip(Boolean(process.env.BASE_URL), 'a certificate on the live site belongs to a person');
    await page.route('https://badges.flisk.si/**', (r) => r.fulfill(pageAnswer(404)));
    await page.goto('http://localhost:8897/uk/courses/node-react#certificate');
    const panel = page.locator('#certificate'), sheet = panel.locator('.csheet');
    await panel.getByLabel('Твій репозиторій на GitHub').fill('job-tracker');
    await panel.getByRole('button', { name: 'Перевірити мій застосунок' }).click();
    await expect(sheet).toContainText('СЕРТИФІКАТ КУРСУ');
    await panel.getByLabel('English').check();
    await expect(sheet).toContainText('COURSE CERTIFICATE');
    await page.reload();
    await expect(panel.locator('.csheet')).toContainText('COURSE CERTIFICATE');
    await expect(panel.getByRole('button', { name: 'Зробити публічним' })).toBeVisible();
  });
});
