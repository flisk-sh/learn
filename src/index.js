// learn.flisk.si. The pages are static files (dist/, built by scripts/build.mjs) and do not come through here.
// This Worker runs for what needs a server: signing in, the learner's computer, questions to the docs, and the exam.
import { answerMessages, askModel, failureOf, finishAnswer, MAX_QUESTION, passagesFor, takeToday } from './answer.js';
import { certificate, labStepPassed } from './certificate.js';
import { badgeStatus, exam, publicBadges } from './exam.js';
import { fleetClient, fleetReady } from './fleet.js';
import { MODEL_SECONDS, courseId, endedIn, hintFor, inLabDir, inLessonDir, isSelfStep, labById, labDir, labsFor, lessonFolder, safeFile, safeFolder, secondsFor, stepOf } from './labs.js';
import { PROVIDERS } from './site.js';
import { fliskSession } from './flisk-session.js';
import { logError } from './log.js';
import { WANTS_UK } from './lang-choice.js';
import { nameCookie } from './name-cookie.js';
import { withSecurityHeaders } from './security-headers.js';
import { failed, sendTrace, traced } from './trace.js';

export { ExamRecord } from './exam.js';

const auth = fliskSession({ slug: 'learn', days: 7 });

const ANSWERS_PER_DAY = 60; // written answers a day for everyone together; LEARN_AI_PER_DAY overrides it
const ANSWERS_PER_VISITOR = 12;
const BADGES_ORIGIN = 'https://badges.flisk.si';
const MAX_BODY = 300_000;
const MAX_OUTPUT = 12_000;

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const html = (body, status = 200) => new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' } });
// A page of its own for a sign-in that failed. The Worker does not know the reader's language, so both are in it, and the browser shows the
// one that was chosen on a flisk.si site, or the browser's (docs/adr/0023). English without JavaScript.
const message = (en, uk, status) => html(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${en[0]} | Flisk Learn</title><link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=1"><link rel="stylesheet" href="/app.css"><script src="https://flisk.si/assets/bar.js" defer></script><script src="https://flisk.si/assets/footer.js" defer></script></head>
<body><main class="w slim"><h1>${en[0]}</h1><p>${en[1]}</p><a class="b p" href="/">See all courses</a></main>
<template><h1>${uk[0]}</h1><p>${uk[1]}</p><a class="b p" href="/uk">Усі курси</a></template>
<script>if(${WANTS_UK}){document.documentElement.lang='uk';document.title='${uk[0]} | Flisk Learn';document.querySelector('main').replaceChildren(document.querySelector('template').content)}</script></body></html>`, status);
// Signing in sets the session, and the GitHub name in a cookie the static pages can read to say who is signed in.
const signedIn = async (site, login, id) => {
  const res = await auth.finish(site, { login, id }, '/labs');
  res.headers.append('set-cookie', nameCookie(login));
  return res;
};
const readJson = async (request) => {
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null; } catch { return null; }
};
const tail = (s) => (s.length > MAX_OUTPUT ? `…\n${s.slice(-MAX_OUTPUT)}` : s);
const outputOf = (data) => tail([data.stdout, data.stderr].filter(Boolean).join('\n').trim());
const podId = (v) => (/^[A-Za-z0-9_.:-]{1,128}$/.test(String(v || '')) ? String(v) : null);
// The model writes answers only when this deployment can reach it.
const modelOn = (env) => Boolean(env.INFERENCE_KEY && (env.INFERENCE || env.INFERENCE_URL));

async function ask(request, env, { fetchImpl, cache }) {
  const body = await readJson(request);
  const question = String(body?.question || '').trim().slice(0, MAX_QUESTION);
  if (question.length < 3) return json(400, { error: 'Ask a question first.' });
  const passages = passagesFor(question);
  const labs = labsFor(question);
  const sources = passages.map(({ n, title, heading, url }) => ({ n, title, heading, url }));
  if (!passages.length) return json(200, { answer: null, notCovered: true, sources, passages: [], labs });
  // Without a written answer the learner still gets the three best passages to read.
  const read = { answer: null, sources, passages: passages.slice(0, 3).map(({ n, text }) => ({ n, text })), labs };
  if (!modelOn(env)) return json(200, { ...read, why: 'off' });
  const visitor = request.headers.get('cf-connecting-ip') || 'local';
  const perDay = Number(env.LEARN_AI_PER_DAY) || ANSWERS_PER_DAY;
  if (!(await takeToday(cache, `visitor/${visitor}`, ANSWERS_PER_VISITOR)) || !(await takeToday(cache, 'everyone', perDay))) return json(200, { ...read, why: 'budget' });
  let reply;
  try {
    reply = await askModel(env, answerMessages(question, passages), fetchImpl);
  } catch (err) {
    logError('[ask] model call failed:', err);
    return json(200, { ...read, why: failureOf(err) });
  }
  const done = finishAnswer(reply, passages);
  if (!done.text) return json(200, { ...read, why: 'none' });
  const cited = new Set((done.text.match(/\[(\d+)\]/g) || []).map((c) => Number(c.slice(1, -1))));
  return json(200, { answer: done.text, sources: sources.filter((s) => cited.has(s.n)).length ? sources.filter((s) => cited.has(s.n)) : sources, passages: [], labs });
}

// One row for Flisk Traces about a product that a lab step uses. Every word in it comes from the lab, none from the learner.
const stepRow = (lab, step, what) => ({ route: `/labs/${lab.id}`, kind: 'unexpected', why: `${step.product}: step ${step.id} ${what}` });

// A step that runs the Flisk CLI or asks a Flisk address uses a Flisk product too, though its lab names none. What fails there counts.
const USES_FLISK = /(?:^|[\s;&|(])flisk(?=[\s;&|)<>]|$)|\.flisk\.(?:si|sh)\b/;
const productOfStep = (step) => step.product || (USES_FLISK.test(step.cmd) ? 'Flisk CLI' : undefined);

// "It did not work" and "Skip this step" (docs/adr/0018). No sign-in, because most products are tried without one.
// "run" is the monthly run of all labs (scripts/test-labs.mjs), which goes in by the same door: it needs no right that a visitor has not.
const REPORTS = { failed: 'failed, a learner says', 'could-not-try': 'could not be tried', run: 'failed in the monthly run' };
const REPORTS_PER_VISITOR = 60, REPORTS_PER_DAY = 1000;
async function report(request, env, { cache, ctx }) {
  const body = await readJson(request);
  const lab = labById(body?.lab), step = stepOf(lab, body?.step);
  if (!step?.product || !Object.hasOwn(REPORTS, String(body.answer))) return json(400, { error: 'No such step.' });
  const visitor = request.headers.get('cf-connecting-ip') || 'local';
  if (!(await takeToday(cache, `report/${visitor}`, REPORTS_PER_VISITOR)) || !(await takeToday(cache, 'reports', REPORTS_PER_DAY))) return json(200, { ok: true, kept: false });
  const row = stepRow(lab, step, REPORTS[body.answer]);
  // The monthly run waits for the answer of Traces: a lost report must not look like a delivered one. A learner does not wait.
  if (body.answer === 'run') {
    const sha = String(env.CF_VERSION_METADATA?.tag ?? '');
    try {
      const answer = await env.TRACES?.report({ ...row, ...(/^[0-9a-f]{7,40}$/i.test(sha) && { sha }) });
      return json(200, { ok: true, kept: answer?.ok === true });
    } catch (err) {
      logError('[report]', err);
      return json(200, { ok: true, kept: false });
    }
  }
  sendTrace(env, ctx, row);
  return json(200, { ok: true, kept: true });
}

// Everything Practice does on a computer. The learner is signed in; Fleet checks that the computer is theirs.
async function practice(path, request, env, person, fetchImpl, ctx) {
  // A computer that does not answer is told to Flisk Traces with what was asked and the status, never with what Fleet or the learner wrote.
  const lost = (status, body) => {
    // A 4xx is Fleet saying no, which is another fault than no answer.
    failed(request, new Error(`Fleet ${status >= 400 && status < 500 ? 'refused' : 'did not answer'} ${path} (${status})`));
    return json(502, body);
  };
  const { login } = person;
  if (!fleetReady(env)) return json(503, { error: 'Computers are not set up on this site yet.' });
  const fleet = fleetClient(env, login, fetchImpl);
  const body = await readJson(request);
  if (!body) return json(400, { error: 'bad request' });

  if (path === '/api/connect') {
    const provider = PROVIDERS.find((p) => p.id === body.provider);
    const key = String(body.key || '').trim();
    if (!provider || key.length < 8) return json(400, { error: 'Pick a provider and paste its key.' });
    const r = await fleet.connect(provider.id, key);
    return r.error ? json(400, { error: r.error }) : json(200, { ok: true });
  }

  if (path === '/api/computer') {
    const result = await fleet.connections().catch(() => null);
    const connections = result?.data?.connections;
    if (result?.status !== 200 || !connections || typeof connections !== 'object' || Array.isArray(connections)) {
      return lost(result?.status ?? 'no answer', { error: 'Could not check computer providers. Try again.' });
    }
    if (!Object.keys(connections).length) return json(409, { error: 'Connect a computer provider first.', needProvider: true });
    const r = await fleet.start();
    if (r.error || !r.data.id) {
      const body = { error: r.error || 'Fleet did not start a computer.', needProvider: r.status === 409 || undefined };
      return r.status === 409 ? json(409, body) : lost(r.status, body);
    }
    return json(200, { id: r.data.id, provider: r.data.provider || '' });
  }

  const id = podId(body.computer);
  if (!id) return json(400, { error: 'Open a computer first.' });
  // Fleet answers 410 when the provider no longer has the computer and 404 when it never knew it. Either way it is gone,
  // and the page offers a new one.
  const isGone = (r) => r.status === 404 || r.status === 410;
  const refused = (r) => (isGone(r) ? json(410, { error: 'That computer is gone. Open a new one.', gone: true }) : lost(r.status, { error: r.error }));

  if (path === '/api/stop') {
    const r = await fleet.stop(id);
    return r.error && !isGone(r) ? refused(r) : json(200, { ok: true });
  }

  // A lesson has a computer too (docs/adr/0020). It has no steps, so there is nothing to check: only commands and files.
  const course = body.lab === undefined && path !== '/api/check' ? courseId(body.course) : null;
  const lab = course ? null : labById(body.lab);
  if (!lab && !course) return json(404, { error: 'No such lab.' });

  // The check is the lab's own command, read here from the lab, never from the page: a step passes on the
  // computer's exit code, not on the learner's word.
  if (path === '/api/check') {
    const step = stepOf(lab, body.step);
    if (!step?.cmd) return json(404, { error: 'No such step.' });
    // A step on the learner's own computer is never run here, so it can never come back as passed.
    if (isSelfStep(step)) return json(409, { error: 'This step is done on your own computer. Run it there, then press "I did this".', own: true });
    const start = Date.now();
    const r = await fleet.run(id, inLabDir(lab, step.cmd), secondsFor(lab));
    if (r.error) return refused(r);
    const exitCode = Number(r.data.exitCode), output = outputOf(r.data);
    // Exit 3 means that the learner's own file is not ready yet. Any other failure of a step that uses a Flisk product is most likely
    // the product's, and is reported (docs/adr/0018). The output is never sent.
    const product = productOfStep(step);
    if (product && exitCode !== 0 && exitCode !== 3) sendTrace(env, ctx, stepRow(lab, { ...step, product }, `failed, exit ${exitCode}`));
    const kept = exitCode === 0 ? await labStepPassed(env, person, lab.id, step.id, Date.now() - start) : null;
    return json(200, { ok: exitCode === 0, ...kept, exitCode, command: step.show || step.cmd, output, expect: step.expect, ...(exitCode !== 0 && { hints: hintFor(lab, step, { exitCode, output, seconds: r.seconds }) }) });
  }

  if (path === '/api/run') {
    const command = String(body.command || '').trim();
    if (!command || command.length > 2000) return json(400, { error: 'Type a command.' });
    const r = await fleet.run(id, course ? inLessonDir(course, command) : inLabDir(lab, command), secondsFor(lab));
    if (r.error) return refused(r);
    const { stdout, folder } = course ? endedIn(r.data.stdout) : r.data;
    return json(200, { exitCode: Number(r.data.exitCode), output: outputOf({ ...r.data, stdout }), ...(course && folder && { folder }) });
  }

  if (path === '/api/file') {
    const file = safeFile(body.path);
    if (!file) return json(400, { error: 'That file name is not allowed.' });
    // In a lesson, a file opens in the folder that the learner went to with cd: the last line, after any greeting of the computer.
    // The page sends that folder back with a save, so a cd in between never writes over another file.
    let folder = course ? safeFolder(body.folder) : labDir(lab);
    if (!folder) {
      const at = await fleet.run(id, lessonFolder(course));
      if (at.error) return refused(at);
      folder = String(at.data.stdout || '').trim().split('\n').at(-1) || `lessons/${course}`;
    }
    const full = `${folder}/${file}`, where = course ? { folder } : {};
    if (typeof body.content === 'string') {
      // Fleet makes the folder of a file that it writes; a lab's own folder is made here first.
      if (lab) await fleet.run(id, `mkdir -p ${full.slice(0, full.lastIndexOf('/'))}`);
      const r = await fleet.write(id, full, body.content);
      return r.error ? refused(r) : json(200, { ok: true });
    }
    const r = await fleet.read(id, full);
    // A file the learner has not written yet opens empty. Fleet says "no such file in the pod: <path>" for it.
    if (r.status === 404 && /^no such file/i.test(r.error || '')) return json(200, { content: '', fresh: true, ...where });
    return r.error ? refused(r) : json(200, { content: String(r.data.content ?? ''), ...where });
  }
  return json(404, { error: 'not found' });
}

const EXAM_SIGN_IN = { error: 'Sign in with GitHub to take the exam.', signIn: true };
const CERTIFICATE_SIGN_IN = { error: 'Sign in with GitHub to get your code and check your app.', signIn: true };
// A page that was opened as one account does nothing after a switch to another one (flisk-sh/connectors ADR 0133). The page sends
// the name it was opened with. A page without the name is from before this check.
const OLD_TAB = 'You switched to another account in another tab. Nothing was changed. Reload this page.';
const isOldTab = async (as, request, env) => { const person = as && await signedInPerson(request, env); return Boolean(person && person.login !== as); };
const signedInPerson = (request, env) => (env.DEV_LOGIN ? { login: env.DEV_LOGIN, id: 1 } : auth.read(request, env));

export async function handle(request, env, { fetchImpl = fetch, cache = globalThis.caches?.default, ctx } = {}) {
  const url = new URL(request.url);
  const path = url.pathname;
  const origin = env.PUBLIC_ORIGIN || url.origin;
  const site = { ...env, PUBLIC_ORIGIN: origin };
  // An answer of the exam or a certificate. A 503 there brings its cause, for Flisk Traces only.
  const answer = ([status, body, cause]) => { if (cause) failed(request, cause); return json(status, body); };

  if (path.startsWith('/api/') && await isOldTab(request.headers.get('x-flisk-account'), request, site)) return json(409, { error: OLD_TAB });

  if (request.method === 'GET' || request.method === 'HEAD') {
    if (path === '/healthz') return new Response('ok');
    if (path === '/auth/start' || path === '/auth/login') { // /auth/login is the old address
      // One Flisk sign-in for every site (login.flisk.si): no GitHub app or secret of our own, only its public key.
      if (!auth.ready(env)) return message(['Sign-in is not set up', 'You can still read the courses and take the practice exam.'], ['Вхід ще не налаштовано', 'Читати курси й складати пробний іспит можна й без нього.'], 503);
      return auth.start(request, site, { next: '/labs' });
    }
    if (path === '/auth/done') {
      const { user } = await auth.done(request, site);
      if (!user) {
        const failed = message(['Sign-in did not finish', 'Nothing was changed. <a href="/auth/start">Try again</a>.'], ['Вхід не завершено', 'Нічого не змінилося. <a href="/auth/start">Спробуй ще раз</a>.'], 400);
        failed.headers.append('set-cookie', auth.clearState(site));
        return failed;
      }
      return signedIn(site, user.login, user.id);
    }

    // What a person made public. No sign-in; the status call is read by the page on badges.flisk.si, in the visitor's browser.
    if (path === '/api/badges/public.json') return answer(await publicBadges(env));
    const code = /^\/api\/badge\/([^/]+)$/.exec(path)?.[1];
    if (code) {
      const res = answer(await badgeStatus(env, code));
      res.headers.set('access-control-allow-origin', BADGES_ORIGIN);
      res.headers.set('vary', 'origin');
      return res;
    }
    if (path === '/api/exam/count') return answer(await exam('count', env));
    if (path === '/api/exam') {
      const person = await signedInPerson(request, site);
      return person ? answer(await exam('status', env, person)) : json(401, EXAM_SIGN_IN);
    }

    if (path === '/api/certificate') {
      const person = await signedInPerson(request, site);
      return person ? answer(await certificate('status', env, person, url.searchParams.get('course'), null, { fetchImpl, cache })) : json(401, CERTIFICATE_SIGN_IN);
    }

    return message(['Page not found', 'The address may be old, or mistyped.'], ['Сторінку не знайдено', 'Адреса могла застаріти, або в ній помилка.'], 404);
  }

  if (request.method !== 'POST') return json(405, { error: 'GET or POST' });
  if (!auth.fromOurPages(request, site)) return json(403, { error: 'This request did not come from the site.' });
  if (path === '/auth/signout' || path === '/auth/logout') { // /auth/logout is the old address
    const as = new URLSearchParams((await request.text()).slice(0, 200)).get('as');
    if (await isOldTab(as, request, site)) return message(['You are still signed in', 'You switched to another account in another tab. Nothing was changed. <a href="/">Open Flisk Learn</a>.'], ['Ти досі в системі', 'У іншій вкладці вибрано інший акаунт. Нічого не змінилося. <a href="/">Відкрити Flisk Learn</a>.'], 409);
    const headers = new Headers({ location: '/' });
    headers.append('set-cookie', auth.signOut(site));
    headers.append('set-cookie', nameCookie(''));
    return new Response(null, { status: 303, headers });
  }
  if (path === '/api/ask') return ask(request, env, { fetchImpl, cache });
  if (path === '/api/report') return report(request, env, { cache, ctx });
  const step = /^\/api\/exam\/(start|finish|delete|publish|unpublish)$/.exec(path)?.[1];
  if (step) {
    const person = await signedInPerson(request, site);
    return person ? answer(await exam(step, env, person, await readJson(request))) : json(401, EXAM_SIGN_IN);
  }
  const wish = /^\/api\/certificate\/(check|name|test|send)$/.exec(path)?.[1];
  if (wish) {
    const person = await signedInPerson(request, site);
    if (!person) return json(401, CERTIFICATE_SIGN_IN);
    const body = await readJson(request);
    return answer(await certificate(wish, env, person, body?.course, body, { fetchImpl, cache }));
  }
  if (['/api/connect', '/api/computer', '/api/check', '/api/run', '/api/file', '/api/stop'].includes(path)) {
    const session = await signedInPerson(request, site);
    if (!session) return json(401, { error: 'Start free with GitHub to open a computer.', signIn: true });
    return practice(path, request, env, session, fetchImpl, ctx);
  }
  return json(404, { error: 'not found' });
}

// The paths a problem is reported under in full. Any other is cut to its first part.
const ROUTES = ['/api/ask', '/api/badges/public.json', '/api/connect', '/api/computer', '/api/check', '/api/run', '/api/file', '/api/stop', '/api/report', '/api/exam', '/api/exam/count', '/api/exam/start', '/api/exam/finish', '/api/exam/delete', '/api/exam/publish', '/api/exam/unpublish', '/api/certificate', '/api/certificate/check', '/api/certificate/test', '/api/certificate/send', '/api/certificate/name', '/auth/start', '/auth/login', '/auth/signout', '/auth/logout'];
export default {
  // A command of a lab with a model may run for four minutes, so only a longer answer is slow.
  fetch: traced(async (request, env, ctx) => withSecurityHeaders(await handle(request, env, { ctx }).catch((err) => {
    logError('[learn]', err);
    failed(request, err);
    return json(500, { error: 'Something broke on our side.' });
  })), { routes: ROUTES, slowMs: (MODEL_SECONDS + 5) * 1000, browser: true }),
};
