import { expect, test } from '@playwright/test';

const LAB = '10-local-model';

test('the main pages open signed out, with no script errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const [path, heading] of [['/', 'Learn Flisk by doing it'], ['/labs', 'Labs'], ['/certification', 'Flisk Foundations'], ['/exam', 'Practice exam 1'], ['/ask', 'Ask the docs']]) {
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
  for (const path of ['/', `/labs/${LAB}`, '/courses/run', '/courses/publish/pages-or-ship', '/exam']) {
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
