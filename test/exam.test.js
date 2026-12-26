// The exam on the server: which questions, the clock, the grade, the 3 days, and what the browser may see.
import { describe, expect, test } from 'bun:test';
import { madeUpBank, memoryExam } from '../scripts/memory-exam.mjs';
import { bankReady, EXAM_SIZE, grade, makeExam, RULES } from '../src/exam.js';
import { fliskSession } from '../src/flisk-session.js';
import { handle } from '../src/index.js';

const ORIGIN = 'https://learn.flisk.si';
const HOUR = 3_600_000, DAY = 24 * HOUR;
const auth = fliskSession({ slug: 'learn', days: 7 });

// One site with its own clock for the exam, and people who are signed in.
function site(options = {}) {
  let time = Date.UTC(2027, 0, 5, 12);
  const memory = memoryExam({ ...options, now: () => time });
  const env = { PUBLIC_ORIGIN: ORIGIN, SESSION_SECRET: 'test-secret', EXAM: memory.EXAM, EXAM_QUESTIONS: memory.EXAM_QUESTIONS };
  const person = (login, id) => async (action = '', body = {}, { origin = ORIGIN } = {}) => {
    const cookie = login ? (await auth.cookie(env, { login, id }, Date.now())).split(';')[0] : '';
    const init = action && action !== 'count' ? { method: 'POST', headers: { origin, cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) } : { headers: { cookie } };
    const res = await handle(new Request(`${ORIGIN}/api/exam${action && `/${action}`}`, init), env, {});
    return { status: res.status, body: await res.json() };
  };
  return { env, person, object: memory.object, wait: (ms) => { time += ms; } };
}
// The right places of the open exam, read from the storage that the browser never sees; `wrong` of them are left empty.
const answersFor = (s, id, wrong = 0) => s.object(`github:${id}`).data.get('open').questions.map((q, i) => (i < wrong ? [] : q.right));
const take = async (s, me, id, wrong = 0) => {
  const { body } = await me('start');
  return me('finish', { started: body.open.started, answers: answersFor(s, id, wrong) });
};

describe('one exam', () => {
  const bank = madeUpBank();
  test('has 40 questions with the shares of ADR 3', () => {
    const qs = makeExam(bank);
    expect(EXAM_SIZE).toBe(40);
    expect(new Set(qs.map((q) => q.id)).size).toBe(40);
    for (const [id, of] of Object.entries(RULES.perArea)) expect(qs.filter((q) => q.domain === id)).toHaveLength(of);
  });
  test('knows where the right options went', () => {
    for (const q of makeExam(bank)) for (const [i, o] of q.options.entries()) expect(q.right.includes(i)).toBe(o.startsWith('right'));
  });
  test('three exams in a row share no question', () => {
    const seen = [];
    for (let n = 0; n < 3; n += 1) seen.push(...makeExam(bank, seen).map((q) => q.id));
    expect(new Set(seen).size).toBe(120);
  });
  test('needs enough questions in every area', () => {
    expect(bankReady(bank)).toBe(true);
    expect(bankReady({ questions: bank.questions.filter((q) => q.id !== 'identity-0').slice(0, -9) })).toBe(false);
    expect(bankReady(null)).toBe(false);
  });
});

describe('the grade', () => {
  const qs = [{ domain: 'run', right: [1] }, { domain: 'run', right: [0, 2] }];
  test('two right answers count only together, and extra ones spoil it', () => {
    expect(grade(qs, [[1], [2, 0]]).right).toBe(2);
    expect(grade(qs, [[1], [0]]).right).toBe(1);
    expect(grade(qs, [[1, 2], [0, 1, 2]]).right).toBe(0);
  });
  test('broken answers are wrong answers', () => {
    for (const bad of [undefined, null, 'x', {}, [null, 'ab'], [['1'], [0, 0]]]) expect(grade(qs, bad).right).toBe(0);
  });
});

describe('taking it', () => {
  test('28 of 40 passes and 27 does not', async () => {
    const s = site();
    const pass = await take(s, s.person('ada', 7), 7, 12);
    expect(pass.body.result).toMatchObject({ right: 28, of: 40, passed: true, login: 'ada' });
    expect(pass.body.result.validUntil - pass.body.result.started).toBe(365 * DAY);
    const fail = await take(s, s.person('bob', 8), 8, 13);
    expect(fail.body.result).toMatchObject({ right: 27, passed: false });
    expect(fail.body.result.validUntil).toBeUndefined();
    expect((await s.person('')('count')).body).toEqual({ finished: 2, passed: 1 });
  });
  test('the browser never gets the right answers', async () => {
    const s = site();
    const { body } = await s.person('ada', 7)('start');
    expect(body.open.questions).toHaveLength(40);
    for (const q of body.open.questions) expect(Object.keys(q).sort()).toEqual(['answers', 'domain', 'options', 'q']);
  });
  test('opening the page again gives the same exam and the same clock', async () => {
    const s = site(), me = s.person('ada', 7);
    const first = (await me('start')).body.open;
    s.wait(10 * 60_000);
    expect((await me('start')).body.open).toEqual(first);
    expect((await me()).body.open).toEqual(first);
    expect(first.endsAt - first.started).toBe(HOUR);
  });
  test('answers sent twice give one attempt', async () => {
    const s = site(), me = s.person('ada', 7);
    const { started } = (await me('start')).body.open;
    const answers = answersFor(s, 7);
    const [a, b] = [await me('finish', { started, answers }), await me('finish', { started, answers: [] })];
    expect(b.body.result).toEqual(a.body.result);
    expect(b.body.attempts).toHaveLength(1);
    expect((await me('count')).body.finished).toBe(1);
  });
  test('answers can still be sent later the same day, not after 24 hours', async () => {
    const s = site(), me = s.person('ada', 7), other = s.person('bob', 8);
    const [a, b] = [(await me('start')).body.open, (await other('start')).body.open];
    const late = answersFor(s, 8);
    s.wait(23 * HOUR);
    expect((await me('finish', { started: a.started, answers: answersFor(s, 7) })).body.result.passed).toBe(true);
    s.wait(2 * HOUR);
    expect((await other('finish', { started: b.started, answers: late })).status).toBe(410);
    expect((await other()).body).toMatchObject({ open: null, attempts: [] });
  });
});

describe('3 days between two exams', () => {
  test('counts from the start, and the next exam has other questions', async () => {
    const s = site(), me = s.person('ada', 7);
    await me('start');
    const first = s.object('github:7').data.get('open').questions.map((q) => q.id);
    await me('finish', { started: s.object('github:7').data.get('open').started, answers: [] });
    s.wait(3 * DAY - 1);
    const early = await me('start');
    expect(early.status).toBe(409);
    expect(early.body.open).toBeNull();
    s.wait(1);
    expect((await me('start')).status).toBe(200);
    expect(s.object('github:7').data.get('open').questions.some((q) => first.includes(q.id))).toBe(false);
  });
  test('an exam that nobody finished counts too', async () => {
    const s = site(), me = s.person('ada', 7);
    await me('start');
    s.wait(25 * HOUR);
    expect((await me('start')).status).toBe(409);
  });
  test('a new GitHub name does not help, and another person is not held back', async () => {
    const s = site();
    await take(s, s.person('ada', 7), 7);
    expect((await s.person('ada-new', 7)('start')).status).toBe(409);
    expect((await s.person('ada', 9)('start')).status).toBe(200);
  });
});

describe('deleting my results', () => {
  test('keeps only the date, and that goes after the 3 days', async () => {
    const s = site(), me = s.person('ada', 7);
    await take(s, me, 7);
    expect((await me('delete')).body.attempts).toEqual([]);
    const mine = s.object('github:7');
    expect([...mine.data.keys()]).toEqual(['last', 'deleted']);
    expect((await me('start')).status).toBe(409);
    expect(mine.alarm.at).toBe(mine.data.get('last') + 3 * DAY);
    await mine.record.alarm();
    expect(mine.data.size).toBe(0);
  });
  test('after the 3 days what is left goes 10 minutes after the delete', async () => {
    const s = site(), me = s.person('ada', 7);
    await take(s, me, 7);
    s.wait(3 * DAY);
    await me('delete');
    const mine = s.object('github:7');
    expect([...mine.data.keys()]).toEqual(['last', 'deleted']);
    expect(mine.alarm.at).toBe(mine.data.get('deleted') + 600_000);
    await mine.record.alarm();
    expect(mine.data.size).toBe(0);
    expect((await me('start')).status).toBe(200);
  });
  test('an old alarm does not delete a new exam', async () => {
    const s = site(), me = s.person('ada', 7);
    await take(s, me, 7);
    await me('delete');
    s.wait(3 * DAY);
    await me('start');
    expect(s.object('github:7').alarm.at).toBeNull();
  });
});

describe('who may, and when it is closed', () => {
  test('needs a sign-in, and a request from this site', async () => {
    const s = site();
    expect((await s.person('')()).status).toBe(401);
    expect((await s.person('')('start')).status).toBe(401);
    expect((await s.person('ada', 7)('start', {}, { origin: 'https://evil.example' })).status).toBe(403);
  });
  test('is closed without storage, without questions, and when the storage does not answer', async () => {
    const none = site();
    delete none.env.EXAM;
    expect((await none.person('ada', 7)()).body.closed).toBe(true);
    expect((await site({ bank: { version: 'x', questions: [] } }).person('ada', 7)('start')).status).toBe(503);
    const broken = site();
    broken.env.EXAM = { idFromName: () => '', get: () => ({ fetch: async () => { throw new Error('down'); } }) };
    expect((await broken.person('ada', 7)()).body.closed).toBe(true);
  });
});
