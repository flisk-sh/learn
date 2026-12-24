// Runs a lab's own commands, in order, on its worked solution: bun scripts/test-labs.mjs [lab id ...]
// The commands come from content/labs, so a command that does not work for a learner fails here too. See docs/adr/0006.
//
// A step with "check: hand" is left out: it needs something that a test machine does not have.
// "continues: [lab]" means that a lab starts with the files of an earlier one. "after: [lab]" means only that the earlier one must have run.
// solutions/<lab>/.test/before-<step>.sh runs before a step, for what a learner does by hand (such as breaking a file).
// solutions/<lab>/.test/after-<step>.sh must succeed after it. It reads the step's output from the file $OUTPUT.
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const MINUTES = 15; // only stops a step that hangs: the test machine runs the model without a graphics card
const sh = async (cwd, command, env = {}) => {
  const run = Bun.spawn(['bash', '-c', `${command}\n`], { cwd, stdout: 'pipe', stderr: 'pipe', timeout: MINUTES * 60_000, env: { ...process.env, ...env } });
  const [out, err] = await Promise.all([new Response(run.stdout).text(), new Response(run.stderr).text()]);
  const code = await run.exited;
  return { ok: code === 0, code, output: `${out}${err}` };
};

// A step that uses a live Flisk product can meet a bad minute there. It is tried again; when the product still says that it is down or
// busy, a pull request gets a warning, because its change is not the reason. The monthly run still fails. Any other failure, such as a
// wrong command or an answer that changed, always fails.
const DOWN = /returned error: (?:429|5\d\d)\b|curl: \((?:28|52|56)\)|TimeoutError|fetch failed/;
export const isDown = (step, output) => Boolean(step.product) && DOWN.test(output);
// The monthly run tells Flisk Traces which product a failed step used, as the site does for a learner (docs/adr/0018): the lab, the step and
// nothing else. Exit 3 means that a file is not ready, which is never the product's fault. Never from a pull request or a laptop.
export async function report(lab, step, code, { env = process.env, fetchImpl = fetch } = {}) {
  if (env.REPORT_FAILURES !== 'yes' || !step.product || !code) return false;
  // Here the files are our finished solution, so "not ready" means that the product answers in another form or that the solution is old.
  // A person has to look which of the two it is.
  if (code === 3) { console.log(`::warning::${lab} ${step.id}: the solution is not accepted any more, or ${step.product} answers in another form. Not reported to Traces`); return false; }
  const site = 'https://learn.flisk.si';
  const res = await fetchImpl(`${site}/api/report`, { method: 'POST', headers: { origin: site, 'content-type': 'application/json' }, body: JSON.stringify({ lab, step: step.id, answer: 'run' }), signal: AbortSignal.timeout(20_000) }).catch(() => null);
  const kept = res?.ok ? (await res.json().catch(() => null))?.kept === true : false;
  console.log(kept ? `reported to Traces: ${step.product}, ${lab} ${step.id}` : `::warning::could not report ${step.product}, ${lab} ${step.id}`);
  return kept;
}
const WAIT_MS = 20_000;
const down = [];
async function runStep(dir, step) {
  let run = await sh(dir, step.cmd);
  for (let again = 0; again < 2 && !run.ok && isDown(step, run.output); again++) { await Bun.sleep(WAIT_MS); run = await sh(dir, step.cmd); }
  return run;
}

const readLab = (id) => Bun.YAML.parse(readFileSync(at(`content/labs/${id}.yaml`), 'utf8'));
// A lab in which the learner writes no file needs no solution: its commands are the whole lab.
const all = readdirSync(at('content/labs')).map((f) => f.replace(/\.yaml$/, '')).filter((id) => existsSync(at(`solutions/${id}`)) || readLab(id).steps.every((s) => !s.files?.length));

// Every lab whose files a lab starts with, the oldest first.
const history = (id) => (readLab(id).continues || []).flatMap((from) => [...history(from), from]);
// What has to be finished before a lab can run. Lab 1 installs flisk and lab 10 installs Ollama, for the whole computer.
const earlier = (id) => {
  const { continues = [], after = [], needs = [], steps } = readLab(id);
  const ids = [...continues, ...after, ...(needs.includes('Ollama') ? ['10-local-model'] : []), ...(steps.some((s) => s.cmd.startsWith('flisk ')) ? ['01-installed'] : [])];
  return ids.filter((other) => other !== id);
};

async function testLab(id) {
  if (!all.includes(id)) { console.log(`- ${id}: no solution yet`); return []; }
  const lab = readLab(id);
  const dir = mkdtempSync(join(tmpdir(), 'lab-'));
  const hooks = at(`solutions/${id}/.test`);
  const output = join(tmpdir(), `${id}.out`);
  for (const from of [...history(id), id]) if (existsSync(at(`solutions/${from}`))) cpSync(at(`solutions/${from}`), dir, { recursive: true, filter: (path) => !path.endsWith('/.test') });
  const failures = [];
  for (const step of lab.steps) {
    if (step.check === 'hand') { console.log(`- ${id} ${step.id}: checked by hand`); continue; }
    const hook = async (when) => { const file = join(hooks, `${when}-${step.id}.sh`); return existsSync(file) ? await sh(dir, `. '${file}'`, { OUTPUT: output }) : { ok: true, output: '' }; };
    const before = await hook('before');
    const run = await runStep(dir, step);
    writeFileSync(output, run.output);
    const after = await hook('after');
    const missing = (step.files || []).filter((file) => !existsSync(join(dir, file)));
    const ok = before.ok && run.ok && after.ok && !missing.length;
    if (!run.ok) await report(id, step, run.code);
    if (!ok && isDown(step, run.output) && process.env.GITHUB_EVENT_NAME === 'pull_request') {
      down.push(`${id} ${step.id}`);
      console.log(`::warning::${step.product} did not answer, so ${id} ${step.id} was not checked`);
      continue;
    }
    console.log(`${ok ? '✓' : '✗'} ${id} ${step.id}`);
    if (ok && !process.env.SHOW) continue;
    console.log(`  $ ${step.cmd}\n${before.output}${run.output}${after.output}${missing.length ? `missing files: ${missing.join(', ')}\n` : ''}`.slice(-2500));
    if (!ok) failures.push(`${id} ${step.id}`);
  }
  rmSync(dir, { recursive: true });
  return failures;
}

// They share one small model, so more labs at a time only wait for each other until a step runs out of time.
const AT_ONCE = 4;
let free = AT_ONCE;
const waiting = [];
async function inTurn(work) {
  if (free > 0) free -= 1;
  else await new Promise((go) => waiting.push(go));
  try { return await work(); } finally { const next = waiting.shift(); if (next) next(); else free += 1; }
}

// Labs run side by side. A lab waits for the ones it needs, and those run too when only this lab was asked for.
const started = new Map();
const start = (id) => {
  if (!started.has(id)) started.set(id, (all.includes(id) ? Promise.all(earlier(id).map(start)) : Promise.resolve()).then(() => inTurn(() => testLab(id))));
  return started.get(id);
};
if (import.meta.main) {
  (process.argv.length > 2 ? process.argv.slice(2) : all).forEach(start);
  const failures = (await Promise.all(started.values())).flat();
  if (down.length) console.log(`\nNot checked, because a product did not answer: ${down.join(', ')}`);
  if (failures.length) { console.log(`\nFailed: ${failures.join(', ')}`); process.exit(1); }
}
