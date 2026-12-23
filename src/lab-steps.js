// A step the site does not run: it needs the learner's own computer (runs_on: own), or the learner judges it (check: hand).
// Its button says "I did this", and what it records is kept apart from a step that a command checked. See docs/adr/0010.
export const isSelfStep = (step) => Boolean(step?.runs_on === 'own' || step?.hand);
