// A step the site does not run: it needs the learner's own computer (runs_on: own), or the learner judges it (check: hand).
// Its button says "I did this", and what it records is kept apart from a step that a command checked. See docs/adr/0010.
export const isSelfStep = (step) => Boolean(step?.runs_on === 'own' || step?.hand);

// How long one command of a lab may run. A small model on the computer itself needs up to three minutes for a step (measured on E2B,
// 2026-12-25), so a lab with a model gets four. Longer is no use: a request that stays silent for five minutes was cut off.
export const SECONDS = 60, MODEL_SECONDS = 240;
export const secondsFor = (lab) => (lab?.env?.length || lab?.needs?.includes('Ollama') ? MODEL_SECONDS : SECONDS);
export const spoken = (seconds) => (seconds > 90 ? `${Math.round(seconds / 60)} minutes` : `${seconds} seconds`);
