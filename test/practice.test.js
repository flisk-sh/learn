import { beforeAll, describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { labById, LAB_IDS } from '../src/labs.js';
import { PRACTICE_URL, labPage } from '../src/site.js';
import { practiceClient, practiceReady, startPractice, STARTS_PER_DAY } from '../src/practice.js';
import { verifyServiceJwt } from '../src/service-jwt.js';
import { handle } from '../src/index.js';

const KID = '202612241200';
const PLATFORM = 'https://platform.flisk.si';
const NOW = 1_800_000_000_000;
let priv, pub;
beforeAll(async () => {
  const p = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
  const text = async (format, key) => Buffer.from(await crypto.subtle.exportKey(format, key)).toString('base64url');
  [priv, pub] = await Promise.all([text('pkcs8', p.privateKey), text('raw', p.publicKey)]);
});
const env = () => ({ [`FS1_KEY_${KID}`]: priv });
const memoryCache = () => { const m = new Map(); return { match: async (r) => (m.has(r.url) ? new Response(m.get(r.url)) : undefined), put: async (r, res) => { m.set(r.url, await res.text()); } }; };
const recorder = (answer = { id: 'practice-0123456789ab', expires: NOW + 86400_000 }, status = 200) => {
  const sent = [];
  return { sent, fetchImpl: async (url, init) => (sent.push({ url, ...init }), Response.json(answer, { status })) };
};
// What Platform's caller list says about learn (flisk-sh/platform worker/service-callers.js).
const RULES = { actions: ['practice_start', 'practice_end', 'project_list', 'project_add'], why: ['person'], practice: ['practice_end', 'project_list', 'project_add'] };
const claims = (req, action) => verifyServiceJwt(req.headers.authorization.replace('Bearer ', ''), { callers: { learn: { ...RULES, keys: { [KID]: pub } } }, aud: PLATFORM, action, now: Date.now() / 1000 });

describe('starting a practice session without a person', () => {
  test('is signed as learn, with the login flisk-learn, an ordinary token and no GitHub id', async () => {
    const { sent, fetchImpl } = recorder();
    const got = await startPractice(env(), { cache: memoryCache(), fetchImpl, now: NOW });
    expect(got.id).toBe('practice-0123456789ab');
    expect([sent[0].method, sent[0].url]).toEqual(['POST', `${PLATFORM}/service/practice`]);
    const jwt = sent[0].headers.authorization.replace('Bearer ', '');
    expect(JSON.parse(Buffer.from(jwt.split('.')[0], 'base64url')).typ).toBe('flisk-service+jwt');
    const c = await verifyServiceJwt(jwt, { callers: { learn: { ...RULES, keys: { [KID]: pub } } }, aud: PLATFORM, action: 'practice_start', now: Date.now() / 1000 });
    expect(c).toMatchObject({ iss: 'learn', login: 'flisk-learn', action: 'practice_start' });
    expect(c).not.toHaveProperty('githubId');
    expect(c).not.toHaveProperty('mode');
  });

  test('is limited to 20 a day, and Platform is not asked past it', async () => {
    const { sent, fetchImpl } = recorder();
    const cache = memoryCache();
    for (let i = 0; i < STARTS_PER_DAY; i++) expect((await startPractice(env(), { cache, fetchImpl, now: NOW })).id).toBeTruthy();
    const over = await startPractice(env(), { cache, fetchImpl, now: NOW });
    expect(over).toMatchObject({ status: 429 });
    expect(sent).toHaveLength(STARTS_PER_DAY);
    expect((await startPractice(env(), { cache, fetchImpl, now: NOW + 86400_000 })).id).toBeTruthy();
    expect((await startPractice({ ...env(), LEARN_PRACTICE_PER_DAY: '1' }, { cache: memoryCache(), fetchImpl, now: NOW })).id).toBeTruthy();
  });

  test('starts nothing without a key or without a place to count', async () => {
    const { sent, fetchImpl } = recorder();
    expect(practiceReady({})).toBe(false);
    expect(await startPractice({}, { cache: memoryCache(), fetchImpl })).toMatchObject({ status: 503 });
    expect(await startPractice(env(), { fetchImpl })).toMatchObject({ status: 503 });
    expect(sent).toHaveLength(0);
  });

  test('says what went wrong when Platform refuses or does not answer', async () => {
    expect(await startPractice(env(), { cache: memoryCache(), ...recorder({ error: 'Too many practice sessions today.' }, 429) })).toEqual({ error: 'Too many practice sessions today.', status: 429 });
    expect(await startPractice(env(), { cache: memoryCache(), ...recorder({}, 200) })).toMatchObject({ status: 502 });
    expect(await startPractice(env(), { cache: memoryCache(), fetchImpl: async () => { throw new Error('down'); } })).toMatchObject({ status: 502 });
  });
});

describe('acting inside a session', () => {
  test('uses practice tokens that name the session, of the practice type, with no GitHub id', async () => {
    const { sent, fetchImpl } = recorder({ projects: [] });
    const c = practiceClient(env(), 'practice-0123456789ab', fetchImpl);
    const calls = [[() => c.list(), 'project_list', 'GET', '/service/projects'], [() => c.add('lab.example.com'), 'project_add', 'POST', '/service/projects'], [() => c.end(), 'practice_end', 'DELETE', '/service/practice']];
    for (const [go, action, method, path] of calls) {
      await go();
      const req = sent.at(-1);
      expect([req.method, req.url]).toEqual([method, PLATFORM + path]);
      expect(JSON.parse(Buffer.from(req.headers.authorization.split('.')[0].replace('Bearer ', ''), 'base64url')).typ).toBe('flisk-service-practice+jwt');
      expect(await claims(req, action)).toMatchObject({ iss: 'learn', login: 'practice-0123456789ab', mode: 'practice', owner: 'practice:practice-0123456789ab' });
    }
    expect(JSON.parse(sent[1].body)).toEqual({ site: 'lab.example.com' });
  });

  test('cannot name a real person: the login must be a practice id', async () => {
    const c = practiceClient(env(), 'ana', recorder().fetchImpl);
    await expect(c.list()).rejects.toMatchObject({ reason: 'mode' });
  });
});

describe('no visitor can start it', () => {
  test('no route of the Worker, and nothing that imports it, but its own tests', () => {
    const files = ['index.js', 'site.js', 'answer.js', 'exam.js', 'books.js', 'fleet.js', 'labs.js'].map((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8'));
    for (const text of files) expect(text).not.toMatch(/practice\.js|startPractice|practiceClient/);
  });
  test('a visitor, signed in or not, gets nothing at the paths it would use', async () => {
    for (const path of ['/api/practice', '/service/practice', '/api/practice/start']) {
      for (const method of ['GET', 'POST']) {
        const res = await handle(new Request(`https://learn.flisk.si${path}`, { method, headers: { origin: 'https://learn.flisk.si', cookie: 'learn_name=ada' } }), { PUBLIC_ORIGIN: 'https://learn.flisk.si', SESSION_SECRET: 's', ...env() }, { fetchImpl: async () => { throw new Error('no call'); }, cache: memoryCache() });
        expect(res.status).toBeGreaterThanOrEqual(400);
      }
    }
  });
});

describe('"Try it safely" on a lab page', () => {
  const course = { id: 'flisk', title: 'Flisk', chapters: [] };
  const page = (id) => { const lab = labById(id); return labPage(course, { lab, title: lab.title }); };
  const labs = LAB_IDS.filter((id) => labById(id).platform);

  test('is on the labs that use Flisk Platform, and only there', () => {
    expect(labs).toEqual(['75-salon-ship', '76-salon-launch']);
    for (const id of LAB_IDS) expect(String(page(id)).includes('data-safe')).toBe(labs.includes(id));
  });
  test('points to Platform\'s own practice page, hidden until the page knows a person is signed in', () => {
    const html = String(page('75-salon-ship'));
    expect(PRACTICE_URL).toBe('https://platform.flisk.si/practice');
    expect(html).toMatch(/<div class="c safe" data-safe hidden>/);
    expect(html).toContain(`href="${PRACTICE_URL}">Try it safely</a>`);
    expect(readFileSync(new URL('../web/app.js', import.meta.url), 'utf8')).toMatch(/if \(who\) \{[\s\S]*data-safe[\s\S]*hidden = false/);
  });
  test('speaks about the learner\'s own work, never about testing or finding bugs', () => {
    const text = String(page('75-salon-ship')).match(/<div class="c safe"[\s\S]*?<\/div>/)[0];
    expect(text).not.toMatch(/\btest|\bbug|\bQA\b/i);
    expect(text).toMatch(/your client/);
  });
});
