// The labs as the Worker carries them: content/labs/*.yaml and content/parts.yaml turned into src/data/labs.json.
// Run after a lab changes: bun scripts/labs-data.mjs   (test/content.test.js fails when the file is stale)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const at = (path) => new URL(`../${path}`, import.meta.url);
const yaml = (path) => Bun.YAML.parse(readFileSync(at(path), 'utf8'));
const TITLES = { ai: 'AI engineering', flisk: 'Flisk CLI' };

export function labsData() {
  const labs = {};
  for (const file of readdirSync(at('content/labs')).filter((f) => f.endsWith('.yaml')).sort((a, b) => a.localeCompare(b))) {
    const lab = yaml(`content/labs/${file}`);
    labs[lab.id] = {
      id: lab.id, title: lab.title, level: lab.level, minutes: lab.duration_min, goal: lab.goal, build: lab.build || '',
      needs: lab.needs || [], ...(lab.continues && { continues: lab.continues }), docs: lab.docs || [], ...(existsSync(at(`solutions/${lab.id}`)) && { solution: true }),
      steps: lab.steps.map((s) => ({ id: s.id, task: s.task, explain: s.explain || '', cmd: s.cmd || '', expect: s.expect || '', files: s.files || [] })),
    };
  }
  const parts = yaml('content/parts.yaml').map((t) => ({ id: t.id, course: t.course || 'flisk', title: t.title, description: t.description || '', labs: t.labs }));
  const courses = [...new Set(parts.map((p) => p.course))].map((id) => ({ id, title: TITLES[id] || id }));
  return { courses, parts, labs };
}
export const labsJson = () => `${JSON.stringify(labsData())}\n`;

if (import.meta.main) {
  writeFileSync(at('src/data/labs.json'), labsJson());
  console.log('wrote src/data/labs.json');
}
