// Fleet (fleet.flisk.si) on behalf of a signed-in learner. Every call is signed for that learner and one action (a JWT,
// flisk-sh/connectors ADR 0129), so a computer always belongs to the learner, never to the site.
import { newestKey, signServiceJwt } from './service-jwt.js';

const ROUTES = {
  pod_create: ['POST', '/v1/pods'],
  pod_run: ['POST', '/v1/pods/{id}/run'],
  pod_write_file: ['PUT', '/v1/pods/{id}/files'],
  pod_read_file: ['GET', '/v1/pods/{id}/files'],
  pod_stop: ['DELETE', '/v1/pods/{id}'],
  connections: ['GET', '/v1/connections'],
  connect_provider: ['PUT', '/v1/connections/{id}'],
};

// Can this site call Fleet at all?
export const fleetReady = (env) => Boolean(newestKey(env));

async function proof(env, base, login, action) {
  const key = newestKey(env);
  const token = await signServiceJwt({ iss: 'learn', kid: key.kid, aud: new URL(base).origin, login, action, why: 'person' }, key.privateKey, Date.now() / 1000);
  return { authorization: `Bearer ${token}` };
}

export function fleetClient(env, login, fetchImpl = fetch) {
  const base = (env.FLEET_URL || 'https://fleet.flisk.si').replace(/\/$/, '');
  const call = async (action, id, body, query = '') => {
    const [method, path] = ROUTES[action];
    const res = await fetchImpl(`${base}${path.replace('{id}', () => encodeURIComponent(id))}${query}`, {
      method,
      headers: { ...(await proof(env, base, login, action)), 'content-type': 'application/json', 'user-agent': 'flisk-learn' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data, error: res.status >= 400 ? data.error || `fleet answered ${res.status}` : null };
  };
  return {
    connections: () => call('connections'),
    connect: (provider, key) => call('connect_provider', provider, { key }),
    start: () => call('pod_create', '', { cpu: 2, ram: 4 }),
    // Some providers wait for less time than a lab may take. Fleet then refuses the call before anything runs and names their limit.
    run: async (id, command, seconds = 60) => {
      const r = await call('pod_run', id, { command, timeout: seconds });
      const most = r.status === 400 && Number(/waits at most (\d+) s\b/.exec(r.error)?.[1]);
      return most && most < seconds ? { ...(await call('pod_run', id, { command, timeout: most })), seconds: most } : { ...r, seconds };
    },
    write: (id, path, content) => call('pod_write_file', id, { path, content }),
    read: (id, path) => call('pod_read_file', id, undefined, `?path=${encodeURIComponent(path)}`),
    stop: (id) => call('pod_stop', id),
  };
}
