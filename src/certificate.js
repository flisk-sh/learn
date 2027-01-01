// The certificate for a finished project (docs/adr/0022), for the labs of a course (docs/adr/0031), and for its test (docs/adr/0032). Learn checks the person's live app itself, and keeps a pass in the same
// Durable Object as an exam pass, so making it public, making it private and deleting it are the routes of src/exam.js.
import { certificateName } from '../web/certificate-name.js';
import { takeToday } from './answer.js';
import { checkApp, repoName } from './app-check.js';
import { CERTIFICATES } from './certificate-kinds.js';
import { TEST, testReady } from './course-test.js';
import { callRecord, followName, lost, RULES } from './exam.js';
import { labProgress, labRule, rulesFor } from './lab-certificates.js';
import { logError } from './log.js';

export const CHECKS_PER_DAY = 300; // for everyone together. A check is one request here and up to 4 to Ship, from the limit all Flisk sites share
const OFF = { error: 'Certificates are not available at the moment. The course still works. Try again in a few minutes.' };
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/**
 * LEARN_CODE: the same for one person each time, and nobody can work out another person's. It is not a secret: the app shows it to
 * everybody. The label keeps it apart from the session cookie, which the same key signs: a cookie's text never has a ":".
 */
export async function learnCode(env, kind, id) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`learn-code:v1:${kind}:${id}`)));
  return Array.from(mac.subarray(0, 20), (n) => ALPHABET[n & 31]).join('');
}

/** GET /api/certificate, and POST /api/certificate/{check,name,test,send}. Returns [status, body]. `person` is who is signed in; no login is ever read from the request. */
export async function certificate(action, env, person, kind, body, { fetchImpl, cache }) {
  // The certification has the same name field (docs/adr/0030). Everything else about the exam is in src/exam.js.
  if (action === 'name' && kind === 'foundations' && env.EXAM) return saveName(env, person, kind, body?.name, body?.started).catch((err) => { logError('[certificate]', err); return [503, OFF, lost('certificate name', err)]; });
  if (!Object.hasOwn(CERTIFICATES, String(kind))) return [404, { error: 'There is no such certificate.' }];
  if (!env.EXAM || !env.SESSION_SECRET) return [503, OFF];
  const rule = labRule(kind), isTest = CERTIFICATES[kind].work === 'test';
  if (isTest !== ['test', 'send'].includes(action) && !['status', 'name'].includes(action)) return [404, { error: 'There is no such certificate.' }];
  try {
    if (action === 'status') {
      const { status, data } = await callRecord(env, person, 'status');
      if (status !== 200) return [503, OFF];
      await followName(env, person, data).catch((err) => logError('[certificate] name:', err));
      if (isTest) return [200, { login: person.login, test: { ...(data.tests[kind] || { open: null, nextAt: null }), asked: TEST.asked, pass: TEST.pass }, certificate: data.certificates.find((c) => c.kind === kind) || null }];
      if (rule) return [200, { login: person.login, labs: labProgress(rule, data.steps), certificate: data.certificates.find((c) => c.kind === kind) || null }];
      return [200, { login: person.login, code: await learnCode(env, kind, person.id), certificate: data.certificates.find((c) => c.kind === kind) || null }];
    }
    if (action === 'name') return await saveName(env, person, kind, body?.name);
    if (isTest) return await courseTest(action, env, person, kind, body);
    if (rule) {
      // Every step is there, but the certificate is not: a step was taken out of a lab since the last check. A look at the store is enough.
      const { status, data } = await callRecord(env, person, 'step', { login: person.login, rules: [rule] });
      if (status !== 200) return [503, OFF];
      const have = data.certificates.find((c) => c.kind === kind);
      return have ? [200, { certificate: have }] : [409, { error: 'Some lab steps have not passed yet.' }];
    }
    const repo = repoName(body?.repo);
    if (!repo) return [400, { error: 'Type only the name of your repository, without your GitHub name, such as job-tracker.' }];
    if (!env.SHIP) return [503, OFF];
    // This person's own limit first, so that one person cannot use up the day for all.
    const turn = await callRecord(env, person, 'check', { kind });
    if (turn.status === 429) return [429, { error: `You can check ${RULES.checksPerHour} times an hour.`, nextAt: turn.data.nextAt }];
    if (turn.status !== 200) return [503, OFF];
    if (turn.data.certificate) return [200, { passed: true, checks: [], certificate: turn.data.certificate }];
    if (!(await takeToday(cache, 'app-checks', CHECKS_PER_DAY))) return [429, { error: 'Learn has done all its checks for today. Your app and your code stay as they are. Try again after 00:00 UTC.' }];
    const result = await checkApp({ login: person.login, repo, code: await learnCode(env, kind, person.id), ship: env.SHIP, fetchImpl });
    if (!result.passed) return [200, { ...result, left: turn.data.left }];
    const earned = await callRecord(env, person, 'earn', { kind, login: person.login, repo, host: result.host, version: CERTIFICATES[kind].version, at: turn.data.at });
    if (earned.status === 410) return [409, earned.data];
    if (earned.status !== 200) return [503, { ...result, passed: false, error: 'Your app passed, but we could not save it. Press Check my app again.' }];
    return [200, { ...result, certificate: earned.data.certificate }];
  } catch (err) {
    logError('[certificate]', err);
    return [503, OFF, lost(`certificate ${action}`, err)];
  }
}

// Opens the test of a course, or grades it. The questions come from the store, and the right answers stay on the server.
async function courseTest(action, env, person, kind, body) {
  if (action === 'send') {
    const { status, data } = await callRecord(env, person, 'send', { kind, login: person.login, version: CERTIFICATES[kind].version, started: body?.started, answers: Array.isArray(body?.answers) ? body.answers.slice(0, TEST.asked) : [] });
    return status === 200 || status === 410 ? [status, data] : [503, OFF];
  }
  const bank = (await env.EXAM_QUESTIONS?.get('course-tests', 'json'))?.courses?.[kind];
  if (!testReady(bank)) return [503, { error: 'This test is not available at the moment. Try again later.' }];
  const { status, data } = await callRecord(env, person, 'test', { kind, bank });
  if (status === 409) return [409, { ...data, error: 'You can take the test again after an hour.' }];
  return status === 200 ? [200, data] : [503, OFF];
}

/**
 * A lab step passed on the learner's computer (docs/adr/0031). Returns { saved, earned }: `earned` are the courses whose certificate is now
 * complete, and `saved` is false when the store did not take the step, so that the page can ask for another press. null: no certificate has this lab.
 */
export async function labStepPassed(env, person, labId, stepId, ran) {
  const rules = rulesFor(labId);
  if (!rules.length || !env.EXAM) return null;
  try {
    const { status, data } = await callRecord(env, person, 'step', { step: `${labId}:${stepId}`, login: person.login, rules, ran });
    return status === 200 ? { saved: true, earned: data.earned } : { saved: false, earned: [] };
  } catch (err) {
    logError('[certificate] step:', err);
    return { saved: false, earned: [] };
  }
}

// The name on the certificate. When the certificate is public, the public list gets the new name at once, and the page on
// badges.flisk.si when it is built again.
async function saveName(env, person, kind, text, started) {
  const { name, error } = certificateName(text);
  if (error) return [400, { error }];
  const { status, data } = await callRecord(env, person, 'name', { kind, started, name });
  if (status === 429) return [429, { error: `You can change the name ${RULES.namesPerHour} times an hour.`, nextAt: data.nextAt }];
  if (status === 404) return [404, data];
  if (status !== 200) return [503, OFF];
  try {
    await followName(env, person, { certificates: [data.certificate] });
  } catch (err) {
    logError('[certificate] name:', err);
    return [503, { error: 'Your name is saved, but the public list did not get it. Press Save name again.' }, lost('certificate name, public list', err)];
  }
  return [200, { certificate: data.certificate }];
}
