// Presses Check on every step of every lab on a real Fleet computer, with the lab's worked solution as the learner's files.
// It sends the same commands as the site (inLabDir, with the site's own time limit: secondsFor). test-labs.mjs runs them on a GitHub runner, which is larger,
// has more programs on it and gives a step 15 minutes. scripts/real-check.mjs does the same for the lessons.
//   FLEET_GRANT_FILE=<file> bun scripts/real-labs.mjs [lab id ...]     (or FLEET_KEY=<a key of Fleet>)
// The file holds a grant token that a person approved with one click: https://fleet.flisk.si/SKILL.md.
// A lab that asks for a model key is given a small model on the computer itself, so no key is needed. It is slower than a hosted one,
// so those labs get four minutes a step on the site and here.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { inLabDir, isSelfStep, labDir, secondsFor } from '../src/labs.js';
import { labsData } from './labs-data.mjs';

const FLEET = process.env.FLEET_URL || 'https://fleet.flisk.si';
if (!process.env.FLEET_GRANT_FILE && !process.env.FLEET_KEY) { console.error('Set FLEET_GRANT_FILE. How to get a grant: https://fleet.flisk.si/SKILL.md'); process.exit(2); }
const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const { labs } = labsData();
const LOCAL_MODEL = 'BASE_URL=http://localhost:11434/v1\nOPENROUTER_API_KEY=not-a-key\nMODEL=qwen2.5:0.5b\nHOSTED_MODELS=qwen2.5:0.5b,smollm2:135m\n';
const PART = 60_000; // Fleet writes a file with one command, and Linux takes at most 128 KB for that
const AT_ONCE = Number(process.env.AT_ONCE) || 2; // a grant allows two computers at a time

// A call that never arrived, or a write that the provider answered with 5xx, is safe to send again. A command is not: it may have run.
const api = async (method, path, token, body, tries = 4) => {
  const again = async () => { await Bun.sleep(5000); return api(method, path, token, body, tries - 1); };
  const r = await once(method, path, token, body).catch((e) => { if (tries > 1 && e.code === 'ECONNREFUSED') return null; throw e; });
  return r && !(tries > 1 && r.status >= 500 && method !== 'POST') ? r : again();
};
const once = async (method, path, token, body) => {
  const res = await fetch(FLEET + path, { method, headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(((body?.timeout || 0) + 60) * 1000) });
  return { status: res.status, ...(await res.json().catch(() => ({}))) };
};
const textOf = (r) => `${r.error || ''}${r.stdout || ''}${r.stderr || ''}`;

const failed = [], byHand = [];
let count = 0;

async function testLab(lab) {
  const steps = lab.steps.filter((s) => s.cmd && !isSelfStep(s));
  for (const s of lab.steps.filter((x) => !steps.includes(x))) byHand.push(`${lab.id} ${s.id}`);
  if (!steps.length) return;
  const pod = await api('POST', '/v1/pods', key.key, {});
  if (!pod.id) throw new Error(`no computer for ${lab.id}: ${pod.error}`);
  const pods = `/v1/pods/${encodeURIComponent(pod.id)}`;
  const run = (command, timeout = 60) => api('POST', `${pods}/run`, key.key, { command, timeout });
  const put = async (path, content) => {
    const r = await api('PUT', `${pods}/files`, key.key, { path, content });
    if (r.status !== 200) throw new Error(`${lab.id}: ${path} could not be written: ${r.error}`);
  };
  try {
    // The learner's files: those of every lab that this one continues, then its own.
    for (const from of [...(lab.history || []), lab.id].filter((id) => existsSync(at(`solutions/${id}`)))) {
      const tar = Bun.spawnSync(['tar', '-C', at(`solutions/${from}`), '--exclude=./.test', '-czf', '-', '.']).stdout.toString('base64');
      for (let i = 0; i * PART < tar.length; i++) await put(`labs/files/${String(i).padStart(3, '0')}`, tar.slice(i * PART, (i + 1) * PART));
      const r = await run(`mkdir -p ${labDir(lab)} && cat labs/files/* | base64 -d | tar -xzf - -C ${labDir(lab)} && rm -r labs/files`);
      if (r.exitCode !== 0) throw new Error(`${lab.id}: the files of ${from} did not arrive: ${textOf(r)}`);
    }
    if (lab.env || (lab.id !== '10-local-model' && lab.needs.includes('Ollama'))) {
      for (let again = 0; again < 3; again++) if ((await run(inLabDir(labs['10-local-model'], labs['10-local-model'].steps[0].cmd))).exitCode === 0) break;
      if (lab.env) for (let again = 0; again < 3; again++) if ((await run('ollama pull qwen2.5:0.5b')).exitCode === 0) break; // the smallest one that can call tools
      if (lab.env) await put(`${labDir(lab)}/.env`, LOCAL_MODEL);
    }
    const hook = async (when, step) => {
      const file = at(`solutions/${lab.id}/.test/${when}-${step.id}.sh`);
      if (!existsSync(file)) return { exitCode: 0 };
      await put('labs/hook.sh', readFileSync(file, 'utf8'));
      return run(inLabDir(lab, 'export OUTPUT="$HOME/labs/output"; . "$HOME/labs/hook.sh"'));
    };
    for (const step of steps) {
      const before = await hook('before', step), t = Date.now();
      const r = await run(inLabDir(lab, step.cmd), secondsFor(lab)), ms = Date.now() - t;
      await put('labs/output', textOf(r) || '\n');
      const after = r.exitCode === 0 ? await hook('after', step) : { exitCode: 0 };
      const ok = [before, r, after].every((x) => x.exitCode === 0);
      count++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${lab.id} ${step.id}  (exit ${r.exitCode}, before ${before.exitCode}, after ${after.exitCode}, ${ms} ms)`);
      if (ok) continue;
      failed.push(`${lab.id} ${step.id}`);
      console.log(`      ${step.cmd.split('\n')[0].slice(0, 120)}\n      ${`${textOf(before)}${textOf(r)}${textOf(after)}`.trim().slice(-900).replaceAll('\n', '\n      ')}`);
    }
  } finally {
    const gone = await api('DELETE', pods, key.key);
    if (gone.status !== 200) console.log(`could not stop the computer of ${lab.id}: ${gone.error}`);
  }
}

const only = process.argv.slice(2);
for (const id of only) if (!labs[id]) { console.error(`no lab ${id}`); process.exit(2); }
// One key for the whole run: a grant gives at most 50 a day.
const key = process.env.FLEET_KEY ? { key: process.env.FLEET_KEY } : await api('POST', '/v1/agent-keys', readFileSync(process.env.FLEET_GRANT_FILE, 'utf8').trim(), { name: 'real-labs', minutes: 240 });
if (!key.key) { console.error(`no key: ${key.error}`); process.exit(1); }
const queue = Object.values(labs).filter((l) => !only.length || only.includes(l.id));
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  for (let lab = queue.shift(); lab; lab = queue.shift()) await testLab(lab).catch((e) => { failed.push(e.message); console.log(`FAIL ${lab.id}: ${String(e.message).replace(/[\r\n]+/g, ' ')}`); });
}));
if (key.id) await api('DELETE', `/v1/agent-keys/${key.id}`, key.key);
console.log(`${count} steps ran, ${failed.length} failed, ${byHand.length} are done by hand or on the learner's own computer`);
if (failed.length) { console.log(failed.map((f) => `- ${f}`).join('\n')); process.exitCode = 1; }
