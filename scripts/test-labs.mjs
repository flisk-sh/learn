// Runs a lab's own commands, in order, on its worked solution: bun scripts/test-labs.mjs [lab id ...]
// The commands come from content/labs, so a command that does not work for a learner fails here too.
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { labsData } from './labs-data.mjs';

const solutions = fileURLToPath(new URL('../solutions/', import.meta.url));
const { labs } = labsData();
const ids = process.argv.length > 2 ? process.argv.slice(2) : readdirSync(solutions).filter((id) => labs[id]);
let failed = 0;
for (const id of ids) {
  if (!labs[id] || !existsSync(join(solutions, id))) { console.error(`✗ ${id}: no such lab, or no solution`); failed += 1; continue; }
  const dir = mkdtempSync(join(tmpdir(), 'lab-'));
  cpSync(join(solutions, id), dir, { recursive: true });
  for (const step of labs[id].steps) {
    const run = Bun.spawnSync(['bash', '-c', step.cmd], { cwd: dir, timeout: 300_000 });
    const missing = step.files.filter((f) => !existsSync(join(dir, f)));
    const ok = run.exitCode === 0 && missing.length === 0;
    console.log(`${ok ? '✓' : '✗'} ${id} ${step.id}`);
    if (!ok) { failed += 1; console.log(`  $ ${step.cmd}\n${run.stdout}${run.stderr}${missing.length ? `missing: ${missing.join(', ')}` : ''}`.slice(-1500)); }
  }
  rmSync(dir, { recursive: true });
}
process.exit(failed ? 1 : 0);
