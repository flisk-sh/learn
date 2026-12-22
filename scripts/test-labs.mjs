// Runs a lab's own commands, in order, on its worked solution: bun scripts/test-labs.mjs [lab id ...]
// The commands come from content/labs, so a command that does not work for a learner fails here too. See docs/adr/0006.
//
// A step with "check: hand" is left out: it needs something that a test machine does not have.
// solutions/<lab>/.test/before-<step>.sh runs before a step, for what a learner does by hand (such as breaking a file).
// solutions/<lab>/.test/after-<step>.sh must succeed after it. It reads the step's output from the file $OUTPUT.
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const MINUTES = 5;
const sh = async (cwd, command, env = {}) => {
  const run = Bun.spawn(['bash', '-c', `${command}\n`], { cwd, stdout: 'pipe', stderr: 'pipe', timeout: MINUTES * 60_000, env: { ...process.env, ...env } });
  const [out, err] = await Promise.all([new Response(run.stdout).text(), new Response(run.stderr).text()]);
  return { ok: (await run.exited) === 0, output: `${out}${err}` };
};

const readLab = (id) => Bun.YAML.parse(readFileSync(at(`content/labs/${id}.yaml`), 'utf8'));
// A lab in which the learner writes no file needs no solution: its commands are the whole lab.
const all = readdirSync(at('content/labs')).map((f) => f.replace(/\.yaml$/, '')).filter((id) => existsSync(at(`solutions/${id}`)) || readLab(id).steps.every((s) => !s.files?.length));

async function testLab(id) {
  if (!all.includes(id)) { console.log(`- ${id}: no solution yet`); return []; }
  const lab = readLab(id);
  const dir = mkdtempSync(join(tmpdir(), 'lab-'));
  const hooks = at(`solutions/${id}/.test`);
  const output = join(tmpdir(), `${id}.out`);
  if (existsSync(at(`solutions/${id}`))) cpSync(at(`solutions/${id}`), dir, { recursive: true, filter: (from) => from !== hooks });
  const failures = [];
  for (const step of lab.steps) {
    if (step.check === 'hand') { console.log(`- ${id} ${step.id}: checked by hand`); continue; }
    const hook = async (when) => { const file = join(hooks, `${when}-${step.id}.sh`); return existsSync(file) ? await sh(dir, `. '${file}'`, { OUTPUT: output }) : { ok: true, output: '' }; };
    const before = await hook('before');
    const run = await sh(dir, step.cmd);
    writeFileSync(output, run.output);
    const after = await hook('after');
    const missing = (step.files || []).filter((file) => !existsSync(join(dir, file)));
    const ok = before.ok && run.ok && after.ok && !missing.length;
    console.log(`${ok ? '✓' : '✗'} ${id} ${step.id}`);
    if (ok && !process.env.SHOW) continue;
    console.log(`  $ ${step.cmd}\n${before.output}${run.output}${after.output}${missing.length ? `missing files: ${missing.join(', ')}\n` : ''}`.slice(-2500));
    if (!ok) failures.push(`${id} ${step.id}`);
  }
  rmSync(dir, { recursive: true });
  return failures;
}

// Labs run side by side, after the ones that install something for the whole computer: those change a program while others use it.
const ids = process.argv.length > 2 ? process.argv.slice(2) : all;
const installs = (id) => all.includes(id) && readLab(id).steps.some((s) => s.cmd.includes('npm install -g'));
const failures = [];
for (const group of [ids.filter(installs), ids.filter((id) => !installs(id))]) failures.push(...(await Promise.all(group.map(testLab))).flat());
if (failures.length) { console.log(`\nFailed: ${failures.join(', ')}`); process.exit(1); }
