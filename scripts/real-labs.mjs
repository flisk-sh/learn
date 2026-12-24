// Presses Check on every step of every lab on a real Fleet computer, with the lab's worked solution as the learner's files.
// It sends the same commands as the site (inLabDir, 60 seconds each). test-labs.mjs runs them on a GitHub runner, which is larger,
// has more programs on it and gives a step 15 minutes. scripts/real-check.mjs does the same for the lessons.
//   FLEET_GRANT_FILE=<file> bun scripts/real-labs.mjs [lab id ...]
// The file holds a grant token that a person approved with one click: https://fleet.flisk.si/SKILL.md.
// A lab that asks for a model key is given a small model on the computer itself, so no key is needed. It is slower than a hosted one.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { inLabDir, isSelfStep, labDir } from '../src/labs.js';
import { labsData } from './labs-data.mjs';

const FLEET = process.env.FLEET_URL || 'https://fleet.flisk.si';
if (!process.env.FLEET_GRANT_FILE) { console.error('Set FLEET_GRANT_FILE. How to get a grant: https://fleet.flisk.si/SKILL.md'); process.exit(2); }
const grant = readFileSync(process.env.FLEET_GRANT_FILE, 'utf8').trim();
const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const { labs } = labsData();
const LOCAL_MODEL = 'BASE_URL=http://localhost:11434/v1\nOPENROUTER_API_KEY=not-a-key\nMODEL=smollm2:135m\n';
const AT_ONCE = Number(process.env.AT_ONCE) || 2; // a grant allows two computers at a time

const api = async (method, path, token, body) => {
  const res = await fetch(FLEET + path, { method, headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(120_000) });
  return { status: res.status, ...(await res.json().catch(() => ({}))) };
};
const textOf = (r) => `${r.error || ''}${r.stdout || ''}${r.stderr || ''}`;

const failed = [], byHand = [];
let count = 0;

async function testLab(lab) {
  const steps = lab.steps.filter((s) => s.cmd && !isSelfStep(s));
  for (const s of lab.steps.filter((x) => !steps.includes(x))) byHand.push(`${lab.id} ${s.id}`);
  if (!steps.length) return;
  const key = await api('POST', '/v1/agent-keys', grant, { name: `real-labs ${lab.id}` });
  const pod = key.key ? await api('POST', '/v1/pods', key.key, {}) : key;
  if (!pod.id) { if (key.id) await api('DELETE', `/v1/agent-keys/${key.id}`, key.key); throw new Error(`no computer for ${lab.id}: ${pod.error}`); }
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
      await put('labs/files.b64', tar);
      const r = await run(`mkdir -p ${labDir(lab)} && base64 -d labs/files.b64 | tar -xzf - -C ${labDir(lab)}`);
      if (r.exitCode !== 0) throw new Error(`${lab.id}: the files of ${from} did not arrive: ${textOf(r)}`);
    }
    if (lab.env || (lab.id !== '10-local-model' && lab.needs.includes('Ollama'))) {
      for (let again = 0; again < 3; again++) if ((await run(inLabDir(labs['10-local-model'], labs['10-local-model'].steps[0].cmd))).exitCode === 0) break;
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
      const r = await run(inLabDir(lab, step.cmd)), ms = Date.now() - t;
      await put('labs/output', textOf(r) || '\n');
      const after = r.exitCode === 0 ? await hook('after', step) : { exitCode: 0 };
      const ok = [before, r, after].every((x) => x.exitCode === 0);
      count++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${lab.id} ${step.id}  (exit ${r.exitCode}, before ${before.exitCode}, after ${after.exitCode}, ${ms} ms)`);
      if (!ok) failed.push(`${lab.id} ${step.id}: ${step.cmd.split('\n')[0].slice(0, 120)}\n      ${`${textOf(before)}${textOf(r)}${textOf(after)}`.trim().slice(-900).replaceAll('\n', '\n      ')}`);
    }
  } finally {
    const gone = await api('DELETE', pods, key.key);
    if (gone.status !== 200) console.log(`could not stop the computer of ${lab.id}: ${gone.error}`);
    await api('DELETE', `/v1/agent-keys/${key.id}`, key.key);
  }
}

const only = process.argv.slice(2);
for (const id of only) if (!labs[id]) { console.error(`no lab ${id}`); process.exit(2); }
const queue = Object.values(labs).filter((l) => !only.length || only.includes(l.id));
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  for (let lab = queue.shift(); lab; lab = queue.shift()) await testLab(lab).catch((e) => { failed.push(e.message); console.log(`FAIL ${e.message}`); });
}));
console.log(`${count} steps ran, ${failed.length} failed, ${byHand.length} are done by hand or on the learner's own computer`);
if (failed.length) { console.log(failed.map((f) => `- ${f}`).join('\n')); process.exitCode = 1; }
