// The badge (ADR 14, step 1): a code on each pass, publish and unpublish, the public list and the status route.
import { describe, expect, test } from 'bun:test';
import { memoryExam } from '../scripts/memory-exam.mjs';
import { fliskSession } from '../src/flisk-session.js';
import { handle } from '../src/index.js';

const ORIGIN = 'https://learn.flisk.si';
const DAY = 86_400_000;
const CODE = /^[0-9A-HJKMNP-TV-Z]{12}$/;
const auth = fliskSession({ slug: 'learn', days: 7 });

function site() {
  let time = Date.UTC(2027, 0, 5, 12);
  const memory = memoryExam({ now: () => time });
  const env = { PUBLIC_ORIGIN: ORIGIN, SESSION_SECRET: 'test-secret', EXAM: memory.EXAM, EXAM_QUESTIONS: memory.EXAM_QUESTIONS };
  const person = (login, id) => async (action = '', body = {}, { origin = ORIGIN } = {}) => {
    const cookie = login ? (await auth.cookie(env, { login, id }, Date.now())).split(';')[0] : '';
    const init = action ? { method: 'POST', headers: { origin, cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) } : { headers: { cookie } };
    const res = await handle(new Request(`${ORIGIN}/api/exam${action && `/${action}`}`, init), env, {});
    return { status: res.status, body: await res.json() };
  };
  const get = async (path) => {
    const res = await handle(new Request(`${ORIGIN}${path}`), env, {});
    const text = await res.text();
    return { status: res.status, headers: res.headers, text, body: (() => { try { return JSON.parse(text); } catch { return null; } })() };
  };
  // The storage with a hook before and after every call: hook(name, action, phase) may throw to make the storage fail.
  const original = env.EXAM;
  const spy = (hook) => {
    const calls = [];
    const real = original;
    env.EXAM = { idFromName: real.idFromName, get: (name) => ({ fetch: async (url, init) => {
      const action = new URL(url).pathname.slice(1);
      calls.push(`${name}/${action}`);
      await hook?.(name, action, 'before');
      const res = await real.get(name).fetch(url, init);
      await hook?.(name, action, 'after');
      return res;
    } }) };
    return calls;
  };
  return { env, person, get, spy, object: memory.object, wait: (ms) => { time += ms; } };
}
const take = async (s, me, id, wrong = 0) => {
  const { body } = await me('start');
  const answers = s.object(`github:${id}`).data.get('open').questions.map((q, i) => (i < wrong ? [] : q.right));
  return (await me('finish', { started: body.open.started, answers })).body.result;
};
const pass = (s, me, id) => take(s, me, id, 0);
const down = (name, action) => (n, a, phase) => { if (n === name && (!action || a === action) && phase === 'before') throw new Error('down'); };
const publicRows = (s) => [...s.object('public').data.keys()];

describe('the code', () => {
  test('a pass gets 12 random Crockford characters, a failed try gets none', async () => {
    const s = site();
    const ada = await pass(s, s.person('ada', 7), 7);
    expect(ada.badge.code).toMatch(CODE);
    expect(ada.badge.public).toBe(false);
    const bob = await take(s, s.person('bob', 8), 8, 20);
    expect(bob.passed).toBe(false);
    expect(bob.badge).toBeUndefined();
    const other = await pass(s, s.person('cy', 9), 9);
    expect(other.badge.code).not.toBe(ada.badge.code);
    expect(publicRows(s)).toEqual([]);
  });
});

describe('publish', () => {
  test('puts the badge in the list and the status route, with nothing but the public fields', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    expect((await me('publish', { started: r.started })).body).toEqual({ public: true, code: r.badge.code });
    const list = await s.get('/api/badges/public.json');
    expect(list.status).toBe(200);
    expect(list.body).toEqual({ badges: [{
      code: r.badge.code, login: 'ada', id: 7, badge: 'foundations', passed: new Date(r.started).toISOString(),
      validUntil: new Date(r.started + 365 * DAY).toISOString(), version: 'made-up',
    }] });
    const status = await s.get(`/api/badge/${r.badge.code}`);
    expect(status.status).toBe(200);
    expect(status.body).toEqual({ status: 'valid', badge: 'foundations', passed: list.body.badges[0].passed, validUntil: list.body.badges[0].validUntil });
    expect(status.headers.get('access-control-allow-origin')).toBe('https://badges.flisk.si');
    expect(status.headers.get('access-control-allow-credentials')).toBeNull();
    expect((await me()).body.attempts[0].badge.public).toBe(true);
  });
  test('no score, answer or question id leaves through the public routes', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    await me('publish', { started: r.started });
    const forbidden = ['right', 'of', 'areas', 'score', 'questions', 'answers', 'run-', 'agents-', 'identity-', 'wrong'];
    for (const path of ['/api/badges/public.json', `/api/badge/${r.badge.code}`]) {
      const { text } = await s.get(path);
      for (const word of forbidden) expect(text).not.toContain(`"${word}`);
      expect(text).not.toMatch(/\b(run|agents|publish|change|identity)-\d/);
    }
    expect(Object.keys((await s.get('/api/badges/public.json')).body.badges[0]).sort()).toEqual(['badge', 'code', 'id', 'login', 'passed', 'validUntil', 'version']);
  });
  test('twice is the same as once', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    await me('publish', { started: r.started });
    const calls = s.spy();
    expect((await me('publish', { started: r.started })).body.code).toBe(r.badge.code);
    expect(calls).toEqual(['github:7/prepare', 'public/put']); // nothing to mark again
    expect((await s.get('/api/badges/public.json')).body.badges).toHaveLength(1);
  });
  test('a pass stored before badges existed gets its code when published', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    const mine = s.object('github:7');
    mine.data.set('attempts', mine.data.get('attempts').map(({ badge, ...rest }) => rest));
    const { body } = await me('publish', { started: r.started });
    expect(body.code).toMatch(CODE);
    expect(mine.data.get('attempts')[0].badge).toEqual({ code: body.code, public: true, login: 'ada' });
    expect((await s.get(`/api/badge/${body.code}`)).body.status).toBe('valid');
    expect((await me('publish', { started: r.started })).body.code).toBe(body.code); // the code does not change
  });
  test('a failed attempt, a made-up one and a bad body are refused, and nothing is stored', async () => {
    const s = site(), me = s.person('bob', 8);
    const fail = await take(s, me, 8, 20);
    expect((await me('publish', { started: fail.started })).status).toBe(409);
    expect((await me('publish', { started: fail.started + 1 })).status).toBe(404);
    for (const started of [undefined, '1', null, 1.5, {}, [1], NaN]) expect((await me('publish', { started })).status).toBe(400);
    expect((await me('publish', null)).status).toBe(400);
    expect(publicRows(s)).toEqual([]);
  });
  test("another person's attempt cannot be published or unpublished", async () => {
    const s = site(), ada = s.person('ada', 7), bob = s.person('bob', 8);
    const r = await pass(s, ada, 7);
    s.wait(1000); // the clock is shared here, and the same start time in another object is not this person's attempt
    await take(s, bob, 8, 0);
    expect((await bob('publish', { started: r.started })).status).toBe(404);
    expect(publicRows(s)).toEqual([]);
    await ada('publish', { started: r.started });
    expect((await bob('unpublish', { started: r.started })).status).toBe(404);
    expect((await s.get(`/api/badge/${r.badge.code}`)).status).toBe(200);
  });
  test('needs a sign-in and a request from this site', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    for (const action of ['publish', 'unpublish']) {
      expect((await s.person('')(action, { started: r.started })).status).toBe(401);
      expect((await me(action, { started: r.started }, { origin: 'https://evil.example' })).status).toBe(403);
    }
    expect(publicRows(s)).toEqual([]);
  });
  test('an expired badge cannot be published, but the one already public says expired and can be taken down', async () => {
    const s = site(), me = s.person('ada', 7), old = s.person('bob', 8);
    const r = await pass(s, me, 7);
    const late = await pass(s, old, 8);
    await me('publish', { started: r.started });
    s.wait(366 * DAY);
    const status = await s.get(`/api/badge/${r.badge.code}`);
    expect(status.status).toBe(200);
    expect(status.body.status).toBe('expired');
    expect(status.body.validUntil).toBe(new Date(r.started + 365 * DAY).toISOString());
    expect((await s.get('/api/badges/public.json')).body.badges).toHaveLength(1); // expired is history, not a lie
    expect((await old('publish', { started: late.started })).status).toBe(409);
    expect(publicRows(s)).toHaveLength(1);
    expect((await me('unpublish', { started: r.started })).status).toBe(200);
    expect((await s.get(`/api/badge/${r.badge.code}`)).status).toBe(404);
  });
  test('made private while a new GitHub name is being written: the badge stays private', async () => {
    const s = site(), me = s.person('ada', 7), renamed = s.person('ada-new', 7);
    const { started } = await pass(s, me, 7);
    await me('publish', { started });
    let once = true;
    s.spy(async (name, action, phase) => {
      if (once && name === 'public' && action === 'put' && phase === 'before') { once = false; expect((await renamed('unpublish', { started })).body.public).toBe(false); }
    });
    await renamed();
    expect(publicRows(s)).toEqual([]);
    expect(s.object('github:7').data.get('attempts')[0].badge.public).toBe(false);
  });
  test('a changed GitHub name shows up when the person comes back, and a publish takes the new one', async () => {
    const s = site();
    const r = await pass(s, s.person('ada', 7), 7);
    await s.person('ada', 7)('publish', { started: r.started });
    const calls = s.spy();
    await s.person('ada', 7)(); // same name: no extra work
    expect(calls).toEqual(['github:7/status']);
    await s.person('ada-new', 7)();
    expect((await s.get('/api/badges/public.json')).body.badges.map((b) => [b.login, b.id])).toEqual([['ada-new', 7]]);
    await s.person('ada-new', 7)();
    expect(calls.filter((c) => c === 'public/put')).toHaveLength(1); // once, not on every visit
    await s.person('ada-3', 7)('publish', { started: r.started });
    expect((await s.get('/api/badges/public.json')).body.badges[0].login).toBe('ada-3');
  });
});

describe('the name on the certification (ADR 30)', () => {
  const save = (s, login, id, body) => auth.cookie(s.env, { login, id }, Date.now()).then((c) => handle(new Request(`${ORIGIN}/api/certificate/name`, { method: 'POST', headers: { origin: ORIGIN, cookie: c.split(';')[0], 'content-type': 'application/json' }, body: JSON.stringify({ course: 'foundations', ...body }) }), s.env, {})).then((r) => r.status);
  const list = async (s) => (await s.get('/api/badges/public.json')).body.badges;
  test('is saved on the own pass that it names, and the public list follows it', async () => {
    const s = site(), me = s.person('ada', 7), r = await pass(s, me, 7);
    expect(await save(s, 'ada', 7, { started: r.started, name: 'Ada Example' })).toBe(200);
    expect(await list(s)).toEqual([]);
    await me('publish', { started: r.started });
    expect(await list(s)).toMatchObject([{ badge: 'foundations', login: 'ada', name: 'Ada Example' }]);
    expect(await save(s, 'ada', 7, { started: r.started, name: '' })).toBe(200);
    expect((await list(s))[0]).not.toHaveProperty('name');
  });
  test('needs a sign-in, a pass of that person, and a good name', async () => {
    const s = site(), me = s.person('ada', 7), r = await pass(s, me, 7), fail = await take(s, s.person('eve', 9), 9, 40);
    expect(await save(s, 'bob', 8, { started: r.started, name: 'Bob' })).toBe(404);
    expect(await save(s, 'eve', 9, { started: fail.started, name: 'Eve' })).toBe(404);
    expect(await save(s, 'ada', 7, { name: 'Ada' })).toBe(404);
    expect(await save(s, 'ada', 7, { started: r.started, name: 'Ada <b>' })).toBe(400);
  });
});

describe('unpublish', () => {
  test('takes the badge out of the list and the status route at once, and twice is fine', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    await me('publish', { started: r.started });
    expect((await me('unpublish', { started: r.started })).body).toEqual({ public: false, code: r.badge.code });
    expect((await s.get('/api/badges/public.json')).body).toEqual({ badges: [] });
    const gone = await s.get(`/api/badge/${r.badge.code}`);
    expect([gone.status, gone.body]).toEqual([404, { status: 'withdrawn' }]);
    expect((await me()).body.attempts[0].badge.public).toBe(false);
    expect((await me('unpublish', { started: r.started })).status).toBe(200);
    const again = await me('publish', { started: r.started });
    expect(again.body.code).toBe(r.badge.code); // the same code comes back
    expect((await s.get(`/api/badge/${r.badge.code}`)).status).toBe(200);
  });
  test('a badge that was never public costs one call', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    const calls = s.spy();
    expect((await me('unpublish', { started: r.started })).status).toBe(200);
    expect(calls).toEqual(['github:7/lookup', 'public/remove']);
  });
});

describe('half done', () => {
  test('publish that fails after the list was written can be tried again', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    s.spy(down('github:7', 'mark'));
    const first = await me('publish', { started: r.started });
    expect(first.status).toBe(503);
    expect(first.body.error).toMatch(/try again/i);
    expect(publicRows(s)).toEqual([`b:${r.badge.code}`]);
    s.spy();
    expect((await me('publish', { started: r.started })).body.code).toBe(r.badge.code);
    expect((await me()).body.attempts[0].badge.public).toBe(true);
    expect(publicRows(s)).toHaveLength(1);
  });
  test('publish that cannot write the list changes nothing', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    s.spy(down('public'));
    expect((await me('publish', { started: r.started })).status).toBe(503);
    expect((await me()).body.attempts[0].badge.public).toBe(false);
    expect(publicRows(s)).toEqual([]);
  });
  test('unpublish that fails after the list was cleared can be tried again', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    await me('publish', { started: r.started });
    s.spy(down('github:7', 'mark'));
    expect((await me('unpublish', { started: r.started })).status).toBe(503);
    expect((await s.get(`/api/badge/${r.badge.code}`)).status).toBe(404); // already withdrawn: the safe side
    s.spy();
    expect((await me('unpublish', { started: r.started })).status).toBe(200);
    expect((await me()).body.attempts[0].badge.public).toBe(false);
  });
  test('unpublish that cannot reach the list says so and keeps the flag', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    await me('publish', { started: r.started });
    s.spy(down('public'));
    const res = await me('unpublish', { started: r.started });
    expect(res.status).toBe(503);
    expect((await me()).body.attempts[0].badge.public).toBe(true);
    expect(publicRows(s)).toHaveLength(1);
  });
  test('a delete that lands between writing the list and marking leaves nothing public', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    s.spy(async (name, action, phase) => {
      if (name === 'public' && action === 'put' && phase === 'after') await s.object('github:7').record.fetch(new Request('https://exam/delete', { method: 'POST', body: '{}' }));
    });
    expect((await me('publish', { started: r.started })).status).toBe(404);
    expect(publicRows(s)).toEqual([]);
  });
  test('two people cannot take one code', async () => {
    const s = site();
    const put = (id) => s.object('public').record.fetch(new Request('https://exam/put', { method: 'POST', body: JSON.stringify({ code: 'ABCDEFGHJKMN', row: { id, login: 'x', badge: 'foundations', passed: 'p', validUntil: 'v', version: 'x' } }) }));
    expect((await put(1)).status).toBe(200);
    expect((await put(1)).status).toBe(200);
    expect((await put(2)).status).toBe(409);
    expect(s.object('public').data.get('b:ABCDEFGHJKMN').id).toBe(1);
  });
});

describe('the status route', () => {
  test('private, withdrawn and never existed look the same', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    const answers = [await s.get(`/api/badge/${r.badge.code}`)]; // private: has a code, never published
    await me('publish', { started: r.started });
    await me('unpublish', { started: r.started });
    answers.push(await s.get(`/api/badge/${r.badge.code}`), await s.get('/api/badge/ZZZZZZZZZZZZ'));
    for (const a of answers) {
      expect(a.status).toBe(404);
      expect(a.body).toEqual({ status: 'withdrawn' });
      expect(a.headers.get('access-control-allow-origin')).toBe('https://badges.flisk.si');
    }
  });
  test('a bad code is answered without touching storage', async () => {
    const s = site();
    const calls = s.spy();
    const bad = ['abc', 'abcdefghjkmn', 'ABCDEFGHIKMN', 'ABCDEFGHJKMO', 'ABCDEFGHJKML', 'ABCDEFGHJKMU', 'ABCDEFGHJKMNP', 'ABCDEFGHJKM', '..%2F..%2Fpublic', 'ABCDEFGHJK%20N', 'ABCDEFGHJKM-', '%00%00%00%00%00%00%00%00%00%00%00%00'];
    for (const code of bad) {
      const a = await s.get(`/api/badge/${code}`);
      expect([code, a.status, a.body]).toEqual([code, 404, { status: 'withdrawn' }]);
      expect(a.headers.get('access-control-allow-origin')).toBe('https://badges.flisk.si');
    }
    expect((await s.get('/api/badge/ABCDEFGHJKMN/extra')).status).toBe(404);
    expect(calls).toEqual([]);
  });
  test('the list is read from storage once, and again only after a badge changed', async () => {
    const s = site(), me = s.person('ada', 7);
    const { started } = await pass(s, me, 7);
    const list = async () => (await s.get('/api/badges/public.json')).body.badges.map((b) => b.login);
    expect(await list()).toEqual([]);
    const { storage } = s.object('public').record, real = storage.list;
    let reads = 0;
    storage.list = (...args) => { reads += 1; return real(...args); };
    await me('publish', { started });
    expect([await list(), await list(), await list()]).toEqual([['ada'], ['ada'], ['ada']]);
    expect(reads).toBe(1);
    await me('unpublish', { started });
    expect([await list(), await list()]).toEqual([[], []]);
    expect(reads).toBe(2);
  });
  test('storage that does not answer is a 503, never a withdrawn badge or an empty list', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    await me('publish', { started: r.started });
    s.spy(down('public'));
    const status = await s.get(`/api/badge/${r.badge.code}`);
    expect(status.status).toBe(503);
    expect(status.body.status).toBeUndefined();
    expect(status.headers.get('access-control-allow-origin')).toBe('https://badges.flisk.si');
    const list = await s.get('/api/badges/public.json');
    expect(list.status).toBe(503);
    expect(list.body.badges).toBeUndefined();
    delete s.env.EXAM;
    expect((await s.get('/api/badges/public.json')).status).toBe(503);
    expect((await s.get(`/api/badge/${r.badge.code}`)).status).toBe(503);
  });
  test('an empty list is normal, and the public routes need no sign-in and no questions', async () => {
    const s = site();
    delete s.env.EXAM_QUESTIONS;
    const list = await s.get('/api/badges/public.json');
    expect([list.status, list.body]).toEqual([200, { badges: [] }]);
  });
});

describe('delete my results', () => {
  test('takes the badge down first, then deletes', async () => {
    const s = site(), me = s.person('ada', 7);
    const a = await pass(s, me, 7);
    await me('publish', { started: a.started });
    s.wait(4 * DAY);
    const b = await pass(s, me, 7); // a second pass, never published
    const order = s.spy();
    const res = await me('delete');
    expect(res.status).toBe(200);
    expect(order).toEqual(['github:7/status', 'public/remove', 'github:7/delete']);
    expect((await s.get('/api/badges/public.json')).body.badges).toEqual([]);
    for (const code of [a.badge.code, b.badge.code]) expect((await s.get(`/api/badge/${code}`)).status).toBe(404);
  });
  test('if the list cannot be cleared nothing is deleted, and the person is told', async () => {
    const s = site(), me = s.person('ada', 7);
    const r = await pass(s, me, 7);
    await me('publish', { started: r.started });
    s.spy(down('public'));
    const res = await me('delete');
    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/nothing was deleted/i);
    s.spy();
    expect((await me()).body.attempts).toHaveLength(1);
    expect(s.object('github:7').data.get('attempts')).toHaveLength(1);
    expect(publicRows(s)).toHaveLength(1);
    expect((await me('delete')).status).toBe(200); // and it works when the storage is back
    expect(publicRows(s)).toEqual([]);
  });
  test('if the results cannot be read nothing is deleted either', async () => {
    const s = site(), me = s.person('ada', 7);
    await pass(s, me, 7);
    s.spy(down('github:7', 'status'));
    const res = await me('delete');
    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/nothing was deleted/i);
    expect(s.object('github:7').data.get('attempts')).toHaveLength(1);
  });
  test('with no badge there is no extra call to the list', async () => {
    const s = site(), me = s.person('bob', 8);
    await take(s, me, 8, 20);
    const calls = s.spy();
    expect((await me('delete')).status).toBe(200);
    expect(calls).toEqual(['github:8/status', 'github:8/delete']);
  });
});
