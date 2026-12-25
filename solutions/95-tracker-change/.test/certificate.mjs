// The finished app passes every line of the certificate, with Learn's own check (docs/adr/0022). It runs on this machine in place of Ship.
import { readFileSync } from 'node:fs';
import { checkApp } from '../../../src/app-check.js';

const [app, code] = process.argv.slice(2);
const { passed, checks } = await checkApp({
  login: 'your-name', repo: 'job-tracker', code,
  fetchImpl: async () => new Response(readFileSync('package.json')),
  ship: { fetch: (request) => { const { pathname } = new URL(request.url); return fetch(new Request(`${app}${pathname}`, request)); } },
});
for (const { state, title, text } of checks) console.log(`${state} ${title}: ${text}`);
process.exit(passed ? 0 : 1);
