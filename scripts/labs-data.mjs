// The labs as the Worker carries them: content/labs/*.yaml and content/parts.yaml turned into src/data/labs.json.
// Run after a lab changes: bun scripts/labs-data.mjs   (test/content.test.js fails when the file is stale)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const at = (path) => new URL(`../${path}`, import.meta.url);
const yaml = (path) => Bun.YAML.parse(readFileSync(at(path), 'utf8'));
const TITLES = { ai: 'AI engineering', flisk: 'Flisk CLI' };

// runs_on: where a lab or a step is done. "fleet" (default) is the learner's Fleet computer, "own" is the learner's own computer
// (Docker, Tilt, a GPU, a coding agent). A step with check: hand is also done and judged by the learner. See docs/adr/0010.
const RUNS_ON = ['fleet', 'own'];
export const runsOn = (lab, step) => {
  const where = step.runs_on ?? lab.runs_on ?? 'fleet';
  if (!RUNS_ON.includes(where)) throw new Error(`${lab.id} ${step.id}: runs_on must be one of ${RUNS_ON.join(', ')}`);
  return where;
};

// The Flisk product that a step uses. When the step fails, Learn reports it to Flisk Traces under this name (docs/adr/0018).
export const productOf = (lab, step) => {
  if (step.product !== undefined && !/^[A-Z][A-Za-z ]{1,29}$/.test(step.product)) throw new Error(`${lab.id} ${step.id}: product must be a product's name`);
  return step.product;
};

export function labsData() {
  const labs = {};
  for (const file of readdirSync(at('content/labs')).filter((f) => f.endsWith('.yaml')).sort((a, b) => a.localeCompare(b))) {
    const lab = yaml(`content/labs/${file}`);
    labs[lab.id] = {
      id: lab.id, title: lab.title, level: lab.level, minutes: lab.duration_min, goal: lab.goal, build: lab.build || '',
      needs: lab.needs || [], ...(lab.continues && { continues: lab.continues }), ...(lab.after && { after: lab.after }), ...(lab.env && { env: lab.env }), ...(lab.steps.some((s) => s.product === 'Platform') && { platform: true }), docs: lab.docs || [], ...(existsSync(at(`solutions/${lab.id}`)) && { solution: true }),
      steps: lab.steps.map((s) => ({ id: s.id, task: s.task, explain: s.explain || '', cmd: s.cmd || '', expect: s.expect || '', files: s.files || [], ...(runsOn(lab, s) === 'own' && { runs_on: 'own' }), ...(s.check === 'hand' && { hand: true }), ...(productOf(lab, s) && { product: s.product }), ...(s.hint && { hint: s.hint }) })),
    };
  }
  // Every lab whose files a lab starts with, the oldest first: the page puts them back on a new computer.
  const history = (id) => (labs[id].continues || []).flatMap((from) => [...history(from), from]);
  for (const id of Object.keys(labs)) if (labs[id].continues) labs[id].history = history(id);
  const parts = yaml('content/parts.yaml').map((t) => ({ id: t.id, course: t.course || 'flisk', title: t.title, description: t.description || '', labs: t.labs }));
  const courses = [...new Set(parts.map((p) => p.course))].map((id) => ({ id, title: TITLES[id] || id }));
  return { courses, parts, labs };
}
export const labsJson = () => `${JSON.stringify(labsData())}\n`;

if (import.meta.main) {
  writeFileSync(at('src/data/labs.json'), labsJson());
  console.log('wrote src/data/labs.json');
}
