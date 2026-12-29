import { describe, expect, test } from 'bun:test';
import { answerMessages, finishAnswer, passagesFor, takeToday } from '../src/answer.js';
import { handle } from '../src/index.js';
import { inLabDir, LAB_CARDS, SETUP, labById, labsFor, safeFile } from '../src/labs.js';
import { buildIndex, search } from '../src/search.js';
import { fliskSession } from '../src/flisk-session.js';
const auth = fliskSession({ slug: 'learn', days: 7 });
const makeSession = (env, login, now = Date.now(), id = 7) => auth.cookie(env, { login, id }, now);

const ORIGIN = 'https://learn.flisk.si';
const LAB = LAB_CARDS[0].id;
const STEP = LAB_CARDS[0].steps[0];
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const memoryCache = () => { const m = new Map(); return { match: async (r) => (m.has(r.url) ? new Response(m.get(r.url)) : undefined), put: async (r, res) => { m.set(r.url, await res.text()); } }; };

const KID = '202612210923';
const testKey = Buffer.from(await crypto.subtle.exportKey('pkcs8', (await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify'])).privateKey)).toString('base64url');
const baseEnv = { PUBLIC_ORIGIN: ORIGIN, SESSION_SECRET: 'test-secret', [`FS1_KEY_${KID}`]: testKey, FLEET_URL: 'https://fleet.test' };
const get = (path, env = baseEnv, headers = {}) => handle(new Request(`${ORIGIN}${path}`, { headers }), env, { fetchImpl: async () => reply(500, {}), cache: memoryCache() });
const post = async (path, body, { env = baseEnv, fetchImpl = async () => reply(500, {}), cookie = '', origin = ORIGIN, cache = memoryCache() } = {}) => {
  const res = await handle(new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { origin, cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) }), env, { fetchImpl, cache });
  return { status: res.status, body: await res.json().catch(() => null) };
};
const signedIn = async (login = 'ada') => (await makeSession(baseEnv, login)).split(';')[0];

// A Fleet that records every call and answers from `answers[method path]`.
const fleet = (answers = {}) => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const u = new URL(url);
    const call = { method: init.method, path: u.pathname + u.search, body: init.body ? JSON.parse(init.body) : null, headers: init.headers };
    calls.push(call);
    const hit = answers[`${call.method} ${u.pathname}`];
    return hit ? reply(hit[0], hit[1]) : reply(200, {});
  };
  return { calls, fetchImpl };
};

describe('search', () => {
  const index = buildIndex(['flisk up starts the stack', 'the database migrator runs migrations', 'pizza in Naples']);
  test('ranks the section that holds the words first', () => {
    expect(search(index, 'how do migrations run')[0].i).toBe(1);
  });
  test('a question the texts do not hold finds nothing', () => {
    expect(search(index, 'best quantum violin tuning schedule')).toEqual([]);
  });
});

describe('the docs', () => {
  test('a Flisk question finds numbered passages with a page to open', () => {
    const passages = passagesFor('How do I add a backend service?');
    expect(passages.length).toBeGreaterThan(0);
    expect(passages[0].n).toBe(1);
    expect(passages[0].url).toStartWith('https://github.com/flisk-sh/flisk-cli/blob/main/docs/');
  });
  test('an off-topic question finds nothing', () => {
    expect(passagesFor('best pizza in Naples')).toEqual([]);
  });
  test('the model is told to answer from the passages only', () => {
    const [system, user] = answerMessages('q?', [{ n: 1, title: 'T', heading: 'H', text: 'body' }]);
    expect(system.content).toContain('NOT COVERED');
    expect(user.content).toBe('[1] T › H\nbody\n\nQuestion: q?');
  });
});

describe('finishAnswer', () => {
  const passages = [{ text: 'Run flisk up to start the stack.' }];
  test('keeps an answer whose commands are in the passages', () => {
    expect(finishAnswer('Start it with flisk up and wait for the links. [1]', passages).text).toContain('flisk up');
  });
  test('drops a line with a command the docs never name', () => {
    const done = finishAnswer('Start the stack with flisk up, then wait. [1]\nThen run flisk teleport to finish.', passages);
    expect(done.dropped).toBe(1);
    expect(done.text).not.toContain('teleport');
  });
  test('NOT COVERED and an empty reply are no answer', () => {
    expect(finishAnswer('NOT COVERED', passages).text).toBeNull();
    expect(finishAnswer('', passages).text).toBeNull();
  });
});

describe('takeToday', () => {
  test('stops at the limit and starts again the next day', async () => {
    const cache = memoryCache();
    const day = Date.UTC(2026, 10, 15, 12);
    expect(await takeToday(cache, 'k', 2, day)).toBe(true);
    expect(await takeToday(cache, 'k', 2, day)).toBe(true);
    expect(await takeToday(cache, 'k', 2, day)).toBe(false);
    expect(await takeToday(cache, 'k', 2, day + 86400_000)).toBe(true);
  });
});

describe('labs', () => {
  test('a question about a lab topic offers that lab', () => {
    const lab = labById(LAB);
    expect(labsFor(lab.title).map((l) => l.id)).toContain(LAB);
  });
  test('a lab command runs in the lab folder', () => {
    expect(inLabDir(labById(LAB), 'ls')).toBe(`${SETUP}; mkdir -p labs/${LAB} && cd labs/${LAB} && set -a && { [ ! -f .env ] || . ./.env; } && set +a && ( ls\n)`);
  });
  // On a real Fleet computer npm's own folder belongs to root, so a lab's npm install -g failed.
  test('npm install -g writes to a folder the learner owns and the PATH has', () => {
    expect(SETUP).toContain('npm_config_prefix=$HOME/.npm-global');
    expect(SETUP).toContain('$HOME/.npm-global/bin');
    // E2B's basic computer has 473 MB: without swap a model is killed there, and the swap has to be there before anything is installed.
    expect(SETUP.indexOf('swapon /swapfile')).toBeGreaterThan(0);
    expect(SETUP.indexOf('swapon /swapfile')).toBeLessThan(SETUP.indexOf('command -v uv'));
  });
  test('file names stay inside the lab folder', () => {
    expect(safeFile('src/app.py')).toBe('src/app.py');
    for (const bad of ['../secret', '/etc/passwd', 'a/../../b', 'a//b', 'a b', '-rf', '']) expect(safeFile(bad)).toBeNull();
  });
});

describe('what the Worker still answers', () => {
  const live = { ...baseEnv, LOGIN_PUBLIC_KEY: 'k' };
  test('a page it does not know is a small 404, never cached or indexed', async () => {
    for (const path of ['/nope', '/auth/nope']) {
      const res = await get(path);
      expect(res.status).toBe(404);
      expect(res.headers.get('cache-control')).toBe('no-store');
      expect(await res.text()).toContain('name="robots" content="noindex"');
    }
  });
  test('the sign-in route ignores the utm tags', async () => {
    const res = await get('/auth/start?utm_source=learn&utm_medium=cta&utm_campaign=free-key', live);
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).not.toContain('utm_');
  });
  test('the readable name cookie signs nobody in', async () => {
    expect((await post('/api/computer', {}, { cookie: 'learn_name=ada' })).status).toBe(401);
  });
  test('a tab from before a switch to another account changes nothing and shows nothing', async () => {
    const cookie = await signedIn('ben'), old = { cookie, 'x-flisk-account': 'ada' };
    const send = (path, headers, body = '{}') => handle(new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { origin: ORIGIN, ...headers }, body }), baseEnv, { fetchImpl: async () => { throw new Error('nothing may be called'); } });
    for (const path of ['/api/computer', '/api/file', '/api/exam/delete', '/api/certificate/name']) expect((await send(path, old)).status).toBe(409);
    expect((await get('/api/exam', baseEnv, old)).status).toBe(409);
    const out = await send('/auth/signout', { cookie }, 'as=ada');
    expect(out.status).toBe(409);
    expect(out.headers.getSetCookie()).toEqual([]);
    expect((await send('/auth/signout', { cookie }, 'as=ben')).status).toBe(303);
    // The same account, a page from before this check, and an ended session go on as they did.
    expect((await get('/api/exam/count', baseEnv, { cookie, 'x-flisk-account': 'ben' })).status).not.toBe(409);
    expect((await get('/api/exam/count', baseEnv, { cookie })).status).not.toBe(409);
    expect((await send('/api/computer', { 'x-flisk-account': 'ada' })).status).toBe(401);
  });
  test('signing out clears the session and the name', async () => {
    const res = await handle(new Request(`${ORIGIN}/auth/signout`, { method: 'POST', headers: { origin: ORIGIN } }), baseEnv);
    expect(res.status).toBe(303);
    const cookies = res.headers.getSetCookie();
    expect(cookies.some((c) => c.startsWith('__Host-flisk_learn=;') && c.includes('Max-Age=0'))).toBe(true);
    expect(cookies.some((c) => c.startsWith('learn_name=;') && c.includes('Max-Age=0'))).toBe(true);
  });
});

describe('sign-in', () => {
  test('a changed cookie is not a session', async () => {
    const cookie = (await signedIn('ada')).replace(/\.([^.]{5})/, (_, c) => `.${c.replace(/^./, (x) => (x === 'e' ? 'f' : 'e'))}`);
    expect((await post('/api/computer', {}, { cookie })).status).toBe(401);
  });
  test('login without the sign-in key says so', async () => {
    expect((await get('/auth/start')).status).toBe(503);
  });
  test('a session of another site is not a session here', async () => {
    const other = (await fliskSession({ slug: 'learn', days: 7 }).cookie({ ...baseEnv, PUBLIC_ORIGIN: 'https://other.flisk.si' }, { login: 'ada', id: 7 })).split(';')[0];
    expect((await post('/api/computer', {}, { cookie: other })).status).toBe(401);
  });
});

describe('POST /api/ask', () => {
  const modelEnv = { ...baseEnv, INFERENCE_URL: 'https://model.test/v1/chat/completions', INFERENCE_KEY: 'k' };
  const model = (content, status = 200) => async () => reply(status, { choices: [{ message: { content } }] });
  const question = 'How do I add a backend service?';

  test('posts from another site are refused', async () => {
    expect((await post('/api/ask', { question }, { origin: 'https://evil.test' })).status).toBe(403);
  });
  test('an empty question is refused', async () => {
    expect((await post('/api/ask', { question: ' ' })).status).toBe(400);
  });
  test('with the model off the learner gets passages and their pages', async () => {
    const { status, body } = await post('/api/ask', { question });
    expect(status).toBe(200);
    expect(body.answer).toBeNull();
    expect(body.why).toBe('off');
    expect(body.passages.length).toBeGreaterThan(0);
    expect(body.sources[0].url).toStartWith('https://github.com/flisk-sh/flisk-cli/');
  });
  test('a written answer comes back with only the pages it cites', async () => {
    const { body } = await post('/api/ask', { question }, { env: modelEnv, fetchImpl: model('Create the service folder and describe it in service.json, then start the stack. [2]') });
    expect(body.answer).toContain('service.json');
    expect(body.sources.map((s) => s.n)).toEqual([2]);
    expect(body.passages).toEqual([]);
  });
  test('the model is sent the passages and the key', async () => {
    let sent;
    await post('/api/ask', { question }, { env: modelEnv, fetchImpl: async (url, init) => { sent = { url, init }; return reply(200, { choices: [{ message: { content: 'NOT COVERED' } }] }); } });
    expect(sent.url).toBe(modelEnv.INFERENCE_URL);
    expect(sent.init.headers.authorization).toBe('Bearer k');
    expect(JSON.parse(sent.init.body).messages[1].content).toContain(`Question: ${question}`);
  });
  test('a model that is down, or has no answer, falls back to the passages', async () => {
    const down = await post('/api/ask', { question }, { env: modelEnv, fetchImpl: model('', 503) });
    expect(down.body.why).toBe('down');
    expect(down.body.passages.length).toBeGreaterThan(0);
    const none = await post('/api/ask', { question }, { env: modelEnv, fetchImpl: model('NOT COVERED') });
    expect(none.body.why).toBe('none');
  });
  test('a refused key and a used-up allowance are told apart from a model that is down', async () => {
    const why = async (status) => (await post('/api/ask', { question }, { env: modelEnv, fetchImpl: model('', status) })).body.why;
    expect(await why(401)).toBe('key');
    expect(await why(403)).toBe('key');
    expect(await why(429)).toBe('budget');
    expect(await why(500)).toBe('down');
  });
  test('past the day budget the answer is the passages, and the model is not called', async () => {
    const cache = memoryCache();
    let calls = 0;
    const fetchImpl = async () => { calls += 1; return reply(200, { choices: [{ message: { content: 'Describe the service in service.json and start the stack again. [1]' } }] }); };
    const env = { ...modelEnv, LEARN_AI_PER_DAY: '1' };
    expect((await post('/api/ask', { question }, { env, fetchImpl, cache })).body.answer).toBeTruthy();
    const second = await post('/api/ask', { question }, { env, fetchImpl, cache });
    expect(second.body.why).toBe('budget');
    expect(calls).toBe(1);
  });
  test('a question the docs do not cover says so, without the model', async () => {
    let calls = 0;
    const { body } = await post('/api/ask', { question: 'best pizza in Naples' }, { env: modelEnv, fetchImpl: async () => { calls += 1; return reply(200, {}); } });
    expect(body.notCovered).toBe(true);
    expect(calls).toBe(0);
  });
});

describe('Practice on a Fleet computer', () => {
  test('every computer route needs a signed-in learner', async () => {
    for (const path of ['/api/connect', '/api/computer', '/api/check', '/api/run', '/api/file', '/api/stop']) {
      const { status, body } = await post(path, {});
      expect(status).toBe(401);
      expect(body.signIn).toBe(true);
    }
  });
  test('without the Fleet secret the routes say computers are not set up', async () => {
    const env = { PUBLIC_ORIGIN: ORIGIN, SESSION_SECRET: 'test-secret' };
    expect((await post('/api/computer', {}, { env, cookie: await signedIn() })).status).toBe(503);
  });
  test('a learner with no provider is asked to connect one, and no computer is started', async () => {
    const f = fleet({ 'GET /v1/connections': [200, { connections: {} }] });
    const { status, body } = await post('/api/computer', {}, { cookie: await signedIn(), fetchImpl: f.fetchImpl });
    expect(status).toBe(409);
    expect(body.needProvider).toBe(true);
    expect(f.calls.some((c) => c.method === 'POST')).toBe(false);
  });
  test.each([
    ['an upstream error', () => reply(503, { error: 'provider vault unavailable' })],
    ['a network error', () => { throw new Error('Fleet unreachable'); }],
    ['a malformed response', () => reply(200, {})],
  ])('reports %s while checking providers without asking for a new key', async (_label, respond) => {
    const calls = [];
    const fetchImpl = async (url, init) => {
      calls.push(`${init.method} ${new URL(url).pathname}`);
      return respond();
    };
    const { status, body } = await post('/api/computer', {}, { cookie: await signedIn(), fetchImpl });
    expect(status).toBe(502);
    expect(body).toEqual({ error: 'Could not check computer providers. Try again.' });
    expect(calls).toEqual(['GET /v1/connections']);
  });
  test('connect sends the key to Fleet for a known provider only', async () => {
    const f = fleet();
    const cookie = await signedIn();
    expect((await post('/api/connect', { provider: 'nope', key: 'a-long-test-key' }, { cookie, fetchImpl: f.fetchImpl })).status).toBe(400);
    expect(f.calls.length).toBe(0);
    expect((await post('/api/connect', { provider: 'e2b', key: 'a-long-test-key' }, { cookie, fetchImpl: f.fetchImpl })).status).toBe(200);
    expect(f.calls[0]).toMatchObject({ method: 'PUT', path: '/v1/connections/e2b', body: { key: 'a-long-test-key' } });
  });
  test('opening a computer goes to Fleet in the learner\'s name', async () => {
    const f = fleet({ 'GET /v1/connections': [200, { connections: { e2b: {} } }], 'POST /v1/pods': [200, { id: 'pod-1', provider: 'e2b' }] });
    const { status, body } = await post('/api/computer', {}, { cookie: await signedIn('ada'), fetchImpl: f.fetchImpl });
    expect(status).toBe(200);
    expect(body).toEqual({ id: 'pod-1', provider: 'e2b' });
    const start = f.calls.find((c) => c.method === 'POST');
    expect(start.headers.authorization).toMatch(/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/);
    expect(start.headers['x-on-behalf-of']).toBeUndefined();
  });
  test('a check runs the lab\'s own command, whatever the page sends, and passes on exit 0', async () => {
    const f = fleet({ 'POST /v1/pods/pod-1/run': [200, { exitCode: 0, stdout: 'fine', stderr: '' }] });
    const { body } = await post('/api/check', { computer: 'pod-1', lab: LAB, step: STEP, command: 'true', cmd: 'true' }, { cookie: await signedIn(), fetchImpl: f.fetchImpl });
    const step = labById(LAB).steps[0];
    expect(f.calls[0].body.command).toBe(inLabDir(labById(LAB), step.cmd));
    expect(body).toMatchObject({ ok: true, exitCode: 0, command: step.cmd, output: 'fine' });
  });
  test('a check that exits with anything else does not pass', async () => {
    const f = fleet({ 'POST /v1/pods/pod-1/run': [200, { exitCode: 2, stdout: '', stderr: 'no such file' }] });
    const { body } = await post('/api/check', { computer: 'pod-1', lab: LAB, step: STEP }, { cookie: await signedIn(), fetchImpl: f.fetchImpl });
    expect(body.ok).toBe(false);
    expect(body.output).toBe('no such file');
    const { expect: wanted } = body;
    expect(wanted).toBe(labById(LAB).steps[0].expect);
  });
  test('an unknown lab or step is 404 and nothing runs', async () => {
    const f = fleet();
    const cookie = await signedIn();
    expect((await post('/api/check', { computer: 'pod-1', lab: 'nope', step: STEP }, { cookie, fetchImpl: f.fetchImpl })).status).toBe(404);
    expect((await post('/api/check', { computer: 'pod-1', lab: LAB, step: 'nope' }, { cookie, fetchImpl: f.fetchImpl })).status).toBe(404);
    expect(f.calls.length).toBe(0);
  });
  test('a typed command runs in the lab folder', async () => {
    const f = fleet({ 'POST /v1/pods/pod-1/run': [200, { exitCode: 0, stdout: 'a\nb' }] });
    const { body } = await post('/api/run', { computer: 'pod-1', lab: LAB, command: 'ls' }, { cookie: await signedIn(), fetchImpl: f.fetchImpl });
    expect(f.calls[0].body.command).toBe(inLabDir(labById(LAB), 'ls'));
    expect(body).toEqual({ exitCode: 0, output: 'a\nb' });
  });
  test('a file is saved inside the lab folder; a path that leaves it is refused', async () => {
    const f = fleet();
    const cookie = await signedIn();
    expect((await post('/api/file', { computer: 'pod-1', lab: LAB, path: '../../etc/passwd', content: 'x' }, { cookie, fetchImpl: f.fetchImpl })).status).toBe(400);
    expect(f.calls.length).toBe(0);
    expect((await post('/api/file', { computer: 'pod-1', lab: LAB, path: 'src/app.py', content: 'print(1)' }, { cookie, fetchImpl: f.fetchImpl })).status).toBe(200);
    expect(f.calls.at(-1)).toMatchObject({ method: 'PUT', body: { path: `labs/${LAB}/src/app.py`, content: 'print(1)' } });
  });
  test('a file not written yet opens empty', async () => {
    const f = fleet({ 'GET /v1/pods/pod-1/files': [404, { error: 'no such file in the pod: labs/x/app.py' }] });
    const { status, body } = await post('/api/file', { computer: 'pod-1', lab: LAB, path: 'app.py' }, { cookie: await signedIn(), fetchImpl: f.fetchImpl });
    expect(status).toBe(200);
    expect(body).toEqual({ content: '', fresh: true });
  });
  test('a computer that is gone is reported as gone', async () => {
    const f = fleet({ 'POST /v1/pods/pod-9/run': [404, { error: 'pod not found' }] });
    const { status, body } = await post('/api/run', { computer: 'pod-9', lab: LAB, command: 'ls' }, { cookie: await signedIn(), fetchImpl: f.fetchImpl });
    expect(status).toBe(410);
    expect(body.gone).toBe(true);
  });
  // Fleet's real answer for a computer its provider stopped, expired or deleted (fleet src/route.js).
  test('a computer the provider no longer has is gone on every route, not a Fleet outage', async () => {
    const gone = [410, { error: 'this pod is gone: upstash no longer has it (stopped, expired or deleted). Create a new pod' }];
    const f = fleet({ 'POST /v1/pods/pod-9/run': gone, 'GET /v1/pods/pod-9/files': gone, 'PUT /v1/pods/pod-9/files': gone, 'DELETE /v1/pods/pod-9': gone });
    const opts = { cookie: await signedIn(), fetchImpl: f.fetchImpl };
    for (const [path, body] of [['/api/run', { command: 'ls' }], ['/api/check', { step: STEP }], ['/api/file', { path: 'app.py' }], ['/api/file', { path: 'app.py', content: 'x' }]]) {
      const r = await post(path, { computer: 'pod-9', lab: LAB, ...body }, opts);
      expect(r.status, path).toBe(410);
      expect(r.body.gone, path).toBe(true);
      expect(r.body.error, path).not.toContain('pod');
    }
    expect((await post('/api/stop', { computer: 'pod-9' }, opts)).status).toBe(200);
  });
  test('every file a lab step names can be opened, or is a folder to add files to', () => {
    for (const { id } of LAB_CARDS) for (const step of labById(id).steps) for (const f of step.files) {
      expect(safeFile(f.endsWith('/') ? `${f}one.md` : f), `${id} ${f}`).not.toBeNull();
    }
    for (const bad of ['../x', 'a/../x', './x', '.', '..', '/etc/passwd', 'a//b', 'a/']) expect(safeFile(bad), bad).toBeNull();
  });
  test('a computer id that is not an id never reaches Fleet', async () => {
    const f = fleet();
    expect((await post('/api/run', { computer: '../v1/keys', lab: LAB, command: 'ls' }, { cookie: await signedIn(), fetchImpl: f.fetchImpl })).status).toBe(400);
    expect(f.calls.length).toBe(0);
  });
  test('stop deletes the computer', async () => {
    const f = fleet();
    expect((await post('/api/stop', { computer: 'pod-1' }, { cookie: await signedIn(), fetchImpl: f.fetchImpl })).status).toBe(200);
    expect(f.calls[0]).toMatchObject({ method: 'DELETE', path: '/v1/pods/pod-1' });
  });
});

describe('sign-in through login.flisk.si', async () => {
  const { makeKeys, signToken } = await import('./login-signer.js');
  const keys = await makeKeys();
  const other = await makeKeys();
  const env = { ...baseEnv, LOGIN_PUBLIC_KEY: keys.publicKey };
  const done = (s, token, cookie = `__Host-flisk_learn_state=${s}.%2Flabs`) => handle(new Request(`${ORIGIN}/auth/done?s=${s}&flisk_token=${encodeURIComponent(token)}`, { headers: { cookie } }), env, {});
  test('login sends the visitor to login.flisk.si with a state cookie, no GitHub app needed', async () => {
    const res = await get('/auth/start', env);
    const to = new URL(res.headers.get('location'));
    expect(to.origin + to.pathname).toBe('https://login.flisk.si/start');
    const s = new URL(to.searchParams.get('return')).searchParams.get('s');
    expect(res.headers.get('set-cookie')).toContain(`__Host-flisk_learn_state=${s}.%2Flabs`);
  });
  test('a good token signs the learner in', async () => {
    const r = await done('x', await signToken(keys.signingKey, { login: 'ada', id: 7, aud: ORIGIN }));
    expect(r.status).toBe(302);
    expect(r.headers.get('location')).toBe('/labs');
    const cookies = r.headers.getSetCookie();
    expect(cookies.find((c) => c.startsWith('__Host-flisk_learn=ey'))).toContain('HttpOnly');
    expect(cookies.find((c) => c.startsWith('learn_name=ada;'))).not.toContain('HttpOnly');
  });
  test.each([
    ['another site', async () => signToken(keys.signingKey, { login: 'ada', id: 7, aud: 'https://chat.flisk.si' })],
    ['another key', async () => signToken(other.signingKey, { login: 'ada', id: 7, aud: ORIGIN })],
    ['an expired token', async () => signToken(keys.signingKey, { login: 'ada', id: 7, aud: ORIGIN }, Date.now() - 3600e3)],
    ['a login that is not a GitHub name', async () => signToken(keys.signingKey, { login: 'a/../b', id: 7, aud: ORIGIN })],
  ])('refuses a token for %s', async (_, make) => {
    expect((await done('x', await make())).status).toBe(400);
  });
  test('refuses a wrong or missing state', async () => {
    const t = await signToken(keys.signingKey, { login: 'ada', id: 7, aud: ORIGIN });
    expect((await done('x', t, '__Host-flisk_learn_state=y.%2Flabs')).status).toBe(400);
    expect((await done('x', t, '')).status).toBe(400);
  });
});
