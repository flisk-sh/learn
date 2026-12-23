// The Flisk Foundations exam (ADR 3, 7 and 9). The questions come from the private repository flisk-sh/learn-exam through
// Workers KV. Each person has one Durable Object, found by the GitHub number: it picks the questions, keeps the right
// answers to itself, grades, and holds back a new try for 3 days.
const DAY = 86_400_000;
export const RULES = {
  minutes: 60,
  pass: 0.7,
  waitDays: 3,
  validDays: 365,
  sendWithinHours: 24, // the page sends the answers when the time is up; this leaves room when the free requests of a day are used up
  perArea: { run: 12, agents: 10, publish: 8, change: 6, identity: 4 },
};
const AREAS = Object.entries(RULES.perArea);
export const EXAM_SIZE = AREAS.reduce((n, [, of]) => n + of, 0);

const randomIndex = (maxExclusive) => {
  const range = maxExclusive >>> 0;
  const maxUint32PlusOne = 0x1_0000_0000;
  const limit = Math.floor(maxUint32PlusOne / range) * range;
  const buf = new Uint32Array(1);
  let value;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % range;
};

const shuffled = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Whether there are enough questions in each area for one exam. */
export const bankReady = (bank) => Array.isArray(bank?.questions) && AREAS.every(([id, of]) => bank.questions.filter((q) => q.domain === id).length >= of);

/** One exam: the right number for each area, first those that the person has not had. Options in random order, `right` holds their places. */
export function makeExam(bank, seen = []) {
  const had = new Set(seen);
  const picked = AREAS.flatMap(([id, of]) => {
    const all = shuffled(bank.questions.filter((q) => q.domain === id));
    return [...all.filter((q) => !had.has(q.id)), ...all.filter((q) => had.has(q.id))].slice(0, of);
  });
  return shuffled(picked).map(({ id, domain, q, options, answers }) => {
    const order = shuffled(options.map((_, i) => i));
    return { id, domain, q, options: order.map((i) => options[i]), right: order.flatMap((from, to) => (from < answers ? [to] : [])) };
  });
}

/** `answers[i]` holds the places of the chosen options of question i. A question counts only when all of it is right. */
export function grade(questions, answers) {
  const areas = Object.fromEntries(AREAS.map(([id]) => [id, [0, 0]]));
  questions.forEach((q, i) => {
    const chosen = new Set(Array.isArray(answers?.[i]) ? answers[i] : []);
    areas[q.domain][1] += 1;
    if (chosen.size === q.right.length && q.right.every((n) => chosen.has(n))) areas[q.domain][0] += 1;
  });
  const right = Object.values(areas).reduce((n, [got]) => n + got, 0);
  return { areas, right, of: questions.length, passed: right >= questions.length * RULES.pass };
}

const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
// What the browser may see of an open exam: never `right`, and no id.
const shown = ({ started, questions }) => ({
  started, endsAt: started + RULES.minutes * 60_000, sendBy: started + RULES.sendWithinHours * 3_600_000,
  questions: questions.map(({ domain, q, options, right }) => ({ domain, q, options, answers: right.length })),
});

/**
 * One person's exams. Storage: `open` (the exam under way, with its answers), `last` (when the last one started), `seen` (ids of
 * the questions they had) and `attempts` (GitHub name, date, version, score per area). The object with the name "count" holds only
 * two numbers: exams finished and exams passed.
 */
export class ExamRecord {
  constructor(state, _env, now = Date.now) { this.storage = state.storage; this.now = now; }

  async fetch(request) {
    const action = new URL(request.url).pathname.slice(1);
    const body = request.method === 'POST' ? await request.json() : {};
    if (action === 'count') return reply(200, await this.count(body));
    if (action === 'start') return this.start(body);
    if (action === 'finish') return this.finish(body);
    if (action === 'delete') return this.forget();
    return reply(200, await this.status());
  }

  async openExam() {
    const open = await this.storage.get('open');
    return open && this.now() < shown(open).sendBy ? open : null;
  }

  async status() {
    const [open, last, attempts] = [await this.openExam(), await this.storage.get('last'), await this.storage.get('attempts')];
    const nextAt = last ? last + RULES.waitDays * DAY : 0;
    return { open: open ? shown(open) : null, nextAt: nextAt > this.now() ? nextAt : null, attempts: attempts || [] };
  }

  async start({ login, bank }) {
    const now = await this.status();
    if (now.open) return reply(200, now); // a second tab, or a page opened again: the same exam and the same clock
    if (now.nextAt) return reply(409, { ...now, error: 'You can take the exam again after 3 days.' });
    const seen = (await this.storage.get('seen')) || [];
    const questions = makeExam(bank, seen);
    const ids = questions.map((q) => q.id);
    const started = this.now();
    await this.storage.deleteAlarm(); // left from "delete my results"; it must not delete this new exam
    // Somebody who has had every question starts again with a clean list.
    await this.storage.put({ open: { login, version: bank.version, started, questions }, last: started, seen: ids.some((id) => seen.includes(id)) ? ids : [...seen, ...ids] });
    return reply(200, await this.status());
  }

  async finish({ started, answers }) {
    const attempts = (await this.storage.get('attempts')) || [];
    const before = attempts.find((a) => a.started === started);
    if (before) return reply(200, { ...(await this.status()), result: before }); // sent twice, because the first answer got lost
    const open = await this.openExam();
    if (!open || open.started !== started) return reply(410, { ...(await this.status()), error: 'This exam is no longer open.' });
    const score = grade(open.questions, answers);
    const result = { login: open.login, started, version: open.version, ...score, ...(score.passed && { validUntil: started + RULES.validDays * DAY }) };
    await this.storage.put('attempts', [...attempts, result]);
    await this.storage.delete('open');
    return reply(200, { ...(await this.status()), result, counted: true });
  }

  // Everything goes, except the date of the last exam: without it, deleting would allow a new try at once. That goes after the 3 days.
  async forget() {
    const last = await this.storage.get('last');
    const until = (last || 0) + RULES.waitDays * DAY;
    // By name, not deleteAll(): a write right after deleteAll() breaks the object in Cloudflare's runtime (SQLITE_IOERR).
    await this.storage.delete(['open', 'seen', 'attempts']);
    if (until > this.now()) await this.storage.setAlarm(until);
    else await this.storage.deleteAll();
    return reply(200, await this.status());
  }

  async alarm() { await this.storage.deleteAll(); }

  async count({ passed }) {
    const n = (await this.storage.get('count')) || { finished: 0, passed: 0 };
    if (passed === undefined) return n;
    const next = { finished: n.finished + 1, passed: n.passed + (passed ? 1 : 0) };
    await this.storage.put('count', next);
    return next;
  }
}

// ---- the Worker's side
const CLOSED = { error: 'The exam is closed at the moment. The practice exam still works.', closed: true };
const call = async (env, name, action, body) => {
  const res = await env.EXAM.get(env.EXAM.idFromName(name)).fetch(`https://exam/${action}`, body && { method: 'POST', body: JSON.stringify(body) });
  return { status: res.status, data: await res.json() };
};

/** GET /api/exam (person), GET /api/exam/count, POST /api/exam/{start,finish,delete}. Returns [status, body]. */
export async function exam(action, env, person, body) {
  if (!env.EXAM || !env.EXAM_QUESTIONS) return [503, CLOSED];
  try {
    if (action === 'count') return [200, (await call(env, 'count', 'count')).data];
    const me = `github:${person.id}`;
    if (action === 'status' || action === 'delete') { const r = await call(env, me, action, action === 'delete' ? {} : undefined); return [r.status, r.data]; }
    if (action === 'start') {
      const bank = await env.EXAM_QUESTIONS.get('questions', 'json');
      if (!bankReady(bank)) return [503, CLOSED];
      const r = await call(env, me, 'start', { login: person.login, bank });
      return [r.status, r.data];
    }
    const { status, data: { counted, ...data } } = await call(env, me, 'finish', { started: body?.started, answers: body?.answers });
    // The result is safe by now. A count that fails must not hide it.
    if (counted) await call(env, 'count', 'count', { passed: data.result.passed }).catch((err) => console.error('[exam] count:', err));
    return [status, data];
  } catch (err) {
    console.error('[exam]', err);
    return [503, CLOSED];
  }
}
