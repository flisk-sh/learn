// Local run: `bun scripts/dev.mjs` serves the site on http://localhost:8894 with a pretend Fleet and a pretend model,
// so the whole page can be clicked through without a deploy, a key or a real computer.
//   LEARN_DEV_MODEL=off     no written answers (shows the passages)
//   LEARN_DEV_SIGNED_OUT=1  as a visitor who has not signed in
// "Check my app" looks at a pretend app: it passes, unless the repository name has "asleep" (it is waking up) or "broken" in it.
//   LEARN_DEV_SHELL=1       commands run for real, in an empty home folder in /tmp for each computer. The browser tests use it
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { handle } from '../src/index.js';
import { learnCode } from '../src/certificate.js';
import { nameCookie } from '../src/name-cookie.js';
import { build } from './build.mjs';
import { memoryExam } from './memory-exam.mjs';
import { PACKAGE, pageWith, pretendApp, wakingPage } from './pretend-app.mjs';

const PORT = Number(process.env.PORT) || 8894;
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

// Pretend Fleet: one learner, computers and their files kept in memory. A command "passes" unless it contains "fail".
const fleet = { connections: {}, pods: new Map(), next: 1 };
async function fakeFleet(url, init) {
  const u = new URL(url);
  const body = init.body ? JSON.parse(init.body) : {};
  const [, , kind, id, action] = u.pathname.split('/');
  if (kind === 'connections' && init.method === 'GET') return reply(200, { connections: fleet.connections });
  if (kind === 'connections' && init.method === 'PUT') { fleet.connections[id] = { connected: true }; return reply(200, { ok: true }); }
  if (kind !== 'pods') return reply(404, { error: 'not found' });
  if (!id) {
    const provider = Object.keys(fleet.connections)[0];
    if (!provider) return reply(409, { error: 'connect a provider first' });
    const pod = { id: `dev-${fleet.next++}`, provider, files: new Map() };
    fleet.pods.set(pod.id, pod);
    return reply(200, { id: pod.id, provider });
  }
  const pod = fleet.pods.get(id);
  if (!pod) return init.method === 'DELETE' ? reply(200, { stopped: true, alreadyGone: true }) : reply(410, { error: 'this pod is gone: dev no longer has it (stopped, expired or deleted). Create a new pod' });
  if (init.method === 'DELETE') { fleet.pods.delete(id); return reply(200, { ok: true }); }
  if (process.env.LEARN_DEV_SHELL) return realPod(pod, action, init, body, u);
  if (action === 'run') {
    const typed = (/set \+a && \( ([\s\S]*)\n\)$/.exec(body.command) ?? /' EXIT\n([\s\S]*)\n$/.exec(body.command))?.[1] ?? body.command;
    if (typed.startsWith('cat "$HOME/.learn-')) return reply(200, { exitCode: 0, stdout: '/home/dev/lessons\n', stderr: '' }); // where a lesson's files go
    const bad = /\bfail\b/.test(typed);
    return reply(200, { exitCode: bad ? 1 : 0, stdout: bad ? '' : `(pretend computer) ran: ${typed}`, stderr: bad ? 'pretend computer: that command failed' : '' });
  }
  if (action === 'files' && init.method === 'PUT') { pod.files.set(body.path, body.content); return reply(200, { ok: true }); }
  if (action === 'files') {
    const path = u.searchParams.get('path');
    return pod.files.has(path) ? reply(200, { content: pod.files.get(path) }) : reply(404, { error: `no such file in the pod: ${path}` });
  }
  return reply(404, { error: 'not found' });
}

// The same answers as Fleet, from a real shell: `sh -c` in the home folder, and files by path (flisk-sh/fleet src/route.js).
async function realPod(pod, action, init, body, u) {
  pod.home ??= mkdtempSync(join(tmpdir(), 'learn-pod-'));
  if (action === 'run') {
    const p = Bun.spawn(['timeout', '-k', '5', String(body.timeout || 60), 'sh', '-c', body.command], { cwd: pod.home, env: { PATH: process.env.PATH, HOME: pod.home }, stdout: 'pipe', stderr: 'pipe' });
    const [stdout, stderr, exitCode] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
    return reply(200, { exitCode, stdout, stderr });
  }
  const path = body.path ?? u.searchParams.get('path'), full = resolve(pod.home, path);
  if (init.method === 'PUT') { mkdirSync(dirname(full), { recursive: true }); writeFileSync(full, body.content); return reply(200, { path }); }
  try { return reply(200, { path, content: readFileSync(full, 'utf8') }); } catch { return reply(404, { error: `no such file in the pod: ${path}` }); }
}

// Pretend model: a short answer that quotes the first passage and cites it.
function fakeModel(init) {
  const prompt = JSON.parse(init.body).messages.at(-1).content;
  const first = /^\[1\] (.*)\n([\s\S]*?)(?:\n\n\[2\] |\n\nQuestion: )/.exec(prompt);
  if (!first) return reply(200, { choices: [{ message: { content: 'NOT COVERED' } }] });
  const lines = first[2].split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('```')).slice(0, 3);
  return reply(200, { choices: [{ message: { content: `From "${first[1]}" (pretend model, local run):\n\n${lines.map((l, i) => `${i + 1}. ${l} [1]`).join('\n')}` } }] });
}

const fetchImpl = async (url, init = {}) => {
  const host = new URL(url).host;
  if (host === 'fleet.local') return fakeFleet(String(url), init);
  if (host === 'raw.githubusercontent.com') return reply(200, PACKAGE);
  if (host === 'inference.local') return fakeModel(init);
  return reply(502, { error: `the local run does not call ${host}` });
};

const counts = new Map();
const cache = { match: async (req) => (counts.has(req.url) ? new Response(counts.get(req.url)) : undefined), put: async (req, res) => { counts.set(req.url, await res.text()); } };

const { EXAM, EXAM_QUESTIONS } = memoryExam(); // made-up questions: the right options say so
const env = {
  EXAM, EXAM_QUESTIONS,
  PUBLIC_ORIGIN: `http://localhost:${PORT}`,
  FLEET_URL: 'http://fleet.local',
  [`FS1_KEY_${'0'.repeat(12)}`]: Buffer.from(await crypto.subtle.exportKey('pkcs8', (await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify'])).privateKey)).toString('base64url'), // throwaway key; the pretend Fleet does not check it
  SESSION_SECRET: 'local-run-only',
  LOGIN_PUBLIC_KEY: 'local-run-only',
  ...(process.env.LEARN_DEV_MODEL === 'off' ? {} : { INFERENCE_URL: 'http://inference.local/v1/chat/completions', INFERENCE_KEY: 'local-run-only' }),
  ...(process.env.LEARN_DEV_SIGNED_OUT ? {} : { DEV_LOGIN: 'dev-learner' }),
};

env.SHIP = {
  async fetch(request) {
    const { host } = new URL(request.url), broken = { 'GET /': () => new Response(pageWith(host, '')), 'GET /api/learn': () => reply(200, { code: '' }), 'POST /api/jobs': () => reply(201, {}) };
    const answers = host.includes('asleep') ? { 'GET /': () => wakingPage('dev-learner/asleep') } : host.includes('broken') ? broken : {};
    return pretendApp({ code: await learnCode(env, 'node-react', 1), answers }).fetch(request);
  },
};

// The static pages, built again for each request so an edit shows on reload. `wrangler dev` runs the real asset rules.
function staticFile(path) {
  const { files } = build();
  const name = path === '/' ? 'index.html' : path.slice(1);
  const found = files.has(name) ? name : files.has(`${name}.html`) ? `${name}.html` : path.startsWith('/uk/') ? 'uk/404.html' : '404.html';
  const headers = new Headers({ 'content-type': Bun.file(found).type });
  if (env.DEV_LOGIN) headers.append('set-cookie', nameCookie(env.DEV_LOGIN).replace(' Secure;', ''));
  return new Response(files.get(found), { status: found.endsWith('404.html') ? 404 : 200, headers });
}

Bun.serve({
  port: PORT,
  fetch: (request) => {
    const { pathname } = new URL(request.url);
    if (!/^\/(api|auth)\//.test(pathname)) return staticFile(pathname);
    return handle(request, env, { fetchImpl, cache }).catch((err) => { console.error(String(err?.message ?? err).replace(/[\r\n]+/g, ' ')); return reply(500, { error: String(err.message) }); });
  },
});
console.log(`learn: http://localhost:${PORT}  (pretend Fleet${env.INFERENCE_KEY ? ' and pretend model' : ', model off'}${env.DEV_LOGIN ? `, signed in as ${env.DEV_LOGIN}` : ', signed out'})`);
