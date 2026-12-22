import { beforeAll, describe, expect, test } from 'bun:test';
import { fleetClient, fleetReady } from '../src/fleet.js';
import { verifyServiceJwt } from '../src/service-jwt.js';

const KID = '202612210923';
const FLEET = 'https://fleet.flisk.si';
let priv, pub;
beforeAll(async () => {
  const p = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
  const text = async (format, key) => Buffer.from(await crypto.subtle.exportKey(format, key)).toString('base64url');
  [priv, pub] = await Promise.all([text('pkcs8', p.privateKey), text('raw', p.publicKey)]);
});
const recorder = () => {
  const sent = [];
  return { sent, fetchImpl: async (url, init) => (sent.push({ url, ...init }), Response.json({})) };
};
// What fleet lets learn do (src/service-callers.js in flisk-sh/fleet).
const RULES = { actions: ['pod_create', 'pod_run', 'pod_write_file', 'pod_read_file', 'pod_stop', 'connections', 'connect_provider'], why: ['person'] };
const claims = ({ headers }, action) =>
  verifyServiceJwt(headers.authorization.replace('Bearer ', ''), { callers: { learn: { ...RULES, keys: { [KID]: pub } } }, aud: FLEET, action, now: Date.now() / 1000 });

describe('calls to fleet', () => {
  test('each one is signed for its own action and learner, and carries no shared secret', async () => {
    const { sent, fetchImpl } = recorder();
    const c = fleetClient({ [`FS1_KEY_${KID}`]: priv, FLEET_SERVICE_SECRET: 'shared', FLEET_URL: `${FLEET}/` }, 'ada', fetchImpl);
    const calls = [
      [() => c.start(), 'pod_create', 'POST', '/v1/pods'],
      [() => c.run('a/b', 'ls'), 'pod_run', 'POST', '/v1/pods/a%2Fb/run'],
      [() => c.write('p', 'f', 'x'), 'pod_write_file', 'PUT', '/v1/pods/p/files'],
      [() => c.read('p', 'a b'), 'pod_read_file', 'GET', '/v1/pods/p/files?path=a%20b'],
      [() => c.stop('p'), 'pod_stop', 'DELETE', '/v1/pods/p'],
      [() => c.connections(), 'connections', 'GET', '/v1/connections'],
      [() => c.connect('e2b', 'k'), 'connect_provider', 'PUT', '/v1/connections/e2b'],
    ];
    expect(new Set(calls.map((x) => x[1]))).toEqual(new Set(RULES.actions));
    for (const [go, action, method, path] of calls) {
      await go();
      const req = sent.at(-1);
      expect([req.method, req.url]).toEqual([method, FLEET + path]);
      expect(await claims(req, action)).toMatchObject({ iss: 'learn', login: 'ada', why: 'person' });
      expect(req.headers['x-on-behalf-of']).toBeUndefined();
      expect(JSON.stringify(req)).not.toContain('shared');
    }
    expect(new Set(sent.map((r) => r.headers.authorization)).size).toBe(sent.length);
  });

  test('without a key it uses the shared secret', async () => {
    const { sent, fetchImpl } = recorder();
    await fleetClient({ FLEET_SERVICE_SECRET: 'shared' }, 'ada', fetchImpl).stop('p');
    expect(sent[0].headers).toMatchObject({ authorization: 'Bearer shared', 'x-on-behalf-of': 'ada' });
  });

  test('Practice is on with a key or the shared secret, and off with neither', () => {
    expect([fleetReady({ [`FS1_KEY_${KID}`]: priv }), fleetReady({ FLEET_SERVICE_SECRET: 'shared' }), fleetReady({})]).toEqual([true, true, false]);
  });
});
