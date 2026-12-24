// Learn's calls to Platform for a practice session, with no person (flisk-sh/connectors ADR 0151, lane B4).
//
// A person who wants to practise starts it on Platform themselves: the lab page only links to https://platform.flisk.si/practice.
// This file is the other path, for the course run by a program (ADR 0006): Learn asks Platform for a 24-hour session that exists in no
// provider and no login, and acts inside it with practice tokens. Nothing here is reachable from a route of this Worker: no
// visitor, signed in or not, can start it. What triggers it is not decided yet (docs/adr/0019).
import { takeToday } from './answer.js';
import { newestKey, signServiceJwt } from './service-jwt.js';

// The login Platform expects for starting a session. It is Learn's own, not a person's.
export const LEARN_LOGIN = 'flisk-learn';
// Sessions Learn starts a day. Platform keeps its own count of 100, so this is the second guard. The cache is per data centre, so the
// number is close and not exact.
export const STARTS_PER_DAY = 20;

const PLATFORM = (env) => (env.PLATFORM_URL || 'https://platform.flisk.si').replace(/\/$/, '');
export const practiceReady = (env) => Boolean(newestKey(env));

async function sign(env, base, { login = LEARN_LOGIN, action, mode }) {
  const key = newestKey(env);
  const token = await signServiceJwt({ iss: 'learn', kid: key.kid, aud: new URL(base).origin, login, action, why: 'person', ...(mode && { mode }) }, key.privateKey, Date.now() / 1000);
  return { authorization: `Bearer ${token}` };
}

async function send(env, fetchImpl, method, path, who, body) {
  const base = PLATFORM(env);
  const res = await fetchImpl(`${base}${path}`, {
    method,
    headers: { ...(await sign(env, base, who)), 'content-type': 'application/json', 'user-agent': 'flisk-learn' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, error: res.status >= 400 ? data.error || `platform answered ${res.status}` : null };
}

/**
 * Asks Platform for a practice session: { id, expires } or { error, status }. `cache` is required: without one the daily limit
 * cannot be kept, so nothing is started.
 */
export async function startPractice(env, { cache, fetchImpl = fetch, now = Date.now() } = {}) {
  if (!practiceReady(env)) return { error: 'Practice is not set up on this copy of Learn yet.', status: 503 };
  if (!cache) return { error: 'No place to count the day.', status: 503 };
  const limit = Number(env.LEARN_PRACTICE_PER_DAY) || STARTS_PER_DAY;
  if (!(await takeToday(cache, 'practice-start', limit, now))) return { error: 'Learn has started enough practice sessions today.', status: 429 };
  const r = await send(env, fetchImpl, 'POST', '/service/practice', { action: 'practice_start' }).catch(() => null);
  if (!r) return { error: 'Platform did not answer.', status: 502 };
  return r.error || !r.data.id ? { error: r.error || 'Platform sent no session.', status: r.status >= 400 ? r.status : 502 } : { id: r.data.id, expires: r.data.expires };
}

/** What Learn may do inside one session: its practice tokens name the session id, and only the actions Platform lists for practice. */
export function practiceClient(env, id, fetchImpl = fetch) {
  const who = (action) => ({ login: id, action, mode: 'practice' });
  return {
    list: () => send(env, fetchImpl, 'GET', '/service/projects', who('project_list')),
    add: (site, repo) => send(env, fetchImpl, 'POST', '/service/projects', who('project_add'), { ...(site && { site }), ...(repo && { repo }) }),
    end: () => send(env, fetchImpl, 'DELETE', '/service/practice', who('practice_end')),
  };
}
