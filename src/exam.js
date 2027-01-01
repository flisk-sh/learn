// The Flisk Foundations exam (ADR 3, 7 and 9). The questions come from the private repository flisk-sh/learn-exam through
// Workers KV. Each person has one Durable Object, found by the GitHub number: it picks the questions, keeps the right
// answers to itself, grades, and holds back a new try for 3 days.
import { gradeTest, makeTest, shownTest, TEST } from './course-test.js';
import { logError } from './log.js';
import { shuffled } from './shuffle.js';

const DAY = 86_400_000;
const HOUR = 3_600_000;
export const RULES = {
  minutes: 60,
  pass: 0.7,
  waitDays: 3,
  validDays: 365,
  checksPerHour: 10, // "Check my app" (ADR 22): an app that is waking up needs a few
  namesPerHour: 10, // changes of the name on a certificate (ADR 22)
  stepMinutes: 10, // how long a delete is remembered (ADR 31): longer than any lab step runs
  sendWithinHours: 24, // the page sends the answers when the time is up; this leaves room when the free requests of a day are used up
  perArea: { run: 12, agents: 10, publish: 8, change: 6, identity: 4 },
};
const AREAS = Object.entries(RULES.perArea);
export const EXAM_SIZE = AREAS.reduce((n, [, of]) => n + of, 0);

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

// ---- the badge (ADR 14). The code is 12 characters of Crockford base32 (60 bits): 0-9 and A-Z without I, L, O and U.
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const BADGE_CODE = /^[0-9A-HJKMNP-TV-Z]{12}$/;
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => CROCKFORD[n & 31]).join(''); // 256 is a multiple of 32: no bias
/** What is public about a badge, and nothing else: never a score, an answer or a question id. A certificate for a project (ADR 22) has no end. */
export const badgeRow = (id, login, a) => (a.kind
  ? { id, login, badge: a.kind, passed: new Date(a.started).toISOString(), version: a.version, ...(a.host ? { repo: a.repo, host: a.host } : a.asked ? { asked: a.asked, pass: a.pass } : { checked: a.checked, own: a.own }), ...(a.name && { name: a.name }) }
  : { id, login, badge: 'foundations', passed: new Date(a.started).toISOString(), validUntil: new Date(a.validUntil).toISOString(), version: a.version, ...(a.name && { name: a.name }) });
const PUBLIC_FIELDS = ['id', 'login', 'badge', 'passed', 'validUntil', 'version', 'repo', 'host', 'checked', 'own', 'asked', 'pass', 'name'];
const onlyPublic = (row) => Object.fromEntries(PUBLIC_FIELDS.filter((k) => row[k] !== undefined).map((k) => [k, row[k]]));

// Whether the public list has the login and the name of now.
const upToDate = (a, login) => a.badge.login === login && (a.badge.name || '') === (a.name || '');

const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
// What the browser may see of an open exam: never `right`, and no id.
const shown = ({ started, questions }) => ({
  started, endsAt: started + RULES.minutes * 60_000, sendBy: started + RULES.sendWithinHours * 3_600_000,
  questions: questions.map(({ domain, q, options, right }) => ({ domain, q, options, answers: right.length })),
});

/**
 * One person's exams. Storage: `open` (the exam under way, with its answers), `last` (when the last one started), `seen` (ids of
 * the questions they had) and `attempts` (GitHub name, date, version, score per area). For a finished project (ADR 22): `certificates`
 * and `checks` (when the person pressed "Check my app" in the last hour) and `names` (when they changed the name on it in the last hour).
 * For the course tests (ADR 32): `tests`, by course: { open: { started, questions }, seen: [question ids], last: time of the last one not passed }.
 * For the labs (ADR 31): `labs`, the steps that Learn saw pass and when, { '<lab>:<step>': time }.
 * The object with the name "count" holds only two numbers: exams finished and exams passed.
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
    if (action === 'check') return this.check(body);
    if (action === 'earn') return this.earn(body);
    if (action === 'name') return this.name(body);
    if (action === 'step') return this.step(body);
    if (action === 'test') return this.test(body);
    if (action === 'send') return this.send(body);
    if (['prepare', 'lookup', 'mark'].includes(action)) return this.badge(action, body);
    if (['put', 'remove', 'get', 'list'].includes(action)) return this.publicBadges(action, body);
    return reply(200, await this.status());
  }

  async openExam() {
    const open = await this.storage.get('open');
    return open && this.now() < shown(open).sendBy ? open : null;
  }

  async status() {
    const [open, last, attempts, certificates] = [await this.openExam(), await this.storage.get('last'), await this.storage.get('attempts'), await this.storage.get('certificates')], labs = (await this.storage.get('labs')) || {};
    const nextAt = last ? last + RULES.waitDays * DAY : 0;
    return { open: open ? shown(open) : null, nextAt: nextAt > this.now() ? nextAt : null, attempts: attempts || [], certificates: certificates || [], steps: Object.keys(labs), tests: await this.testStates() };
  }

  async start({ login, bank }) {
    const now = await this.status();
    if (now.open) return reply(200, now); // a second tab, or a page opened again: the same exam and the same clock
    if (now.nextAt) return reply(409, { ...now, error: 'You can take the exam again after 3 days.' });
    const seen = (await this.storage.get('seen')) || [];
    const questions = makeExam(bank, seen);
    const ids = questions.map((q) => q.id);
    const started = this.now();
    // An alarm left from "delete my results" must not delete this new exam. The times of the checks were waiting for it, so they go now.
    if ((await this.storage.getAlarm()) !== null) { await this.storage.deleteAlarm(); await this.storage.delete(['checks', 'deleted']); }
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
    const result = { login: open.login, started, version: open.version, ...score, ...(score.passed && { validUntil: started + RULES.validDays * DAY, badge: { code: newCode(), public: false } }) };
    await this.storage.put('attempts', [...attempts, result]);
    await this.storage.delete('open');
    return reply(200, { ...(await this.status()), result, counted: true });
  }

  // One press of "Check my app". Counted before anything is fetched, so two presses at once are two. A person who has the certificate
  // needs no check.
  async check({ kind }) {
    const have = ((await this.storage.get('certificates')) || []).find((c) => c.kind === kind);
    if (have) return reply(200, { certificate: have });
    const checks = ((await this.storage.get('checks')) || []).filter((t) => t > this.now() - HOUR);
    if (checks.length >= RULES.checksPerHour) return reply(429, { nextAt: checks[0] + HOUR });
    const at = this.now();
    await this.storage.put('checks', [...checks, at]);
    return reply(200, { at, left: RULES.checksPerHour - checks.length - 1 });
  }

  // `started` is when the app passed, and the certificate's own number, as for an exam. So publish, unpublish and mark work for both.
  // `at` is the check that passed. When it is gone, the person deleted their results while the check ran, and nothing is stored.
  async earn({ kind, login, repo, host, version, at }) {
    if (!((await this.storage.get('checks')) || []).includes(at)) return reply(410, { error: 'You deleted your results during the check. Press Check my app again.' });
    const [attempts, certificates] = [(await this.storage.get('attempts')) || [], (await this.storage.get('certificates')) || []];
    const have = certificates.find((c) => c.kind === kind);
    if (have) return reply(200, { certificate: have });
    let started = this.now();
    while ([...attempts, ...certificates].some((a) => a.started === started)) started += 1;
    const certificate = { kind, login, repo, host, version, started, passed: true, badge: { code: newCode(), public: false } };
    await this.storage.put('certificates', [...certificates, certificate]);
    return reply(200, { certificate });
  }

  // A lab step that passed (ADR 31), and the certificates that are complete with it. Without `step` it only looks for those.
  // `rules` come from src/lab-certificates.js. A certificate that is there stays as it is, also when a lab gets more steps later.
  // `ran` is how many milliseconds the check took. A delete during that time wins, and nothing is stored.
  async step({ step, login, rules, ran = 0 }) {
    if (this.now() - ran < ((await this.storage.get('deleted')) || 0)) return reply(410, { error: 'You deleted your results during the check. Press Check again.' });
    const labs = (await this.storage.get('labs')) || {}, certificates = (await this.storage.get('certificates')) || [], attempts = (await this.storage.get('attempts')) || [];
    const isNew = Boolean(step) && !Object.hasOwn(labs, step);
    if (isNew) labs[step] = this.now();
    const earned = [];
    for (const { kind, version, need, own } of rules) {
      if (certificates.some((c) => c.kind === kind) || !need.length || !need.every((key) => Object.hasOwn(labs, key))) continue;
      let started = this.now();
      while ([...attempts, ...certificates].some((a) => a.started === started)) started += 1;
      certificates.push({ kind, login, version, started, passed: true, checked: need.length, own, badge: { code: newCode(), public: false } });
      earned.push(kind);
    }
    if (isNew || earned.length) await this.storage.put({ labs, ...(earned.length && { certificates }) });
    return reply(200, { earned, certificates });
  }

  // ---- the course tests (ADR 32)
  // For each course: the open test, and when the next one may start. Never a right answer.
  async testStates() {
    const tests = (await this.storage.get('tests')) || {};
    return Object.fromEntries(Object.entries(tests).map(([kind, { open, last }]) => {
      const nextAt = (last || 0) + TEST.waitMs;
      return [kind, { open: open && this.now() < open.started + TEST.sendWithinMs ? shownTest(open) : null, nextAt: nextAt > this.now() ? nextAt : null }];
    }));
  }

  // Opens a test, or gives back the one that is open: opening again never brings other questions.
  async test({ kind, bank }) {
    const state = (await this.testStates())[kind], have = ((await this.storage.get('certificates')) || []).find((c) => c.kind === kind);
    if (have) return reply(200, { certificate: have });
    if (state?.open) return reply(200, state);
    if (state?.nextAt) return reply(409, state);
    const tests = (await this.storage.get('tests')) || {}, seen = tests[kind]?.seen || [];
    const questions = makeTest(bank, seen), ids = questions.map((q) => q.id);
    tests[kind] = { open: { started: this.now(), questions }, seen: ids.some((id) => seen.includes(id)) ? ids : [...seen, ...ids] };
    await this.storage.put({ tests });
    return reply(200, (await this.testStates())[kind]);
  }

  async send({ kind, login, version, started, answers }) {
    const tests = (await this.storage.get('tests')) || {}, open = tests[kind]?.open;
    const [attempts, certificates] = [(await this.storage.get('attempts')) || [], (await this.storage.get('certificates')) || []];
    const have = certificates.find((c) => c.kind === kind);
    if (have) return reply(200, { certificate: have }); // sent twice, because the first answer got lost
    const lost = tests[kind]?.result;
    if (lost && lost.started === started) return reply(200, { passed: false, right: lost.right, of: lost.of, lessons: lost.lessons, nextAt: tests[kind].last + TEST.waitMs });
    if (!open || open.started !== started || this.now() >= started + TEST.sendWithinMs) return reply(410, { error: 'This test is no longer open. Start a new one.' });
    const { passed, right, of, lessons, missed } = gradeTest(open.questions, answers);
    if (!passed) {
      tests[kind] = { seen: tests[kind].seen, last: this.now(), result: { started, right, of, lessons } }; // until the next test starts
      await this.storage.put({ tests });
      return reply(200, { passed, right, of, lessons, nextAt: this.now() + TEST.waitMs });
    }
    let at = this.now();
    while ([...attempts, ...certificates].some((a) => a.started === at)) at += 1;
    const certificate = { kind, login, version, started: at, passed: true, asked: TEST.asked, pass: TEST.pass, badge: { code: newCode(), public: false } };
    delete tests[kind];
    await this.storage.put({ tests, certificates: [...certificates, certificate] });
    return reply(200, { passed, certificate, result: { right, of, lessons, missed } }); // said once, to the person, and not kept (ADR 32)
  }

  // The name on a certificate: checked by src/certificate.js, and empty to show the GitHub login. Saving the same name again changes
  // nothing and is not counted, so a person can always repeat a save whose public part failed.
  // A passed exam has no kind: `started` says which one.
  async name({ kind, started, name }) {
    const key = kind === 'foundations' ? 'attempts' : 'certificates', list = (await this.storage.get(key)) || [];
    const mine = list.find((c) => (key === 'attempts' ? c.passed && c.started === started : c.kind === kind));
    if (!mine) return reply(404, { error: 'You do not have this certificate yet.' });
    if ((mine.name || '') === name) return reply(200, { certificate: mine });
    const names = ((await this.storage.get('names')) || []).filter((t) => t > this.now() - HOUR);
    if (names.length >= RULES.namesPerHour) return reply(429, { nextAt: names[0] + HOUR });
    if (name) mine.name = name; else delete mine.name;
    await this.storage.put({ [key]: list, names: [...names, this.now()] });
    return reply(200, { certificate: mine });
  }

  // Everything goes, except the date of the last exam and the checks of the last hour: without them, deleting would allow a new try
  // at once. They and the time of the delete go when their time is over.
  async forget() {
    const last = await this.storage.get('last');
    const checks = (await this.storage.get('checks')) || [], checked = checks.at(-1);
    const now = this.now(), until = Math.max((last || 0) + RULES.waitDays * DAY, (checked || 0) + HOUR, now + RULES.stepMinutes * 60_000);
    // By name, not deleteAll(): a write right after deleteAll() breaks the object in Cloudflare's runtime (SQLITE_IOERR).
    await this.storage.delete(['open', 'seen', 'attempts', 'certificates', 'names', 'labs', 'tests']);
    // Moved by a millisecond: they still count for the limit, and a check that is running now finds its own time gone.
    if (checks.length) await this.storage.put('checks', checks.map((t) => t - 1));
    await this.storage.put('deleted', now); // a lab step that is running now finds it, and is not stored
    await this.storage.setAlarm(until);
    return reply(200, await this.status());
  }

  // The person's side of a badge: `badge: {code, public, login, name}` inside a passed attempt or a certificate; `login` and `name` are
  // the ones on the public list. A pass from before badges gets its code here.
  async badge(action, { started, login, name, id, public: isPublic, ifPublic }) {
    let key = 'attempts', list = (await this.storage.get(key)) || [];
    if (!list.some((x) => x.started === started)) { key = 'certificates'; list = (await this.storage.get(key)) || []; }
    const a = list.find((x) => x.started === started);
    if (!a) return reply(404, { error: 'No such exam.' });
    if (action === 'lookup') return reply(200, { code: a.badge?.code || null, public: Boolean(a.badge?.public) });
    if (action === 'mark') {
      if (!a.badge || (ifPublic && !a.badge.public)) return reply(404, { error: 'No such badge.' });
      a.badge = isPublic ? { code: a.badge.code, public: true, login, ...(name && { name }) } : { code: a.badge.code, public: false };
      await this.storage.put(key, list);
      return reply(200, { code: a.badge.code, public: isPublic });
    }
    if (!a.passed) return reply(409, { error: 'Only a passed exam gives a certification.' });
    if (this.now() >= a.validUntil) return reply(409, { error: 'This certification has expired.', expired: true });
    if (!a.badge?.code) {
      a.badge = { code: newCode(), public: false };
      await this.storage.put(key, list);
    }
    return reply(200, { code: a.badge.code, row: badgeRow(id, login, a), mark: !(a.badge.public && upToDate(a, login)) });
  }

  // The object named "public": one key `b:<code>` for each badge its owner made public.
  async publicBadges(action, { code, codes, row }) {
    // Anyone may ask for the list, and it reads a row for each badge. So it is read once and kept until a badge changes: every Durable
    // Object of the account shares one daily limit of rows (flisk-sh/gel ADR 0019).
    if (action === 'list') {
      this.publicList ??= [...(await this.storage.list({ prefix: 'b:' }))].map(([key, v]) => ({ code: key.slice(2), ...onlyPublic(v) }));
      return reply(200, { badges: this.publicList });
    }
    if (action === 'remove') {
      await this.storage.delete((codes || []).filter((c) => BADGE_CODE.test(c)).map((c) => `b:${c}`));
      this.publicList = undefined;
      return reply(200, { ok: true });
    }
    if (!BADGE_CODE.test(code)) return reply(400, { error: 'bad code' });
    const had = await this.storage.get(`b:${code}`);
    if (action === 'get') {
      if (!had) return reply(404, { status: 'withdrawn' });
      return reply(200, { status: had.validUntil && this.now() >= Date.parse(had.validUntil) ? 'expired' : 'valid', badge: had.badge, passed: had.passed, ...(had.validUntil && { validUntil: had.validUntil }) });
    }
    if (had && had.id !== row.id) return reply(409, { error: 'That code is taken.' });
    await this.storage.put(`b:${code}`, onlyPublic(row));
    this.publicList = undefined;
    return reply(200, { ok: true });
  }

  // Set by "delete my results". Something new may be there by now: then only the old dates go.
  async alarm() {
    const { open, attempts, certificates, steps, tests } = await this.status();
    if (open || attempts.length || certificates.length || steps.length || Object.keys(tests).length) await this.storage.delete(['last', 'checks', 'deleted']);
    else await this.storage.deleteAll();
  }

  async count({ passed }) {
    const n = (await this.storage.get('count')) || { finished: 0, passed: 0 };
    if (passed === undefined) return n;
    const next = { finished: n.finished + 1, passed: n.passed + (passed ? 1 : 0) };
    await this.storage.put('count', next);
    return next;
  }
}

// ---- the Worker's side
export const callRecord = (env, person, action, body) => call(env, `github:${person.id}`, action, body);
const CLOSED = { error: 'The exam is closed at the moment. The practice exam still works.', closed: true };
const call = async (env, name, action, body) => {
  try {
    const res = await env.EXAM.get(env.EXAM.idFromName(name)).fetch(`https://exam/${action}`, body && { method: 'POST', body: JSON.stringify(body) });
    return { status: res.status, data: await res.json(), action };
  } catch (err) {
    // One action of a person makes several calls, so the error says which of them it was.
    throw Object.assign(new Error(`storage call ${action}: ${err?.message ?? err}`), { stack: err?.stack });
  }
};

const BADGE_FAILED = { error: 'That did not work just now. Try again in a minute. To be sure that a badge is not public, press Make private.' };
const DELETE_FAILED = { error: 'We could not take your badge page down, so nothing was deleted. Try again in a minute.', badgeFailed: true };
const ok = (r) => { if (r.status !== 200) throw new Error(`storage answered ${r.status} to ${r.action}`); return r.data; };

/** What Traces is told with a 503: which call failed and why. src/trace.js takes out what a person may have typed. */
export const lost = (call, err) => Object.assign(new Error(`${call} failed: ${err?.message ?? err}`), { stack: err?.stack });

/** Public reads, no sign-in. A storage that does not answer is a 503, never an empty list and never "withdrawn". */
export async function publicBadges(env) {
  if (!env.EXAM) return [503, { error: 'Badges are not available at the moment.' }];
  try {
    // A certificate has no `validUntil`, and a build of badges.flisk.si from before certificates stops at such a row. So certificates have
    // a list of their own, which that build does not read.
    const rows = ok(await call(env, 'public', 'list')).badges, certificates = rows.filter((r) => !r.validUntil);
    return [200, { badges: rows.filter((r) => r.validUntil), ...(certificates.length && { certificates }) }];
  } catch (err) { logError('[badges] list:', err); return [503, { error: 'Badges are not available at the moment.' }, lost('badges list', err)]; }
}
export async function badgeStatus(env, code) {
  if (!BADGE_CODE.test(code)) return [404, { status: 'withdrawn' }]; // no storage for a code that cannot exist
  if (!env.EXAM) return [503, { error: 'Badges are not available at the moment.' }];
  try {
    const r = await call(env, 'public', 'get', { code });
    if (r.status === 404) return [404, { status: 'withdrawn' }];
    return [200, ok(r)];
  } catch (err) { logError('[badges] status:', err); return [503, { error: 'Badges are not available at the moment.' }, lost('badge status', err)]; }
}

// The public list follows the GitHub name of the person's last visit, and the name they typed for a certificate. Only when one differs.
export async function followName(env, person, data) {
  const me = `github:${person.id}`;
  const stale = [...(data.attempts || []), ...(data.certificates || [])].filter((a) => a.badge?.public && !upToDate(a, person.login));
  for (const a of stale) {
    ok(await call(env, 'public', 'put', { code: a.badge.code, row: badgeRow(person.id, person.login, a) }));
    const marked = await call(env, me, 'mark', { started: a.started, public: true, login: person.login, name: a.name, ifPublic: true });
    // Made private, or deleted, while this ran: a new name must never make a badge public again.
    if (marked.status === 404) ok(await call(env, 'public', 'remove', { codes: [a.badge.code] }));
    else ok(marked);
  }
}

async function publish(env, me, person, started) {
  const prepared = await call(env, me, 'prepare', { started, login: person.login, id: person.id });
  if (prepared.status !== 200) return prepared.status < 500 ? [prepared.status, prepared.data] : (ok(prepared), null);
  const { code, row, mark } = prepared.data;
  ok(await call(env, 'public', 'put', { code, row }));
  if (mark) {
    const marked = await call(env, me, 'mark', { started, public: true, login: person.login, name: row.name });
    if (marked.status === 404) { // the results were deleted while this ran: take the page down again
      ok(await call(env, 'public', 'remove', { codes: [code] }));
      return [404, marked.data];
    }
    ok(marked);
  }
  return [200, { public: true, code }];
}

async function unpublish(env, me, started) {
  const found = await call(env, me, 'lookup', { started });
  if (found.status !== 200) return found.status < 500 ? [found.status, found.data] : (ok(found), null);
  const { code, public: was } = found.data;
  if (!code) return [200, { public: false, code: null }];
  ok(await call(env, 'public', 'remove', { codes: [code] }));
  if (was) ok(await call(env, me, 'mark', { started, public: false }));
  return [200, { public: false, code }];
}

/** GET /api/exam (person), GET /api/exam/count, POST /api/exam/{start,finish,delete,publish,unpublish}. Returns [status, body]. */
export async function exam(action, env, person, body) {
  if (action === 'publish' || action === 'unpublish') {
    if (!env.EXAM) return [503, CLOSED];
    if (!Number.isSafeInteger(body?.started)) return [400, { error: 'Say which exam.' }];
    try {
      const me = `github:${person.id}`;
      return await (action === 'publish' ? publish(env, me, person, body.started) : unpublish(env, me, body.started));
    } catch (err) {
      logError('[badge]', err);
      return [503, BADGE_FAILED, lost(`badge ${action}`, err)];
    }
  }
  if (action === 'delete') {
    if (!env.EXAM || !env.EXAM_QUESTIONS) return [503, CLOSED];
    const me = `github:${person.id}`;
    try {
      // The badge pages come down first. If that fails nothing is deleted, and the person is told.
      const mine = ok(await call(env, me, 'status'));
      const codes = [...mine.attempts, ...mine.certificates].map((a) => a.badge?.code).filter(Boolean);
      if (codes.length) ok(await call(env, 'public', 'remove', { codes }));
    } catch (err) {
      logError('[exam] delete, badges:', err);
      return [503, DELETE_FAILED, lost('exam delete, badges', err)];
    }
  }
  if (!env.EXAM || !env.EXAM_QUESTIONS) return [503, CLOSED];
  try {
    if (action === 'count') return [200, (await call(env, 'count', 'count')).data];
    const me = `github:${person.id}`;
    if (action === 'status' || action === 'delete') {
      const r = await call(env, me, action, action === 'delete' ? {} : undefined);
      if (action === 'status' && r.status === 200) await followName(env, person, r.data).catch((err) => logError('[badge] name:', err));
      return [r.status, r.data];
    }
    if (action === 'start') {
      const bank = await env.EXAM_QUESTIONS.get('questions', 'json');
      if (!bankReady(bank)) return [503, CLOSED];
      const r = await call(env, me, 'start', { login: person.login, bank });
      return [r.status, r.data];
    }
    const { status, data: { counted, ...data } } = await call(env, me, 'finish', { started: body?.started, answers: body?.answers });
    // The result is safe by now. A count that fails must not hide it.
    if (counted) await call(env, 'count', 'count', { passed: data.result.passed }).catch((err) => logError('[exam] count:', err));
    return [status, data];
  } catch (err) {
    logError('[exam]', err);
    return [503, CLOSED, lost(`exam ${action}`, err)];
  }
}
