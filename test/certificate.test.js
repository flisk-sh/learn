// The certificate for a finished project (ADR 22): the code, every line of the check, the limits, and what becomes public.
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { memoryExam } from '../scripts/memory-exam.mjs';
import { PACKAGE, pageWith, pretendApp, wakingPage } from '../scripts/pretend-app.mjs';
import { hasAnalytics, repoName, shipHost } from '../src/app-check.js';
import { CERTIFICATES } from '../src/certificate-kinds.js';
import { CHECKS_PER_DAY, learnCode } from '../src/certificate.js';
import { RULES } from '../src/exam.js';
import { fliskSession } from '../src/flisk-session.js';
import { handle } from '../src/index.js';
import { coursePage } from '../src/site.js';
import { certificateName } from '../web/certificate-name.js';

const ORIGIN = 'https://learn.flisk.si';
const HOUR = 3_600_000, DAY = 24 * HOUR;
const auth = fliskSession({ slug: 'learn', days: 7 });
const reply = (status, body) => () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });

// `answers` changes what the app says; `github` what GitHub says; `codeOf` whose LEARN_CODE the app has.
function site({ answers = {}, github = reply(200, PACKAGE), codeOf = 7 } = {}) {
  let time = Date.UTC(2027, 0, 5, 12);
  const memory = memoryExam({ now: () => time });
  const env = { PUBLIC_ORIGIN: ORIGIN, SESSION_SECRET: 'test-secret', EXAM: memory.EXAM, EXAM_QUESTIONS: memory.EXAM_QUESTIONS };
  const asked = [], calls = [], counts = new Map(), app = { answers, codeOf };
  env.SHIP = { fetch: async (request) => {
    const one = pretendApp({ code: await learnCode(env, 'node-react', app.codeOf), answers: app.answers });
    const res = await one.fetch(request);
    calls.push(...one.calls);
    return res;
  } };
  const fetchImpl = async (url, init) => { asked.push({ url: String(url), init }); return github(url); };
  const cache = { match: async (r) => (counts.has(r.url) ? new Response(counts.get(r.url)) : undefined), put: async (r, res) => { counts.set(r.url, await res.text()); } };
  const person = (login, id) => async (method, path, body, { origin = ORIGIN } = {}) => {
    const cookie = login ? (await auth.cookie(env, { login, id }, Date.now())).split(';')[0] : '';
    const res = await handle(new Request(`${ORIGIN}${path}`, method === 'GET' ? { headers: { cookie } } : { method, headers: { origin, cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) }), env, { fetchImpl, cache });
    return { status: res.status, body: await res.json() };
  };
  return { env, person, asked, calls, app, counts, object: memory.object, wait: (ms) => { time += ms; } };
}
const press = (me, repo = 'job-tracker', more = {}) => me('POST', '/api/certificate/check', { course: 'node-react', repo, ...more });
const mine = (me) => me('GET', '/api/certificate?course=node-react');
const lineOf = (r, id) => r.body.checks.find((c) => c.id === id);
const publicList = async (s) => (await s.person('')('GET', '/api/badges/public.json')).body;

describe('LEARN_CODE', () => {
  test('is the same each time for one person, another for the next, and needs a sign-in', async () => {
    const s = site();
    const a = await mine(s.person('ada', 7)), again = await mine(s.person('ada-new', 7)), b = await mine(s.person('bob', 8));
    expect(a.body.code).toMatch(/^[0-9A-HJKMNP-TV-Z]{20}$/);
    expect(again.body.code).toBe(a.body.code);
    expect(b.body.code).not.toBe(a.body.code);
    expect(a.body.certificate).toBeNull();
    expect((await mine(s.person(''))).status).toBe(401);
    expect(await learnCode({ SESSION_SECRET: 'other' }, 'node-react', 7)).not.toBe(a.body.code);
    expect(await learnCode(s.env, 'other-course', 7)).not.toBe(a.body.code);
  });
  test('is not a signature of the session cookie, so it opens nothing', async () => {
    const s = site(), code = await learnCode(s.env, 'node-react', 7);
    const [name, jwt] = (await auth.cookie(s.env, { login: 'ada', id: 7 })).split(';')[0].split('=');
    const res = await handle(new Request(`${ORIGIN}/api/certificate?course=node-react`, { headers: { cookie: `${name}=${jwt.split('.').slice(0, 2).join('.')}.${code}` } }), s.env, {});
    expect(res.status).toBe(401);
  });
  test('an unknown course and a missing store are said', async () => {
    const s = site(), me = s.person('ada', 7);
    for (const course of ['nope', '__proto__', 'constructor', '']) expect((await me('GET', `/api/certificate?course=${course}`)).status).toBe(404);
    delete s.env.EXAM;
    expect((await mine(me)).status).toBe(503);
  });
});

describe("the address is Ship's own, for the signed-in person's repository", () => {
  test('the same names as slugFor() in flisk-sh/ship', () => {
    expect(shipHost('odykyi', 'agentic-comparison')).toBe('agentic-comparison-odykyi.app.flisk.si');
    expect(shipHost('Octo', 'My_Repo.v2')).toBe('my-repo-v2-octo.app.flisk.si');
    expect(shipHost('a', 'b')).toBe('b-a.app.flisk.si');
    expect(shipHost('o'.repeat(39), 'r'.repeat(99))).toBe(`${'r'.repeat(40)}.app.flisk.si`);
    expect(shipHost('ada', '_')).toBe('ada.app.flisk.si');
  });
  test('only a plain repository name is taken', () => {
    expect(repoName(' job-tracker ')).toBe('job-tracker');
    for (const bad of ['', 'ada/job', '../x', '.x', 'x y', 'x?y', 'x#y', 'x%2fy', 'x.git', 'evil.com/', 'a'.repeat(101), null, 5, {}, ['a']]) expect(repoName(bad)).toBeNull();
  });
  test('a bad name asks nobody and costs no try', async () => {
    const s = site(), me = s.person('ada', 7);
    for (const repo of ['bob/job-tracker', 'https://evil.example/', '', null, { a: 1 }]) expect((await me('POST', '/api/certificate/check', { course: 'node-react', repo })).status).toBe(400);
    expect([s.asked.length, s.calls.length, s.object('github:7').data.has('checks')]).toEqual([0, 0, false]);
  });
  test('nobody can check for another login: what the request says about a person is not read', async () => {
    const s = site({ codeOf: 8 }), me = s.person('bob', 8);
    const r = await press(me, 'job-tracker', { login: 'ada', owner: 'ada', id: 7, host: 'job-tracker-ada.app.flisk.si' });
    expect(r.body.certificate.login).toBe('bob');
    expect(new Set(s.calls.map((c) => c.host))).toEqual(new Set(['job-tracker-bob.app.flisk.si']));
    expect(s.asked.map((a) => a.url)).toEqual(['https://raw.githubusercontent.com/bob/job-tracker/HEAD/package.json']);
    expect(s.object('github:7').data.size).toBe(0);
  });
  test('needs a sign-in and a request from this site', async () => {
    const s = site();
    expect((await press(s.person(''))).status).toBe(401);
    expect((await s.person('ada', 7)('POST', '/api/certificate/check', { course: 'node-react', repo: 'x' }, { origin: 'https://evil.example' })).status).toBe(403);
    expect(s.calls).toEqual([]);
  });
});

describe('the check', () => {
  test('a good app passes every line, once, and with only what a visitor could send', async () => {
    const s = site(), me = s.person('ada', 7), r = await press(me);
    expect(r.status).toBe(200);
    expect(r.body.checks.map((c) => [c.id, c.state])).toEqual([['repo', 'ok'], ['app', 'ok'], ['code', 'ok'], ['jobs', 'ok'], ['lock', 'ok'], ['analytics', 'ok']]);
    expect(r.body.certificate).toMatchObject({ kind: 'node-react', login: 'ada', repo: 'job-tracker', host: 'job-tracker-ada.app.flisk.si', version: '1', badge: { public: false } });
    expect(s.calls.map((c) => c.key).sort()).toEqual(['GET /', 'GET /api/jobs', 'GET /api/learn', 'POST /api/jobs']);
    for (const c of s.calls) { expect(c.headers.cookie).toBeUndefined(); expect(c.headers.authorization).toBeUndefined(); }
    expect(s.calls.find((c) => c.key === 'POST /api/jobs').body).toBe('{}'); // nothing that an open app could save as a job
    expect(s.calls.find((c) => c.key === 'GET /').headers['sec-fetch-mode']).toBe('navigate'); // wakes a sleeping app, as a visit does
    expect(s.calls.filter((c) => c.headers['sec-fetch-mode'] === 'navigate')).toHaveLength(1);
    expect(s.asked[0].init.redirect).toBe('manual');
    // A second press shows the same certificate and opens nothing.
    const before = s.calls.length, again = await press(me, 'other');
    expect(again.body.certificate).toEqual(r.body.certificate);
    expect(s.calls.length).toBe(before);
    expect((await mine(me)).body.certificate).toEqual(r.body.certificate);
  });

  const page = (body, status = 200) => ({ 'GET /': reply(status, body) });
  const host = 'job-tracker-ada.app.flisk.si';
  const down = () => { throw new Error('no answer'); };
  const cases = [
    ['no repository or package.json', { github: reply(404, 'x') }, 'repo', 'bad', /no package\.json at the top of github\.com\/ada\/job-tracker/],
    ['GitHub is down', { github: reply(500, 'x') }, 'repo', 'wait', /GitHub answered 500/],
    ['GitHub does not answer', { github: down }, 'repo', 'wait', /GitHub did not answer/],
    ['GitHub redirects', { github: () => new Response(null, { status: 301, headers: { location: 'https://evil.example/' } }) }, 'repo', 'wait', /301/],
    ['package.json is not JSON', { github: reply(200, '{oops') }, 'repo', 'bad', /not valid JSON/],
    ['package.json is null', { github: reply(200, 'null') }, 'repo', 'bad', /not valid JSON/],
    ['package.json is huge', { github: reply(200, `{"a":"${'x'.repeat(300_000)}"}`) }, 'repo', 'bad', /not valid JSON/],
    ['no react', { github: reply(200, { ...PACKAGE, dependencies: { express: '5' } }) }, 'repo', 'bad', /does not list react/],
    ['no start script', { github: reply(200, { ...PACKAGE, scripts: { build: 'x' } }) }, 'repo', 'bad', /no start script/],
    ['never deployed', { answers: page('This site is not online.', 404) }, 'app', 'bad', /Nothing is online at job-tracker-ada\.app\.flisk\.si.*rename the repository/],
    ['waking up', { answers: { 'GET /': () => wakingPage('ada/job-tracker') } }, 'app', 'wait', /^It is waking up\..*Try again in a minute\.$/],
    ['woken too often today', { answers: { 'GET /': () => wakingPage('', 'ada/job-tracker is asleep') } }, 'app', 'wait', /asleep.*tomorrow/],
    ['the app is broken', { answers: page('oops', 500) }, 'app', 'bad', /answered 500/],
    ["the app's own 503", { answers: page('<title>Busy</title>', 503) }, 'app', 'bad', /answered 503/],
    ['the app redirects', { answers: { 'GET /': () => new Response(null, { status: 302, headers: { location: 'https://evil.example/' } }) } }, 'app', 'bad', /another address/],
    ['no answer at all', { answers: { 'GET /': down } }, 'app', 'wait', /did not answer in time/],
    ['no /api/learn', { answers: { 'GET /api/learn': reply(404, 'x') } }, 'code', 'bad', /answered 404/],
    ['/api/learn is the React page', { answers: { 'GET /api/learn': reply(200, '<!doctype html>') } }, 'code', 'bad', /did not answer with JSON/],
    ['LEARN_CODE is not set', { answers: { 'GET /api/learn': reply(200, {}) } }, 'code', 'bad', /Secrets tab/],
    ['a code that is not text', { answers: { 'GET /api/learn': reply(200, { code: [1] }) } }, 'code', 'bad', /has no code/],
    ["somebody else's code", { codeOf: 8 }, 'code', 'bad', /a different code/],
    ['/api/learn is silent', { answers: { 'GET /api/learn': down } }, 'code', 'wait', /did not answer/],
    ['/api/jobs is broken', { answers: { 'GET /api/jobs': reply(500, 'x') } }, 'jobs', 'bad', /answered 500/],
    ['/api/jobs is not a list', { answers: { 'GET /api/jobs': reply(200, { jobs: [] }) } }, 'jobs', 'bad', /JSON array/],
    ['/api/jobs is huge', { answers: { 'GET /api/jobs': reply(200, `["${'x'.repeat(300_000)}"]`) } }, 'jobs', 'bad', /more than 200 KB/],
    ['/api/jobs is silent', { answers: { 'GET /api/jobs': down } }, 'jobs', 'wait', /did not answer/],
    ['POST without a password works', { answers: { 'POST /api/jobs': reply(201, {}) } }, 'lock', 'bad', /answered 201.*any visitor/],
    ['POST reads the body first', { answers: { 'POST /api/jobs': reply(400, {}) } }, 'lock', 'bad', /answered 400/],
    ['POST is silent', { answers: { 'POST /api/jobs': down } }, 'lock', 'wait', /did not answer/],
    ['no analytics tag', { answers: page(pageWith(host, '')) }, 'analytics', 'bad', /does not have the Flisk Analytics tag.*data-domain="job-tracker-ada\.app\.flisk\.si"/],
    ['a tag for another site', { answers: page(pageWith('example.com')) }, 'analytics', 'bad', /is for example\.com/],
  ];
  for (const [name, change, id, state, text] of cases) {
    test(`says what to fix: ${name}`, async () => {
      const s = site(change), r = await press(s.person('ada', 7));
      expect(r.status).toBe(200);
      expect([r.body.passed, r.body.certificate, r.body.checks.length]).toEqual([false, undefined, 6]);
      expect(lineOf(r, id)).toMatchObject({ state, text: expect.stringMatching(text) });
      // Only that line is wrong. When the app is not up, the lines that need it wait.
      expect(r.body.checks.filter((c) => c.id !== id).map((c) => c.state)).toEqual(r.body.checks.filter((c) => c.id !== id).map((c) => (id === 'app' && c.id !== 'repo' ? 'skip' : 'ok')));
      expect(s.object('github:7').data.has('certificates')).toBe(false);
      expect(JSON.stringify(r.body)).not.toContain(await learnCode(s.env, 'node-react', 7));
    });
  }
  test('an app that is not up gets one request, not four', async () => {
    const s = site({ answers: { 'GET /': () => wakingPage('ada/job-tracker') } });
    await press(s.person('ada', 7));
    expect(s.calls.map((c) => c.key)).toEqual(['GET /']);
  });
  test('without the way to Ship, or a store that breaks, it says so', async () => {
    const s = site(), me = s.person('ada', 7);
    delete s.env.SHIP;
    expect((await press(me)).status).toBe(503);
    const t = site(), real = t.env.EXAM;
    t.env.EXAM = { idFromName: real.idFromName, get: (name) => ({ fetch: (url, init) => { if (url.endsWith('/earn')) throw new Error('down'); return real.get(name).fetch(url, init); } }) };
    expect((await press(t.person('ada', 7))).status).toBe(503);
  });
});

describe("somebody else's app", () => {
  test('two people whose names make the same address: only the one whose code the app has gets the certificate', async () => {
    // Repository "a-b" of "c" and "a" of "b-c" have one address. Ship gives it to the first project; the other gets a new name.
    expect(shipHost('c', 'a-b')).toBe(shipHost('b-c', 'a'));
    const s = site({ codeOf: 20 });
    expect(lineOf(await press(s.person('c', 10), 'a-b'), 'code').state).toBe('bad');
    expect((await press(s.person('b-c', 20), 'a')).body.certificate.host).toBe('a-b-c.app.flisk.si');
  });
  test('a long name that cuts the owner off does not help either', async () => {
    const long = 'x'.repeat(40);
    expect(shipHost('ada', long)).toBe(shipHost('bob', long));
    const s = site({ codeOf: 7 });
    expect((await press(s.person('bob', 8), long)).body.passed).toBe(false);
  });
});

describe('the analytics tag', () => {
  const H = 'job-tracker-ada.app.flisk.si';
  test('is found as Analytics writes it, from both addresses, and in any order', () => {
    for (const tag of [`<script defer data-domain="${H}" src="https://analytics.flisk.si/a.js"></script>`, `<script src='https://flisk.sh/a.js' data-domain='${H}'></script>`,
      `<SCRIPT\n src=https://analytics.flisk.si/a.js\n data-domain=${H}></SCRIPT>`]) expect(hasAnalytics(`<head>${tag}</head>`, H).found).toBe(true);
  });
  test('is not found in a comment, for another host or from another address', () => {
    const good = `<script data-domain="${H}" src="https://analytics.flisk.si/a.js"></script>`;
    for (const html of [`<!-- ${good} -->`, `<!-- ${good}`, good.replace(H, `x.${H}`), good.replace(H, `${H}.evil.com`), good.replace('analytics.flisk.si', 'analytics.flisk.si.evil.com'), good.replace('a.js', 'a.json'), good.replace(' src', ' data-src'), '']) expect([html, hasAnalytics(html, H).found]).toEqual([html, false]);
    expect(hasAnalytics(`<!-- old -->${good}`, H).found).toBe(true);
  });
});

describe('limits', () => {
  test('one person can check a few times an hour, and deleting does not start again', async () => {
    const s = site({ codeOf: 8 }), me = s.person('ada', 7);
    for (let i = RULES.checksPerHour - 1; i >= 0; i -= 1) expect((await press(me)).body.left).toBe(i);
    const calls = s.calls.length, no = await press(me);
    expect(no.status).toBe(429);
    expect(no.body.nextAt).toBeGreaterThan(0);
    expect(s.calls.length).toBe(calls);
    await me('POST', '/api/exam/delete', {});
    expect((await press(me)).status).toBe(429);
    s.app.codeOf = 8;
    expect((await press(s.person('bob', 8))).body.passed).toBe(true); // another person is not held up
    s.wait(HOUR + 1);
    expect((await press(me)).status).toBe(200);
  });
  test('everyone together has a limit for the day, and a refused person does not use it up', async () => {
    const s = site({ codeOf: 8 }), me = s.person('ada', 7), key = () => [...s.counts.keys()].find((k) => k.includes('app-checks'));
    await press(me);
    s.counts.set(key(), String(CHECKS_PER_DAY));
    const calls = s.calls.length;
    expect((await press(s.person('bob', 8))).status).toBe(429);
    expect(s.calls.length).toBe(calls);
    s.counts.set(key(), '1');
    for (let i = 0; i < 20; i += 1) await press(me);
    expect(Number(s.counts.get(key()))).toBe(RULES.checksPerHour);
  });
});

describe('public, private and delete, as for an exam pass', () => {
  test('nothing is public until the person says so; then only the named fields are, in a list of their own', async () => {
    const s = site(), me = s.person('ada', 7), { certificate: c } = (await press(me)).body;
    expect(await publicList(s)).toEqual({ badges: [] });
    expect((await me('POST', '/api/exam/publish', { started: c.started })).body).toEqual({ public: true, code: c.badge.code });
    const list = await publicList(s);
    // badges.flisk.si builds from before certificates read only `badges`, and stop at a row without `validUntil`.
    expect(list).toEqual({ badges: [], certificates: [{ code: c.badge.code, id: 7, login: 'ada', badge: 'node-react', passed: new Date(c.started).toISOString(), version: '1', repo: 'job-tracker', host: 'job-tracker-ada.app.flisk.si' }] });
    const status = `/api/badge/${c.badge.code}`;
    expect((await s.person('')('GET', status)).body).toEqual({ status: 'valid', badge: 'node-react', passed: list.certificates[0].passed });
    s.wait(3 * 365 * DAY); // it does not end
    expect((await s.person('')('GET', status)).body.status).toBe('valid');
    expect((await me('POST', '/api/exam/unpublish', { started: c.started })).body.public).toBe(false);
    expect((await s.person('')('GET', status)).status).toBe(404);
    expect((await me('POST', '/api/exam/publish', { started: c.started })).body.code).toBe(c.badge.code);
  });
  test("another person cannot publish it, and it is on the owner's list of results", async () => {
    const s = site(), me = s.person('ada', 7), { certificate: c } = (await press(me)).body;
    expect((await s.person('bob', 8)('POST', '/api/exam/publish', { started: c.started })).status).toBe(404);
    expect((await me('GET', '/api/exam')).body.certificates).toEqual([c]);
    expect((await s.person('bob', 8)('GET', '/api/exam')).body.certificates).toEqual([]);
  });
  test('an exam pass and a certificate live side by side, even at the same moment', async () => {
    const s = site(), me = s.person('ada', 7);
    const { open } = (await me('POST', '/api/exam/start', {})).body;
    const answers = s.object('github:7').data.get('open').questions.map((q) => q.right);
    const { result } = (await me('POST', '/api/exam/finish', { started: open.started, answers })).body;
    const { certificate: c } = (await press(me)).body;
    expect(c.started).not.toBe(result.started);
    for (const x of [result, c]) await me('POST', '/api/exam/publish', { started: x.started });
    const list = await publicList(s);
    expect([list.badges.map((b) => b.code), list.certificates.map((b) => b.code)]).toEqual([[result.badge.code], [c.badge.code]]);
    expect(list.badges[0].validUntil).toBeDefined();
  });
  test('a new GitHub name follows, on the course page too', async () => {
    const s = site(), me = s.person('ada', 7), { certificate: c } = (await press(me)).body;
    await me('POST', '/api/exam/publish', { started: c.started });
    await mine(s.person('ada-new', 7));
    expect((await publicList(s)).certificates[0]).toMatchObject({ login: 'ada-new', host: 'job-tracker-ada.app.flisk.si' });
  });
  test('Delete my results takes the page down first; if that fails nothing is deleted', async () => {
    const s = site(), me = s.person('ada', 7), { certificate: c } = (await press(me)).body;
    await me('POST', '/api/exam/publish', { started: c.started });
    const real = s.env.EXAM;
    s.env.EXAM = { idFromName: real.idFromName, get: (name) => ({ fetch: (url, init) => { if (name === 'public') throw new Error('down'); return real.get(name).fetch(url, init); } }) };
    expect((await me('POST', '/api/exam/delete', {})).status).toBe(503);
    s.env.EXAM = real;
    expect((await mine(me)).body.certificate).toEqual({ ...c, badge: { ...c.badge, public: true, login: 'ada' } });
    expect((await me('POST', '/api/exam/delete', {})).body.certificates).toEqual([]);
    expect(await publicList(s)).toEqual({ badges: [] });
    expect((await mine(me)).body.certificate).toBeNull();
  });
  test('a delete while the check runs wins: nothing is stored after it', async () => {
    const s = site(), me = s.person('ada', 7);
    s.app.answers = { 'POST /api/jobs': async () => { await me('POST', '/api/exam/delete', {}); return new Response('{}', { status: 401 }); } };
    const r = await press(me);
    expect([r.status, r.body.certificate]).toEqual([409, undefined]);
    expect(r.body.error).toMatch(/deleted your results during the check/);
    expect([...s.object('github:7').data.keys()]).toEqual(['checks', 'deleted']);
    s.app.answers = {};
    expect((await press(me)).body.certificate.kind).toBe('node-react');
  });
  test('what is left after a delete goes by itself, but never a certificate that was earned since', async () => {
    const s = site(), me = s.person('ada', 7), o = s.object('github:7');
    await press(me);
    await me('POST', '/api/exam/delete', {});
    expect([...o.data.keys()]).toEqual(['checks', 'deleted']);
    expect(o.alarm.at).toBeGreaterThan(0);
    const { certificate: c } = (await press(me)).body;
    s.wait(HOUR + 1);
    await o.record.alarm();
    expect([...o.data.keys()]).toEqual(['certificates']);
    expect((await mine(me)).body.certificate).toEqual(c);
    await me('POST', '/api/exam/delete', {});
    await o.record.alarm();
    expect([...o.data.keys()]).toEqual([]);
  });
  // PRIVACY.md: after a delete the times of the checks are gone in 3 days at most. A new exam stops the clock that would do it.
  test('a new exam after a delete does not keep the times of the checks', async () => {
    const s = site(), me = s.person('ada', 7), o = s.object('github:7');
    await press(me);
    await me('POST', '/api/exam/delete', {});
    await me('POST', '/api/exam/start', {});
    expect(o.alarm.at).toBeNull();
    expect([...o.data.keys()].sort()).toEqual(['last', 'open', 'seen']);
    // Without a delete they stay, so a check that is running can still be saved.
    const t = site(), you = t.person('bob', 8);
    await press(you);
    await you('POST', '/api/exam/start', {});
    expect(t.object('github:8').data.has('checks')).toBe(true);
  });
});

describe('the name on the certificate', () => {
  const save = (me, name, more = {}) => me('POST', '/api/certificate/name', { course: 'node-react', name, ...more });
  test('names from many places pass, in one form', () => {
    for (const name of ['Ada Example', "Conan O'Brien", 'Д’Артаньян', 'Олександра Христофоренко-Кучеренко', 'J. R. R. Tolkien', 'J.R.R. Tolkien', 'Ada Example Ph.D.', 'José María', 'Nguyễn Thị Ánh', '山田 太郎', '김민준', 'محمد علي', 'अनुष्का शर्मा', 'สมชาย ใจดี', 'Ng', 'x'.repeat(60)]) expect(certificateName(name)).toEqual({ name });
    expect(certificateName('  Ada \u00a0  Example ')).toEqual({ name: 'Ada Example' });
    expect(certificateName('Jose\u0301')).toEqual({ name: 'José' });
    expect(certificateName('   ')).toEqual({ name: '' });
    expect(certificateName('J.Smith').error).toMatch(/space after the dot/);
    expect(certificateName(`${'e\u0301'.repeat(60)}`).name).toHaveLength(60); // counted after NFC
  });
  test('everything else is refused', () => {
    for (const bad of ['A', 'x'.repeat(61), 'https://evil.example', 'Ada <b>', 'Ada 2', 'Ada\u0660', 'Ada 🎉', 'a\nb', 'a\tb', 'Ada\u0000', 'Ada\u202eelpmaxE', 'Ada\u200bB', 'Ada\u2066B', 'Ada_B', 'ada@example.com', 'Ada & Bob', '“Ada”', '...', "-'", '\u3164\u3164', 'Ada\ufe0f', '\u0301Ada',
      `A${'\u0332'.repeat(5)}`, `A${'\u0300\u0301\u0302\u0303\u0489'.repeat(11)}`, `A${'\u0300\u0301\u0302\u0303\u0903'.repeat(11)}`, 'A\u0302\u0303\u0302\u0302da', 'evil.com', 'Ada www.evil.com', 'x.co', 'приклад.укр', 'x'.repeat(5000), null, undefined, 5, {}, ['Ada']]) expect([bad, certificateName(bad).name]).toEqual([bad, undefined]);
  });
  test('is saved on the own certificate, is private, and an empty one brings the login back', async () => {
    const s = site(), me = s.person('ada', 7);
    expect((await save(me, 'Ada Example')).status).toBe(404); // nothing to write it on
    await press(me);
    const r = await save(me, ' Ada  Example ');
    expect([r.status, r.body.certificate.name]).toEqual([200, 'Ada Example']);
    expect((await mine(me)).body.certificate.name).toBe('Ada Example');
    expect((await me('GET', '/api/exam')).body.certificates[0].name).toBe('Ada Example');
    expect(await publicList(s)).toEqual({ badges: [] });
    expect((await save(me, '')).body.certificate).not.toHaveProperty('name');
  });
  test('needs a sign-in, a request from this site, a good name and a course that exists', async () => {
    const s = site(), me = s.person('ada', 7);
    await press(me);
    expect((await save(s.person(''), 'Ada')).status).toBe(401);
    expect((await me('POST', '/api/certificate/name', { course: 'node-react', name: 'Ada' }, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await save(me, 'Ada <3')).body.error).toMatch(/Use only letters/);
    expect((await save(me, 'Ada', { course: 'constructor' })).status).toBe(404);
    expect((await save(s.person('bob', 8), 'Bob', { login: 'ada', id: 7 })).status).toBe(404);
    expect((await mine(me)).body.certificate.name).toBeUndefined();
  });
  test('becomes public only with the certificate, and the list follows a change at once', async () => {
    const s = site(), me = s.person('ada', 7), { certificate: c } = (await press(me)).body;
    await save(me, 'Ada Example');
    await me('POST', '/api/exam/publish', { started: c.started });
    expect((await publicList(s)).certificates[0]).toMatchObject({ login: 'ada', name: 'Ada Example' });
    await save(me, 'Ада Приклад');
    expect((await publicList(s)).certificates[0].name).toBe('Ада Приклад');
    await mine(s.person('ada-new', 7)); // a new GitHub name does not lose it
    expect((await publicList(s)).certificates[0]).toMatchObject({ login: 'ada-new', name: 'Ада Приклад' });
    await save(s.person('ada-new', 7), '');
    expect((await publicList(s)).certificates[0]).not.toHaveProperty('name');
    await me('POST', '/api/exam/unpublish', { started: c.started });
    await save(me, 'Ada Example');
    expect(await publicList(s)).toEqual({ badges: [] });
  });
  test('when the public list fails, the person is told, and a second save or the next visit repairs it', async () => {
    const s = site(), me = s.person('ada', 7), { certificate: c } = (await press(me)).body, real = s.env.EXAM;
    await me('POST', '/api/exam/publish', { started: c.started });
    const broken = { idFromName: real.idFromName, get: (name) => ({ fetch: (url, init) => { if (name === 'public') throw new Error('down'); return real.get(name).fetch(url, init); } }) };
    for (const repair of [() => save(me, 'Ada One'), () => mine(me)]) {
      s.env.EXAM = broken;
      const r = await save(me, 'Ada One');
      expect([r.status, r.body.error]).toEqual([503, expect.stringMatching(/saved, but the public list/)]);
      s.env.EXAM = real;
      await repair();
      expect((await publicList(s)).certificates[0].name).toBe('Ada One');
      await save(me, '');
    }
  });
  test('a certificate made private while the name is saved stays private', async () => {
    const s = site(), me = s.person('ada', 7), { certificate: c } = (await press(me)).body, real = s.env.EXAM;
    await me('POST', '/api/exam/publish', { started: c.started });
    let once = true;
    s.env.EXAM = { idFromName: real.idFromName, get: (name) => ({ fetch: async (url, init) => {
      if (once && url.endsWith('/put')) { once = false; await me('POST', '/api/exam/unpublish', { started: c.started }); }
      return real.get(name).fetch(url, init);
    } }) };
    await save(me, 'Ada Example');
    expect(await publicList(s)).toEqual({ badges: [] });
  });
  test('can be changed a few times an hour; the same name again is not counted', async () => {
    const s = site(), me = s.person('ada', 7);
    await press(me);
    for (let i = 0; i < RULES.namesPerHour; i += 1) { expect((await save(me, `Ada ${'x'.repeat(i + 1)}`)).status).toBe(200); expect((await save(me, `Ada ${'x'.repeat(i + 1)}`)).status).toBe(200); }
    const no = await save(me, 'Ada Example');
    expect([no.status, no.body.nextAt > 0]).toEqual([429, true]);
    s.wait(HOUR + 1);
    expect((await save(me, 'Ada Example')).status).toBe(200);
  });
  test('Delete my results removes it everywhere', async () => {
    const s = site(), me = s.person('ada', 7), { certificate: c } = (await press(me)).body;
    await save(me, 'Ada Example');
    await me('POST', '/api/exam/publish', { started: c.started });
    await me('POST', '/api/exam/delete', {});
    for (const name of ['github:7', 'public']) expect(JSON.stringify([...s.object(name).data])).not.toContain('Ada Example');
    expect([...s.object('github:7').data.keys()]).toEqual(['checks', 'deleted']);
  });
});

describe('the pages', () => {
  const course = (id) => ({ id, track: 't', title: 'T', text: 'x', level: 'Basic', icon: 'ship', chapters: [{ title: 'C', items: [{ slug: 's', title: 'S', minutes: 5, icons: [], sources: [] }] }] });
  test('a course with a certificate has the panel at its end, and one without has none', () => {
    const html = coursePage(course('node-react'), { id: 't', title: 'T' });
    expect(html).toContain('id="certificate"');
    expect(html).toContain('data-certificate="node-react" data-work="app" data-repo="job-tracker"');
    expect(html.indexOf('Course outline')).toBeLessThan(html.indexOf('id="certificate"'));
    expect(html).toContain('Nobody watched you build it, and help from AI was allowed.');
    for (const id of ['constructor', '__proto__', 'no-such']) expect(coursePage({ ...course('docker'), id }, { id: 't', title: 'T' })).not.toContain('data-certificate');
  });
  test('the browser knows the same names, and the Worker can reach Ship', () => {
    const app = readFileSync(new URL('../web/app.js', import.meta.url), 'utf8');
    for (const [id, { title }] of Object.entries(CERTIFICATES)) expect(app).toMatch(new RegExp(`[ ']${id}'?: '${title}'`));
    expect(readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8')).toMatch(/binding = "SHIP"\nservice = "flisk-ship"/);
  });
});
