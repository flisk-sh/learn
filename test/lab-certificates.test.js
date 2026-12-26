// The certificate for the labs of a course (ADR 31): only a command that passed on the learner's computer counts, and nothing the browser says.
import { beforeAll, describe, expect, test } from 'bun:test';
import { memoryExam } from '../scripts/memory-exam.mjs';
import { catalog } from '../scripts/build.mjs';
import { CERTIFICATES } from '../src/certificate-kinds.js';
import { fliskSession } from '../src/flisk-session.js';
import { handle } from '../src/index.js';
import { labRule, rulesFor } from '../src/lab-certificates.js';
import { isSelfStep } from '../src/lab-steps.js';
import { coursePage } from '../src/site.js';

const ORIGIN = 'https://learn.flisk.si', DAY = 86_400_000;
const auth = fliskSession({ slug: 'learn', days: 7 });
const { courses } = catalog();
const labsOf = (c) => c.chapters.flatMap((ch) => ch.items).filter((i) => i.lab).map((i) => i.lab);

let fleetKey;
beforeAll(async () => {
  const { privateKey } = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
  fleetKey = Buffer.from(await crypto.subtle.exportKey('pkcs8', privateKey)).toString('base64url');
});

function site() {
  let time = Date.UTC(2027, 0, 5, 12);
  const memory = memoryExam({ now: () => time }), app = { exitCode: 0 };
  const env = { PUBLIC_ORIGIN: ORIGIN, SESSION_SECRET: 'test-secret', EXAM: memory.EXAM, EXAM_QUESTIONS: memory.EXAM_QUESTIONS, FS1_KEY_202612241200: fleetKey, FLEET_URL: 'https://fleet.test' };
  const fetchImpl = async () => (await app.during?.(), Response.json({ exitCode: app.exitCode, stdout: 'out', stderr: '' }));
  const person = (login, id) => async (method, path, body) => {
    const cookie = login ? (await auth.cookie(env, { login, id }, Date.now())).split(';')[0] : '';
    const res = await handle(new Request(`${ORIGIN}${path}`, method === 'GET' ? { headers: { cookie } } : { method, headers: { origin: ORIGIN, cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) }), env, { fetchImpl });
    return { status: res.status, body: await res.json() };
  };
  return { env, app, person, object: memory.object, wait: (ms) => { time += ms; } };
}
const press = (me, key) => { const [lab, step] = key.split(':'); return me('POST', '/api/check', { computer: 'pod-1', lab, step }); };
const passAll = async (me, kind) => { let last; for (const key of labRule(kind).need) last = await press(me, key); return last; };
const mine = async (me, kind) => (await me('GET', `/api/certificate?course=${kind}`)).body;

describe('which steps count', () => {
  test('every step that a command checks on the Fleet computer, and the others are counted apart', () => {
    for (const [kind, { work }] of Object.entries(CERTIFICATES)) {
      if (work !== 'labs') { expect(labRule(kind)).toBeNull(); continue; }
      const steps = labsOf(courses.find((c) => c.id === kind)).flatMap((l) => l.steps.map((s) => [`${l.id}:${s.id}`, isSelfStep(s)]));
      expect(labRule(kind)).toMatchObject({ need: steps.filter(([, own]) => !own).map(([key]) => key), own: steps.filter(([, own]) => own).length });
      expect(labRule(kind).need.length, kind).toBeGreaterThan(2);
    }
    for (const no of ['docker', '__proto__', 'constructor', undefined]) expect(labRule(no)).toBeNull();
  });
  test('a course whose labs Learn can check has a certificate, and its page says the same numbers', () => {
    for (const c of courses) {
      const seen = labsOf(c).flatMap((l) => l.steps).filter((s) => !isSelfStep(s)).length;
      if (seen) expect(CERTIFICATES[c.id]?.work, c.id).toBe('labs');
      if (CERTIFICATES[c.id]?.work !== 'labs') continue;
      const { need, own } = labRule(c.id), html = coursePage(c, { id: 't', title: 'T' });
      expect(html).toContain(`data-checked="${need.length}" data-own="${own}"`);
      expect(html).toContain(`Pass the ${need.length} lab steps`);
      expect(html.includes('cannot be checked here'), c.id).toBe(own > 0);
    }
  });
});

describe('earning it', () => {
  test('comes with the last step, once, and says how many steps were checked', async () => {
    const s = site(), me = s.person('ada', 7), { need, own } = labRule('sandboxes');
    for (const key of need.slice(0, -1)) expect((await press(me, key)).body).toMatchObject({ ok: true, saved: true, earned: [] });
    const before = await mine(me, 'sandboxes');
    expect(before.certificate).toBeNull();
    expect(before.labs).toMatchObject([{ id: '71-first-sandbox', passed: need.length - 1, of: need.length }]);
    expect((await me('POST', '/api/certificate/check', { course: 'sandboxes' })).status).toBe(409);
    expect((await press(me, need.at(-1))).body.earned).toEqual(['sandboxes']);
    const { certificate } = await mine(me, 'sandboxes');
    expect(certificate).toMatchObject({ kind: 'sandboxes', login: 'ada', version: '1', checked: need.length, own, passed: true, badge: { public: false } });
    expect((await press(me, need[0])).body.earned).toEqual([]);
    expect((await mine(me, 'sandboxes')).certificate).toEqual(certificate);
  });
  test('a failed command, a step of one\'s own, and the word of the browser do not count', async () => {
    const s = site(), me = s.person('ada', 7), [key] = labRule('sandboxes').need;
    s.app.exitCode = 1;
    const no = await press(me, key);
    expect(no.body.ok).toBe(false);
    expect(no.body).not.toHaveProperty('saved');
    s.app.exitCode = 0;
    const own = labsOf(courses.find((c) => c.id === 'sandboxes')).flatMap((l) => l.steps.filter(isSelfStep).map((x) => `${l.id}:${x.id}`))[0];
    expect((await press(me, own)).status).toBe(409);
    await me('POST', '/api/certificate/check', { course: 'sandboxes', steps: labRule('sandboxes').need, labs: { [key]: 1 }, passed: true });
    expect(s.object('github:7').data.has('labs')).toBe(false);
    expect((await press(s.person(''), key)).status).toBe(401);
  });
  test('the steps of one person are never those of another', async () => {
    const s = site();
    await passAll(s.person('ada', 7), 'first-code');
    expect((await mine(s.person('bob', 8), 'first-code'))).toMatchObject({ certificate: null, labs: [{ passed: 0 }] });
  });
  test('a step that the store did not take is said, and the check itself still passes', async () => {
    const s = site(), [key] = labRule('run').need;
    s.env.EXAM = { idFromName: (n) => n, get: () => ({ fetch: () => { throw new Error('down'); } }) };
    expect((await press(s.person('ada', 7), key)).body).toMatchObject({ ok: true, saved: false, earned: [] });
    delete s.env.EXAM;
    const without = await press(s.person('ada', 7), key);
    expect(without.body.ok).toBe(true);
    expect(without.body).not.toHaveProperty('saved');
  });
  test('when a lab loses a step later, the button gives the certificate', async () => {
    const s = site(), me = s.person('ada', 7), { need } = labRule('first-code');
    for (const key of need.slice(1)) await press(me, key);
    const data = s.object('github:7').data;
    data.set('labs', { ...data.get('labs'), [need[0]]: 1 }); // as if the last missing step were no longer needed
    expect((await me('POST', '/api/certificate/check', { course: 'first-code' })).body.certificate.kind).toBe('first-code');
  });
  test('every lab belongs to at most one certificate, so two can never come at the same moment', () => {
    for (const c of courses) for (const lab of labsOf(c)) expect(rulesFor(lab.id).length, lab.id).toBeLessThan(2);
  });
});

describe('public, private and deleted', () => {
  test('the public list has the numbers of steps, and no repository, step or time', async () => {
    const s = site(), me = s.person('ada', 7);
    await passAll(me, 'first-code');
    const { certificate } = await mine(me, 'first-code');
    await me('POST', '/api/exam/publish', { started: certificate.started });
    const { body } = await s.person('')('GET', '/api/badges/public.json');
    expect(body.certificates).toEqual([{ code: certificate.badge.code, id: 7, login: 'ada', badge: 'first-code', passed: new Date(certificate.started).toISOString(), version: '1', checked: 4, own: 0 }]);
    expect((await me('POST', '/api/certificate/name', { course: 'first-code', name: 'Ada Example' })).body.certificate.name).toBe('Ada Example');
  });
  test('a delete while the check runs wins: the step is not stored', async () => {
    const s = site(), me = s.person('ada', 7), [key] = labRule('first-code').need;
    s.app.during = async () => { await Bun.sleep(5); s.wait(5); await me('POST', '/api/exam/delete', {}); await Bun.sleep(5); };
    expect((await press(me, key)).body).toMatchObject({ ok: true, saved: false, earned: [] });
    expect([...s.object('github:7').data.keys()]).toEqual(['deleted']);
    s.app.during = null;
    s.wait(1000);
    expect((await press(me, key)).body.saved).toBe(true);
  });
  test('delete takes the steps and the certificate, and steps passed after it are kept', async () => {
    const s = site(), me = s.person('ada', 7), { need } = labRule('first-code');
    await me('POST', '/api/exam/start', {});
    await passAll(me, 'first-code');
    expect((await me('GET', '/api/exam')).body.steps).toHaveLength(need.length);
    expect((await me('POST', '/api/exam/delete', {})).body).toMatchObject({ certificates: [], steps: [] });
    expect(s.object('github:7').data.has('labs')).toBe(false);
    s.wait(1000);
    await press(me, need[0]);
    s.wait(4 * DAY);
    await s.object('github:7').record.alarm(); // the old dates go, the new step stays
    expect((await mine(me, 'first-code')).labs[0].passed).toBe(1);
  });
});
