// The old addresses go on working after the move to one address for one kind of page (flisk-sh/.github docs/adr/0019).
import { expect, test } from 'bun:test';
import { handle } from '../src/index.js';

const O = 'https://learn.flisk.si';
const env = { PUBLIC_ORIGIN: O, SESSION_SECRET: 'test-secret', LOGIN_PUBLIC_KEY: 'x' };

test('/auth/login still starts the sign-in and /auth/logout still signs out', async () => {
  for (const path of ['/auth/start', '/auth/login']) {
    expect((await handle(new Request(O + path), env)).headers.get('location')).toStartWith('https://login.flisk.si/start');
  }
  for (const path of ['/auth/signout', '/auth/logout']) {
    const res = await handle(new Request(O + path, { method: 'POST', headers: { origin: O } }), env);
    expect([res.status, res.headers.get('location')]).toEqual([303, '/']);
    expect(res.headers.get('set-cookie')).toContain('Max-Age=0');
  }
});
