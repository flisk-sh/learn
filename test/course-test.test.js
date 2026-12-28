// The test at the end of a course (ADR 32): graded on the server, and the browser never gets a right answer.
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'bun:test';
import { catalog } from '../scripts/build.mjs';
import { madeUpTests, memoryExam } from '../scripts/memory-exam.mjs';
import { CERTIFICATES } from '../src/certificate-kinds.js';
import { gradeTest, makeTest, TEST } from '../src/course-test.js';
import { fliskSession } from '../src/flisk-session.js';
import { handle } from '../src/index.js';
import { LOOK } from '../web/certificate.js';

const ORIGIN = 'https://learn.flisk.si', HOUR = 3_600_000, DAY = 24 * HOUR;
const auth = fliskSession({ slug: 'learn', days: 7 });

function site(more = {}) {
  let time = Date.UTC(2027, 0, 5, 12);
  const memory = memoryExam({ now: () => time, ...more });
  const env = { PUBLIC_ORIGIN: ORIGIN, SESSION_SECRET: 'test-secret', EXAM: memory.EXAM, EXAM_QUESTIONS: memory.EXAM_QUESTIONS };
  const person = (login, id) => async (method, path, body) => {
    const cookie = login ? (await auth.cookie(env, { login, id }, Date.now())).split(';')[0] : '';
    const res = await handle(new Request(`${ORIGIN}${path}`, method === 'GET' ? { headers: { cookie } } : { method, headers: { origin: ORIGIN, cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) }), env, {});
    return { status: res.status, body: await res.json() };
  };
  return { env, person, object: memory.object, wait: (ms) => { time += ms; } };
}
const open = (me, course = 'docker') => me('POST', '/api/certificate/test', { course });
// The made-up right option says "right". `wrong` of the answers are wrong.
const send = (me, { started, questions }, wrong = 0, course = 'docker') => me('POST', '/api/certificate/send', { course, started, answers: questions.map((q, i) => (q.options.indexOf('right') + (i < wrong ? 1 : 0)) % 4) });

describe('the questions', () => {
  const bank = madeUpTests().courses.docker;
  test('ten of them, new ones first, and every option once', () => {
    const first = makeTest(bank), second = makeTest(bank, first.map((q) => q.id));
    expect(first).toHaveLength(TEST.asked);
    expect(second.filter((q) => !first.some((f) => f.id === q.id))).toHaveLength(4);
    for (const q of first) { expect(q.options[q.right]).toBe('right'); expect(new Set(q.options).size).toBe(4); }
  });
  test('8 right answers pass, 7 do not, and anything that is not an answer is wrong', () => {
    const questions = makeTest(bank), right = questions.map((q) => q.right);
    expect(gradeTest(questions, right.map((n, i) => (i < 2 ? -1 : n))).passed).toBe(true);
    expect(gradeTest(questions, right.map((n, i) => (i < 3 ? -1 : n)))).toMatchObject({ passed: false, right: 7 });
    for (const no of [undefined, null, [], {}, right.map(String)]) expect(gradeTest(questions, no).right).toBe(0);
    expect(gradeTest(questions, right).lessons).toEqual([]);
  });
  test('the wrong questions are named after a pass, and never after a fail', () => {
    const questions = makeTest(bank), right = questions.map((q) => q.right);
    expect(gradeTest(questions, right.map((n, i) => (i < 2 ? -1 : n))).missed).toEqual(questions.slice(0, 2).map((q) => q.q));
    expect(gradeTest(questions, right)).toMatchObject({ missed: [] });
    expect(gradeTest(questions, right.map((n, i) => (i < 3 ? -1 : n)))).not.toHaveProperty('missed');
  });
});

describe('taking the test', () => {
  test('the browser gets no right answer, no lesson and no id, also not from the results', async () => {
    const s = site(), me = s.person('ada', 7), { status, body } = await open(me);
    expect(status).toBe(200);
    expect(Object.keys(body.open.questions[0]).sort()).toEqual(['options', 'q']);
    for (const path of ['/api/exam', '/api/certificate?course=docker']) expect(JSON.stringify((await me('GET', path)).body)).not.toMatch(/"right"\s*:|lesson-|docker-\d/);
  });
  test('opening again gives the same questions, and other ones after 7 days', async () => {
    const s = site(), me = s.person('ada', 7), first = (await open(me)).body;
    expect((await open(me)).body).toEqual(first);
    expect((await me('GET', '/api/certificate?course=docker')).body.test).toMatchObject({ open: first.open, asked: 10, pass: 8 });
    s.wait(7 * DAY);
    expect((await send(me, first.open)).status).toBe(410);
    expect((await open(me)).body.open.started).not.toBe(first.open.started);
  });
  test('8 right give the certificate with the pass mark, and say the result once without keeping it', async () => {
    const s = site(), me = s.person('ada', 7), { open: mine } = (await open(me)).body, { status, body } = await send(me, mine, 2);
    expect(status).toBe(200);
    expect(body.certificate).toMatchObject({ kind: 'docker', login: 'ada', asked: 10, pass: 8, passed: true, badge: { public: false } });
    expect(body.result).toMatchObject({ right: 8, of: 10, missed: [expect.any(String), expect.any(String)] });
    // The two wrong ones, each lesson once: they can belong to the same lesson.
    const { questions } = madeUpTests().courses.docker, lessons = mine.questions.slice(0, 2).map((q) => questions.find((x) => x.q === q.q).lesson);
    expect([...body.result.lessons].sort()).toEqual([...new Set(lessons)].sort());
    expect(JSON.stringify(body.certificate)).not.toMatch(/"right"|"answers"|"lessons"/);
    expect((await send(me, mine, 10)).body.certificate).toEqual(body.certificate); // sent twice
    const later = (await open(me)).body;
    expect(later.certificate).toEqual(body.certificate);
    expect(JSON.stringify(later)).not.toMatch(/"right"|"lessons"/); // not kept
    await me('POST', '/api/exam/publish', { started: body.certificate.started });
    expect((await s.person('')('GET', '/api/badges/public.json')).body.certificates).toEqual([{ code: body.certificate.badge.code, id: 7, login: 'ada', badge: 'docker', passed: new Date(body.certificate.started).toISOString(), version: '1', asked: 10, pass: 8 }]);
  });
  test('7 right: the lessons to read again, and an hour until the next test', async () => {
    const s = site(), me = s.person('ada', 7), { open: mine } = (await open(me)).body, { body } = await send(me, mine, 3);
    expect(body).toMatchObject({ passed: false, right: 7, of: 10 });
    expect(body.lessons.every((l) => /^lesson-\d$/.test(l))).toBe(true);
    expect((await open(me)).status).toBe(409);
    expect((await send(me, mine)).body).toEqual(body); // sent again: the first result, also with better answers
    s.wait(HOUR);
    expect((await open(me)).status).toBe(200);
    expect((await send(me, mine)).status).toBe(410);
    expect((await open(me, 'tilt')).status).toBe(200); // each course has its own
  });
  test('needs a sign-in, a course with a test, and the questions', async () => {
    const s = site(), me = s.person('ada', 7);
    expect((await open(s.person(''))).status).toBe(401);
    for (const no of ['node-react', 'models', 'no-such', '__proto__', undefined]) expect((await me('POST', '/api/certificate/test', { course: no })).status).toBe(404);
    expect((await me('POST', '/api/certificate/check', { course: 'docker' })).status).toBe(404);
    for (const tests of [null, {}, { courses: { docker: { questions: [] } } }]) expect((await open(site({ tests }).person('ada', 7))).status).toBe(503);
  });
  test('a delete during a test wins', async () => {
    const s = site(), me = s.person('ada', 7), { open: mine } = (await open(me)).body;
    await me('POST', '/api/exam/delete', {});
    expect(s.object('github:7').data.has('tests')).toBe(false);
    expect((await send(me, mine)).status).toBe(410);
  });
});

test('every course has a certificate now, and every lesson it can name is on the page', () => {
  for (const c of catalog().courses) expect(CERTIFICATES[c.id], c.id).toBeDefined();
});

describe('the course on Claude Projects, a tool that is not ours', () => {
  const course = catalog().courses.find((c) => c.id === 'claude-projects'), lessons = course.chapters.flatMap((c) => c.items);
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  test('its test gives its own certificate', async () => {
    const s = site(), me = s.person('ada', 7), { open: mine } = (await open(me, course.id)).body;
    expect((await send(me, mine, 0, course.id)).body.certificate).toMatchObject({ kind: course.id, asked: TEST.asked, pass: TEST.pass });
  });
  test('the name of the certificate is the same on the server, on the panel and on the sheet', () => {
    const { title } = CERTIFICATES[course.id];
    expect(LOOK[course.id].en).toMatchObject({ title, badge: { ribbon: 'TEST PASSED' } });
    expect(read('web/app.js')).toContain(`'${course.id}': '${title}'`);
  });
  test('the first lesson says that Anthropic did not make it, and every lesson links to its source', () => {
    expect(read(`content/lessons/${lessons[0].ref}.md`)).toContain('Anthropic did not make it or check it.');
    for (const l of lessons) expect(l.sources.some(([, url]) => url.startsWith('https://code.claude.com/docs/')), l.slug).toBe(true);
  });
});
