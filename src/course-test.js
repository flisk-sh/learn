// The short test at the end of a course whose labs Learn cannot check (docs/adr/0032). It is not the certification. The questions come
// from the private repository flisk-sh/learn-exam through Workers KV, under the key `course-tests`, and the right answers never leave the Worker.
import { shuffled } from './shuffle.js';

export const TEST = {
  asked: 10,
  pass: 8,
  waitMs: 3_600_000, // after a test that was not passed: time to read again
  sendWithinMs: 7 * 86_400_000, // then the questions are other ones
};

/** Whether the bank has enough questions for one test. */
export const testReady = (bank) => Array.isArray(bank?.questions) && bank.questions.length >= TEST.asked;

/** One test: first the questions that the person has not had. Options in random order; `right` is the place of the right one. */
export function makeTest({ questions }, seen = []) {
  const had = new Set(seen), all = shuffled(questions);
  return shuffled([...all.filter((q) => !had.has(q.id)), ...all.filter((q) => had.has(q.id))].slice(0, TEST.asked)).map(({ id, lesson, q, options }) => {
    const order = shuffled(options.map((_, i) => i));
    return { id, lesson, q, options: order.map((i) => options[i]), right: order.indexOf(0) };
  });
}

/** What the browser may see of an open test: never `right`, no id, and not the lesson, which would give the answer away. */
export const shownTest = ({ started, questions }) => ({ started, questions: questions.map(({ q, options }) => ({ q, options })) });

/** `answers[i]` is the place of the chosen option of question i. `lessons` are the ones to read again. */
export function gradeTest(questions, answers) {
  const wrong = questions.filter((q, i) => answers?.[i] !== q.right), right = questions.length - wrong.length;
  // The questions themselves are named only after a pass (docs/adr/0032): then nobody can take the test again with what they learned from it.
  const passed = right >= TEST.pass;
  return { right, of: questions.length, passed, ...(passed && { missed: wrong.map((q) => q.q) }), lessons: [...new Set(wrong.map((q) => q.lesson))].sort((a, b) => a.localeCompare(b)) };
}
