import { expect, test } from 'bun:test';
import { existsSync, readdirSync } from 'node:fs';
import { labsData } from '../scripts/labs-data.mjs';

const at = (path) => new URL(`../${path}`, import.meta.url);
const { labs } = labsData();

test('every solution belongs to a lab and has the files that the lab asks for', () => {
  // Written by the lab's own commands, not by the learner.
  const made = new Set(['audit.jsonl', 'results.csv', 'transcript.jsonl', 'prompts/candidate.md', 'improver.log']);
  // A lab starts with the files of the labs that it continues, and those of the ones before them.
  const history = (id) => (labs[id].continues ?? []).flatMap((from) => [...history(from), from]);
  for (const id of readdirSync(at('solutions'))) {
    expect(Object.keys(labs)).toContain(id);
    for (const file of labs[id].steps.flatMap((s) => s.files)) if (!made.has(file)) expect([id, file, [id, ...history(id)].some((lab) => existsSync(at(`solutions/${lab}/${file}`)))]).toEqual([id, file, true]);
  }
});
