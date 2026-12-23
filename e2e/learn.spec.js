import { expect, test } from '@playwright/test';

const LAB = '10-local-model';

test('the main pages open signed out, with no script errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const [path, heading] of [['/', 'Learn Flisk by doing it'], ['/labs', 'Labs'], ['/certification', 'Flisk Foundations'], ['/exam', 'Practice exam 1'], ['/ask', 'Ask the docs'], ['/books', 'The handbook books']]) {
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

test('checking a lab step signed out asks for GitHub sign-in, and nothing else', async ({ page }) => {
  await page.goto(`/labs/${LAB}`);
  for (const n of [1, 2, 3]) await expect(page.getByRole('button', { name: `Check step ${n}` })).toBeVisible();
  await page.getByRole('button', { name: 'Check step 1' }).click();
  await expect(page.getByText('Sign in first: the check runs on your computer.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start free with GitHub' })).toBeVisible();
});

test('steps finished on practice.flisk.si arrive with the learner', async ({ page }) => {
  await page.goto('/labs/01-installed#done=01-installed:version,doctor');
  await expect(page.locator('[data-step="version"]')).toHaveAttribute('data-done', '1');
  expect(new URL(page.url()).hash).toBe('');
});

test('no page is wider than a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const path of ['/', '/books', `/labs/${LAB}`, '/courses/run', '/courses/publish/pages-or-ship', '/exam']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375);
  }
});

test('/auth/login sends the learner to the Flisk sign-in', async ({ request }) => {
  test.skip(process.env.BASE_URL !== 'https://learn.flisk.si', 'needs the live sign-in key');
  const res = await request.get('/auth/login', { maxRedirects: 0 });
  expect(res.status()).toBe(302);
  expect(res.headers().location).toMatch(/^https:\/\/login\.flisk\.si\/start\?return=https%3A%2F%2Flearn\.flisk\.si%2Fauth%2Fdone/);
});

test('a computer that stopped on its own is let go, and a new one opens and takes files', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'learn_name', value: 'ada', url: baseURL }]);
  await page.addInitScript(() => { if (!sessionStorage.seeded) { sessionStorage.seeded = '1'; localStorage.setItem('learn:computer', JSON.stringify('upstash_old')); } });
  const saved = [];
  await page.route('**/api/*', async (route) => {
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
  await expect(panel).toHaveAttribute('data-state', 'off');
  await expect(panel.getByText('That computer has stopped')).toBeVisible();
  await panel.locator('[data-open]').click();
  await expect(panel).toHaveAttribute('data-state', 'running');
  page.once('dialog', (d) => d.accept('anna.md'));
  await page.getByRole('button', { name: 'Add a file to interviews/' }).click();
  await page.getByLabel('File contents').fill('20 claims a day');
  await page.getByRole('button', { name: 'Save to the computer' }).click();
  await expect(panel.getByText('interviews/anna.md (saved)')).toBeVisible();
  expect(saved).toEqual([{ computer: 'upstash_new', lab: '50-discovery', path: 'interviews/anna.md', content: '20 claims a day' }]);
});

test('the real exam: a closed page loses nothing, and the result can be deleted', async ({ page }) => {
  test.skip(Boolean(process.env.BASE_URL), 'an exam on the live site belongs to a person');
  test.setTimeout(90_000); // 40 questions, one by one: more than the usual 30 seconds on a busy computer
  await page.goto('/exam/foundations');
  await expect(page.getByRole('link', { name: 'Sign in with GitHub to start' })).toBeVisible();
  await page.goto('http://localhost:8897/exam/foundations');
  page.on('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Start the exam' }).click();
  for (let i = 1; i <= 40; i += 1) {
    await expect(page.getByText(`Question ${i} of 40`)).toBeVisible();
    // The local run has made-up questions whose right options say so.
    for (const box of await page.locator('label.opt', { hasText: 'right' }).all()) await box.locator('input').check();
    if (i === 20) {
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
  await expect(page.getByRole('heading', { level: 1, name: 'You passed' })).toBeVisible();
  await expect(page.getByText('40 of 40 right')).toBeVisible();
  await page.getByRole('button', { name: 'See all my results' }).click();
  await expect(page.getByText(/You can start your next exam on/)).toBeVisible();
  await page.getByRole('button', { name: 'Delete my results' }).click();
  await expect(page.getByText('Your results are deleted.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start the exam' })).toHaveCount(0);
});

// docs/adr/0010: a step on your own computer is marked by the learner, kept apart from a checked step, and old progress stays valid.
test('a step for your own computer is marked by the learner and shown as not checked', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('learn:done')) localStorage.setItem('learn:done', JSON.stringify({ '20-embeddings': ['embed', 'search'] })); });
  await page.goto('/labs/20-embeddings');
  const step = page.locator('[data-step="db"]');
  await expect(step.getByText('Runs on your own computer, not on the Fleet computer.')).toBeVisible();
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
  await expect(page.locator('.path a[aria-current="step"]')).toHaveText(/Course/);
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
