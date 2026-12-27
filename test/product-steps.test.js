// A lab step that uses a Flisk product reports a failure to Flisk Traces (docs/adr/0018), without anything from the learner.
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { build } from '../scripts/build.mjs';
import { labsData, productOf } from '../scripts/labs-data.mjs';
import { handle } from '../src/index.js';
import { esc, shownCommand } from '../src/site.js';
import { fliskSession } from '../src/flisk-session.js';

const { labs } = labsData();
const { pages, courses } = build();
const KID = '202612210923';
const key = Buffer.from(await crypto.subtle.exportKey('pkcs8', (await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify'])).privateKey)).toString('base64url');

async function post(path, body, { exitCode = 0, origin = 'https://learn.flisk.si', cache, traces = () => ({ ok: true }) } = {}) {
  const rows = [], work = [];
  const env = { PUBLIC_ORIGIN: 'https://learn.flisk.si', SESSION_SECRET: 'test-secret', [`FS1_KEY_${KID}`]: key, FLEET_URL: 'https://fleet.test', TRACES: { report: async (r) => { rows.push(r); return traces(); } } };
  const cookie = (await fliskSession({ slug: 'learn', days: 7 }).cookie(env, { login: 'ada', id: 7 }, Date.now())).split(';')[0];
  const fetchImpl = async () => Response.json({ exitCode, stdout: 'ada secret output', stderr: '' });
  const res = await handle(new Request(`https://learn.flisk.si${path}`, { method: 'POST', headers: { origin, 'content-type': 'application/json', ...(path === '/api/check' && { cookie }) }, body: JSON.stringify(body) }), env, { fetchImpl, cache, ctx: { waitUntil: (p) => work.push(p) } });
  await Promise.all(work);
  return { status: res.status, body: await res.json(), rows };
}

describe('a failed step', () => {
  const at = { computer: 'pod-1', lab: '75-salon-ship' };
  test('is one row with the product, the lab and the step, and no output', async () => {
    const { body, rows } = await post('/api/check', { ...at, step: 'found' }, { exitCode: 22 });
    expect(body.ok).toBe(false);
    expect(rows).toEqual([{ route: '/labs/75-salon-ship', kind: 'unexpected', why: 'Citable: step found failed, exit 22' }]);
  });
  test('that passes, or uses no product, is not reported', async () => {
    expect((await post('/api/check', { ...at, step: 'found' })).rows).toEqual([]);
    expect((await post('/api/check', { ...at, step: 'decision' }, { exitCode: 1 })).rows).toEqual([]);
  });
  test('that runs the Flisk CLI counts, though its lab names no product', async () => {
    const { rows } = await post('/api/check', { computer: 'pod-1', lab: '02-scaffold', step: 'project' }, { exitCode: 1 });
    expect(rows).toEqual([{ route: '/labs/02-scaffold', kind: 'unexpected', why: 'Flisk CLI: step project failed, exit 1' }]);
  });
  test('because the learner is not done yet (exit 3) is not reported, and gets a kind hint', async () => {
    const { body, rows } = await post('/api/check', { computer: 'pod-1', lab: '73-salon-ready', step: 'readme' }, { exitCode: 3 });
    expect(rows).toEqual([]);
    expect(body.hints[0]).toStartWith('Almost.');
  });
});

describe('the buttons', () => {
  const at = { lab: '76-salon-launch', step: 'customers' };
  test('work without a sign-in, and send only words from the lab', async () => {
    const failed = await post('/api/report', { ...at, answer: 'failed', note: 'my name is Ada' });
    expect(failed.body).toEqual({ ok: true, kept: true });
    expect(failed.rows).toEqual([{ route: '/labs/76-salon-launch', kind: 'unexpected', why: 'Grow: step customers failed, a learner says' }]);
    expect((await post('/api/report', { ...at, answer: 'could-not-try' })).rows[0].why).toBe('Grow: step customers could not be tried');
    expect((await post('/api/report', { ...at, answer: 'run' })).rows[0].why).toBe('Grow: step customers failed in the monthly run');
  });
  test('tell the monthly run the truth when Traces refuses a row or is down', async () => {
    expect((await post('/api/report', { ...at, answer: 'run' })).body.kept).toBe(true);
    expect((await post('/api/report', { ...at, answer: 'run' }, { traces: () => ({ ok: false, error: 'too many' }) })).body).toEqual({ ok: true, kept: false });
    expect((await post('/api/report', { ...at, answer: 'run' }, { traces: () => { throw new Error('down'); } })).body).toEqual({ ok: true, kept: false });
  });
  test('refuse another answer, an unknown step, a step with no product and another site', async () => {
    for (const bad of [{ ...at, answer: 'hello' }, { ...at, answer: 'constructor' }, { ...at, step: 'nope', answer: 'failed' }, { lab: '72-salon-build', step: 'page', answer: 'failed' }, {}]) {
      const r = await post('/api/report', bad);
      expect([r.status, r.rows]).toEqual([400, []]);
    }
    expect((await post('/api/report', { ...at, answer: 'failed' }, { origin: 'https://evil.example' })).status).toBe(403);
  });
  test('stop counting after 60 a day from one visitor', async () => {
    const kept = new Map();
    const cache = { match: async (r) => kept.get(r.url)?.clone(), put: async (r, res) => { kept.set(r.url, res); } };
    let sent = 0;
    for (let i = 0; i < 65; i++) sent += (await post('/api/report', { ...at, answer: 'failed' }, { cache })).rows.length;
    expect(sent).toBe(60);
  });
});

describe('the course', () => {
  const platform = courses.find((c) => c.id === 'platform');
  test('has five parts, and each ends with a lab', () => {
    expect(platform.chapters).toHaveLength(5);
    for (const ch of platform.chapters) expect(ch.items.at(-1).lab, ch.title).toBeTruthy();
  });
  test('no step for a developer only opens one of our checkers (docs/adr/0021)', () => {
    const checkers = ['README Score', 'README Diagram', 'Link Preview', 'Citable', 'Email Domain Score', 'Actions Pin Check', 'Still Supported', 'Real Package'];
    const built = ['platform', 'node-react'].flatMap((id) => courses.find((c) => c.id === id).chapters.flatMap((ch) => ch.items)).filter((i) => i.lab).map((i) => i.lab);
    expect(built.length).toBeGreaterThan(10);
    const opens = built.flatMap((l) => l.steps.filter((x) => x.hand && checkers.includes(x.product)).map((x) => `${l.id} ${x.id}`));
    expect(opens).toEqual([]);
  });
  test('uses 20 products (docs/adr/0021)', () => {
    expect(new Set(platform.chapters.flatMap((ch) => ch.items).filter((i) => i.lab).flatMap((i) => i.lab.steps.map((s) => s.product)).filter(Boolean)).size).toBe(20);
  });
  test('shows both buttons on a product step only', () => {
    const html = pages.get('/labs/72-salon-build');
    expect(html).toContain('data-report="failed" data-of="translate"');
    expect(html).not.toContain('data-of="page"');
  });
  test('says before a button is pressed what is sent, once in each lab with a product step', () => {
    for (const lab of Object.values(labs)) {
      const uses = lab.steps.some((s) => s.product);
      const html = pages.get(`/labs/${lab.id}`);
      expect(html.split('data-notice').length - 1, lab.id).toBe(uses ? 1 : 0);
      if (uses) expect(html.indexOf('data-notice'), lab.id).toBeLessThan(html.indexOf('<ol class="steps">'));
    }
    expect(pages.get('/labs/72-salon-build')).toContain('Never your name, your files or the output.');
  });
  test('never sends the learner to look for faults on a site of Flisk', () => {
    const lesson = readFileSync(new URL('../content/lessons/platform/check-a-site-without-signing-in.md', import.meta.url), 'utf8');
    expect(lesson).not.toMatch(/one of Flisk's/);
  });
  test('a copied command never closes the terminal of the learner', async () => {
    let seen = 0;
    for (const lab of Object.values(labs)) for (const step of lab.steps.filter((x) => /\bexit \d/.test(x.cmd))) {
      seen++;
      expect(pages.get(`/labs/${lab.id}`), `${lab.id} ${step.id}`).toContain(`<pre><code>${esc(`(${step.cmd})`)}</code></pre>`);
      const run = Bun.spawnSync(['bash', '-n', '-c', shownCommand(step.cmd)]);
      expect(run.exitCode, `${lab.id} ${step.id}`).toBe(0);
    }
    expect(seen).toBeGreaterThan(10);
    const run = Bun.spawnSync(['bash', '-c', `${shownCommand('false || exit 3')}\necho still here`]);
    expect(run.stdout.toString()).toBe('still here\n');
  });
  test('the server in the solution sends the website and nothing else from the folder', () => {
    const lesson = readFileSync(new URL('../content/lessons/platform/an-ai-receptionist.md', import.meta.url), 'utf8');
    const server = readFileSync(new URL('../solutions/74-salon-receptionist/server.mjs', import.meta.url), 'utf8');
    expect(lesson).toContain(server.split('\n').slice(1).join('\n')); // what the lesson shows is what runs
  });
  test('a shared link has a picture', () => {
    const html = pages.get('/courses/platform');
    expect(html).toContain('<meta property="og:image" content="https://learn.flisk.si/og.png">');
    const png = readFileSync(new URL('../web/og.png', import.meta.url));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(png.length).toBeLessThan(300_000);
  });
  test('no step sends a key or changes something at a product', () => {
    for (const lab of Object.values(labs)) for (const s of lab.steps.filter((x) => x.product && !x.hand)) expect(s.cmd, `${lab.id} ${s.id}`).not.toMatch(/authorization|DELETE|PUT|create_|publish/i);
  });
  test('speaks about building and shipping, never about testing Flisk', () => {
    const texts = platform.chapters.flatMap((ch) => ch.items).map((i) => (i.lab ? JSON.stringify(i.lab) : i.html));
    for (const text of [platform.title, platform.text, ...texts]) expect(text).not.toMatch(/you are the test|find what breaks|tester|report a bug|\bbugs?\b/i);
  });
  test('a product name that could carry something else is refused', () => {
    expect(() => productOf({ id: 'x' }, { id: 'y', product: 'a@b.c' })).toThrow('product');
  });
});
