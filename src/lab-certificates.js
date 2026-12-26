// The certificate for the labs of a course (docs/adr/0031). It needs every step that Learn checks itself, with a command on the learner's
// Fleet computer. A step on the learner's own computer, or one that the learner judges, is counted apart and printed as not checked.
import data from './data/labs.json';
import { CERTIFICATES } from './certificate-kinds.js';
import { isSelfStep } from './lab-steps.js';

const stepsOf = (kind) => (data.courseLabs[kind] || []).flatMap((id) => data.labs[id].steps.map((s) => ({ key: `${id}:${s.id}`, own: isSelfStep(s) })));
const RULES = Object.fromEntries(Object.entries(CERTIFICATES).filter(([, c]) => c.work === 'labs').map(([kind, { version }]) => {
  const steps = stepsOf(kind), need = steps.filter((s) => !s.own).map((s) => s.key);
  return [kind, { kind, version, need, own: steps.length - need.length }];
}));

/** What the certificate of a course needs: { kind, version, need: ['<lab>:<step>'], own }, or null. */
export const labRule = (kind) => (Object.hasOwn(RULES, String(kind)) ? RULES[kind] : null);
/** The rules that a lab counts for. */
export const rulesFor = (labId) => Object.values(RULES).filter((r) => data.courseLabs[r.kind].includes(labId));
/** The labs of a course with the number of steps that passed. `passed` holds the keys of the steps. */
export const labProgress = ({ kind, need }, passed) => data.courseLabs[kind].map((id) => {
  const mine = need.filter((key) => key.startsWith(`${id}:`));
  return { id, title: data.labs[id].title, passed: mine.filter((key) => passed.includes(key)).length, of: mine.length };
}).filter((lab) => lab.of);
