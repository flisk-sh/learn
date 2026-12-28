import data from './data/labs.json';
import { buildIndex, search } from './search.js';
import { MODEL_SECONDS, isSelfStep, secondsFor, spoken } from './lab-steps.js';

export const COURSES = data.courses;
export const PARTS = data.parts;
export const labById = (id) => (Object.hasOwn(data.labs, String(id)) ? data.labs[id] : null);
export const stepOf = (lab, stepId) => lab?.steps.find((s) => s.id === stepId) || null;

// What the lab list shows for each lab; the steps load with the lab's own page.
export const LAB_CARDS = Object.values(data.labs).map((l) => ({ id: l.id, title: l.title, level: l.level, minutes: l.minutes, goal: l.goal, steps: l.steps.map((s) => s.id) }));

const ids = Object.keys(data.labs);
const index = buildIndex(ids.map((id) => { const l = data.labs[id]; return `${l.title} ${l.title} ${l.goal} ${l.build} ${l.steps.map((s) => s.task).join(' ')}`; }));
// Labs that practise what a question is about, best first.
export const labsFor = (question, limit = 2) => search(index, question, limit).filter((h) => h.score > 2).map((h) => { const l = data.labs[ids[h.i]]; return { id: l.id, title: l.title, minutes: l.minutes }; });

// Every lab works in its own folder on the computer, so two labs never see each other's files.
export const labDir = (lab) => `labs/${lab.id}`;
// Each command is a new shell on the computer, so what a learner exports is gone by the next one. A .env file in the
// lab's folder is loaded before every command instead: that is where a lab's keys and settings go.
// A cloud computer starts bare and small: put uv and flisk on the PATH (installed once, quietly) and pick a model its
// two CPUs can answer with. npm installs into the learner's home, because /usr/local belongs to root. A learner's .env, loaded after, can still change LAB_MODEL.
// Flisk needs Node 20.9 (since 1.4.92), which E2B's computers have, so they install nothing here. On a computer with an older one, the
// npm package `node` puts a newer one in the learner's home, in about 7 seconds and without root.
export const NODE = `node -e "const [a, b] = process.versions.node.split('.'); process.exit(a > 20 || (a == 20 && b >= 9) ? 0 : 1)" || npm install -g node@22`;
// E2B's basic computer has 473 MB of memory, and even the smallest model is killed there (seen live 2026-12-25). Swap space on its disk
// takes a tenth of a second to make and lets it run. A computer with more memory, with swap or without sudo is left as it is.
export const SWAP = `[ "$(awk '/^MemTotal/ { print $2 }' /proc/meminfo)" -gt 2000000 ] || [ -e /swapfile ] || sudo -n sh -c 'fallocate -l 3G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile'`;
const setup = (flisk) => `export PATH=$HOME/.local/bin:$HOME/.npm-global/bin:$PATH npm_config_prefix=$HOME/.npm-global LAB_MODEL=smollm2:135m; { ${SWAP}; command -v uv || curl -LsSf https://astral.sh/uv/install.sh | sh; ${NODE};${flisk ? ' command -v flisk || npm install -g @flisk-sh/flisk;' : ''} } >/dev/null 2>&1; exec 2>&1`;
export const SETUP = setup(true);
// Flisk is a download of its own, so only a lab that uses it waits for it. `exec 2>&1` keeps errors and other lines in the order they were written.
const namesFlisk = (text) => /(?<![\w.@/-])flisk(?![\w.-])/.test(text);
export const setupFor = (lab, command = '') => setup(namesFlisk([command, ...lab.steps.map((s) => s.cmd)].join('\n')));
export const inLabDir = (lab, command) => `${setupFor(lab, command)}; mkdir -p ${labDir(lab)} && cd ${labDir(lab)} && set -a && { [ ! -f .env ] || . ./.env; } && set +a && ( ${command}\n)`;
// A lesson's commands run in one folder for the whole course, so a file from one lesson is there in the next. A lesson teaches
// `cd`, so the folder the learner went to is remembered between commands, as in a real terminal. Only the tool that a command
// names is installed first (the program flisk, not an address such as build.flisk.si): somebody's first `pwd` must not wait for an install. See docs/adr/0020.
export const courseId = (id) => (typeof id === 'string' && /^[a-z][a-z0-9-]{0,40}$/.test(id) ? id : null);
const TOOLS = { uv: 'curl -LsSf https://astral.sh/uv/install.sh | sh', flisk: 'npm install -g @flisk-sh/flisk' };
const BEFORE = { flisk: `${NODE}; ` };
const AT = '::learn-folder:';
export const lessonFolder = (course) => `cat "$HOME/.learn-${course}" 2>/dev/null || echo "$HOME/lessons/${course}"`;
export const inLessonDir = (course, command) => {
  const install = Object.entries(TOOLS).filter(([name]) => new RegExp(String.raw`(?<![\w.@/-])${name}(?![\w.-])`).test(command)).map(([name, get]) => `{ ${BEFORE[name] || ''}command -v ${name} || ${get}; } >/dev/null 2>&1; `).join('');
  return `export PATH=$HOME/.local/bin:$HOME/.npm-global/bin:$PATH npm_config_prefix=$HOME/.npm-global; ${install}exec 2>&1; mkdir -p "$HOME/lessons/${course}"; cd "$(${lessonFolder(course)})" 2>/dev/null || cd "$HOME/lessons/${course}"; trap 'pwd > "$HOME/.learn-${course}"; printf "\\n${AT}%s" "$(pwd | sed "s|^$HOME|~|")"' EXIT\n${command}\n`;
};
// The last line that such a command prints is the folder it ended in, for the prompt. It is taken off the output here.
export const endedIn = (stdout) => { const text = String(stdout || ''), cut = text.lastIndexOf(`\n${AT}`); return cut < 0 ? { stdout: text } : { stdout: text.slice(0, cut), folder: text.slice(cut + 1 + AT.length).split('\n')[0].slice(0, 200) }; };
// A file a learner may open or save: a plain relative path inside the lab's folder. Dot files (.env, .dockerignore) are fine.
export const safeFile = (path) => (/^[A-Za-z0-9_.][A-Za-z0-9_./-]{0,120}$/.test(String(path)) && !String(path).split('/').some((p) => p === '..' || p === '.' || p === '') ? String(path) : null);
// The folder of an open lesson file, as the server gave it to the page: a whole path, on the learner's own computer.
export const safeFolder = (path) => (typeof path === 'string' && path.length <= 500 && /^\/[^\0\r\n]*$/.test(path) && !path.split('/').includes('..') ? path : null);
export const LAB_IDS = Object.keys(data.labs);

export { MODEL_SECONDS, isSelfStep, secondsFor };

const first = (ids) => ids.map((id) => id.split('-')[0]).join(' and ');
// What to do next when a check did not pass: the step's own hint first, then likely causes read from the exit code and the output.
// A computer stops a command after its time (secondsFor, or less at some providers); Fleet reports that as 124 (timeout) or 137 (killed).
export const hintFor = (lab, step, { exitCode, output = '', seconds = secondsFor(lab) } = {}) => {
  const text = String(output), hints = [];
  const earlier = [...(lab.continues || []), ...(lab.after || [])];
  if (step.hint) hints.push(step.hint);
  if (exitCode === 3) hints.push('Almost. Your file is not there yet, or something is still missing in it. Read the output, change the file, save it and press Check again.');
  if (exitCode === 124 || exitCode === 137 || /timed? ?out/i.test(text)) hints.push(`The command ran out of time: this computer stops a command after ${spoken(seconds)}. Downloads are kept, so press Check again. The second try is usually faster.`);
  if (lab.env?.length && (exitCode === 124 || exitCode === 137)) hints.push('A model that runs on the computer itself is slow. A hosted model answers in seconds: put its key and name in .env. Free models are enough.');
  if (exitCode === 127 || /command not found/i.test(text)) hints.push(`A program is missing. Check the steps of this lab in order${earlier.length ? `, and finish lab ${first(earlier)} on this computer first` : ''}.`);
  if (lab.env?.length && /KeyError|API[_ ]?KEY|\b401\b|Unauthorized|MODEL/i.test(`${text}\n${step.cmd}`)) hints.push(`Your key is not set for this lab. Press "Edit .env" at the top of the lab, add ${lab.env.map((n) => `${n}=…`).join(' and ')}, save, then check again. Every lab has its own folder, so each one needs its own .env.`);
  if (/Cannot connect to the Docker daemon|docker: not found|Docker is not installed/i.test(text) || /\bdocker\b/.test(step.cmd)) hints.push('This needs Docker, which the computer on this page does not have. Do the step on your own computer, then press "I did this" on the step.');
  if (/No such file|can't open file|ModuleNotFound/i.test(text)) {
    const file = step.files.find((f) => !f.endsWith('/'));
    hints.push(file ? `A file is missing on this computer. Press "Edit ${file}", write it, press "Save to the computer", then check again.` : 'A file is missing on this computer.');
    if (lab.continues?.length) hints.push(`This lab continues from lab ${first(lab.continues)}. Copy its files with the cp command near the top of the page. A new computer starts empty.`);
  }
  if (!hints.length) hints.push(`${text.trim() ? 'Read the output for the first line that says error' : 'The command printed nothing. Compare it with "You pass when"'}, fix that, and press Check again. Still stuck? ${lab.solution ? 'Compare with the solution at the end of the lab, or ask' : 'Ask'} in Ask the docs.`);
  return [...new Set(hints)];
};
