// The Node and React course (docs/adr/0021): what a lesson shows is what runs in the labs, and the learner sets everything up.
import { describe, expect, test } from 'bun:test';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../scripts/build.mjs';
import { labsData, projectOf } from '../scripts/labs-data.mjs';
import { shownCommand } from '../src/site.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const { labs } = labsData();
const { pages, courses } = build();
const course = courses.find((c) => c.id === 'node-react');
const items = course.chapters.flatMap((ch) => ch.items);
const mine = items.filter((i) => i.lab).map((i) => i.lab);
// A file as it is at the end of a lab: from its own solution, or from the nearest lab before it.
const solution = (id, file) => { const from = [id, ...(labs[id].history || []).toReversed()].find((lab) => existsSync(new URL(`../solutions/${lab}/${file}`, import.meta.url))); return from && read(`solutions/${from}/${file}`); };
const blocks = (lesson) => {
  const md = read(`content/lessons/node-react/${lesson}.md`);
  return [...md.matchAll(/```\w+\n([\s\S]*?)```/g)].map((m) => {
    const before = md.slice(0, m.index).trimEnd().split('\n\n').at(-1);
    return { code: m[1], whole: /[Ss]ave (?:this|the whole file again) as `([^`]+)`/.exec(before)?.[1], part: /In `([^`]+)`,/.exec(before)?.[1] };
  });
};

describe('the code in the lessons is the code of the solutions', () => {
  const LAB = { 'your-account-and-your-project': '90-tracker-api', 'an-api-in-node': '90-tracker-api', 'a-password-and-tests': '90-tracker-api', 'a-page-in-react': '91-tracker-page', 'one-app': '92-tracker-one-app', 'measure-it': '94-tracker-measure', 'change-it-like-a-professional': '95-tracker-change' };
  // .env holds the learner's password. npm writes package.json again. The next lesson changes the first server/app.js.
  const CHANGES = new Set(['.env', 'an-api-in-node package.json', 'an-api-in-node server/app.js']);
  for (const [lesson, lab] of Object.entries(LAB)) test(lesson, () => {
    const shown = blocks(lesson).filter((b) => b.whole || b.part);
    expect(shown.length).toBeGreaterThan(0);
    for (const { code, whole, part } of shown) {
      if (part) expect(solution(lab, part), `${lesson}: part of ${part}`).toContain(code);
      else if (!CHANGES.has(whole) && !CHANGES.has(`${lesson} ${whole}`)) expect(code, `${lesson}: ${whole}`).toBe(solution(lab, whole));
    }
  });
  test('the first server/app.js becomes the solution with the three changes of the next lesson', () => {
    const first = blocks('an-api-in-node').find((b) => b.whole === 'server/app.js').code;
    const [line, signature, route] = blocks('a-password-and-tests').filter((b) => b.part === 'server/app.js').map((b) => b.code);
    const now = first.replace("from './jobs.js';\n", (all) => all + line).replace('export function createApp() {\n', () => signature).replace(/ {2}app\.post\(.*\n/, () => route);
    expect(now).toBe(solution('90-tracker-api', 'server/app.js'));
  });
  test('the lessons install the versions that the solutions have', () => {
    const { dependencies, devDependencies } = JSON.parse(solution('95-tracker-change', 'package.json'));
    const asked = Object.fromEntries([...(read('content/lessons/node-react/an-api-in-node.md') + read('content/lessons/node-react/a-page-in-react.md')).matchAll(/(?<=\s)(@?[a-z/-]+)@(\d+\.\d+\.\d+)/g)].map((m) => [m[1], m[2]]));
    expect(asked).toEqual({ ...dependencies, ...devDependencies });
  });
});

describe('the app is what Ship and Learn expect', () => {
  test('nothing in it makes Ship start a database or set a value (flisk-sh/ship src/app-kinds.js)', () => {
    for (const { id } of mine) for (const f of readdirSync(new URL(`../solutions/${id}`, import.meta.url), { recursive: true, withFileTypes: true }).filter((e) => e.isFile())) {
      expect(readFileSync(`${f.parentPath}/${f.name}`, 'utf8'), `${id} ${f.name}`).not.toMatch(/DATABASE_URL|MONGO(DB)?_UR[IL]|SESSION_SECRET|BASE_URL/);
    }
  });
  test('it has a start script, no secret, and a password file that Git ignores', () => {
    expect(JSON.parse(solution('95-tracker-change', 'package.json')).scripts.start).toBe('node server/index.js');
    expect(solution('90-tracker-api', '.gitignore').split('\n')).toContain('.env');
    expect(solution('95-tracker-change', '.env')).toBeUndefined();
  });
});

describe('the labs', () => {
  test('run in the repository of the learner, and say so', () => {
    expect(mine.map((l) => l.project)).toEqual(Array(6).fill('job-tracker'));
    for (const lab of mine) {
      const html = pages.get(`/labs/${lab.id}`);
      expect(html).toContain('<b>Work in the folder</b> <code>job-tracker</code>');
      expect(html).not.toContain('cp -r ../');
      expect(html).not.toContain('data-file='); // an Edit button opens a file on the Fleet computer, and the files are not there
    }
  });
  test('a project lab cannot have a step for the Fleet computer', () => {
    expect(() => projectOf({ id: 'x', project: 'app', steps: [{ id: 'y' }] })).toThrow('own computer');
    expect(() => projectOf({ id: 'x', project: '../app', runs_on: 'own', steps: [] })).toThrow('name of a folder');
  });
  test('a command that starts a server stops it, and never ends the terminal of the learner', () => {
    for (const lab of mine) for (const s of lab.steps.filter((x) => x.cmd.includes('node server/index.js >'))) {
      expect(s.cmd, `${lab.id} ${s.id}`).toMatch(/trap 'kill \$pid/);
      expect(shownCommand(s.cmd)).toStartWith('(');
    }
  });
  // A browser copies the address with a slash at the end, and an editor on Windows ends the line with a carriage return. Each looks like an app that is asleep.
  test('project.env with a slash or a hidden character at the end is refused with a reason', () => {
    const run = (lab, step, text) => {
      const dir = mkdtempSync(join(tmpdir(), 'env-'));
      writeFileSync(join(dir, 'project.env'), text);
      const r = Bun.spawnSync(['bash', '-c', shownCommand(labs[lab].steps.find((s) => s.id === step).cmd.split('. ./project.env')[0])], { cwd: dir });
      rmSync(dir, { recursive: true });
      return `${r.exitCode} ${r.stdout}`;
    };
    const app = 'APP=https://job-tracker-ann.app.flisk.si', repo = 'REPO=ann/job-tracker';
    for (const bad of [`${app}/\n`, `${app}\r\n`, '']) expect(run('93-tracker-ship', 'address', bad)).toStartWith('3 project.env needs the line APP=');
    for (const bad of [`${repo}\r\n`, 'REPO=ann\n', '']) expect(run('92-tracker-one-app', 'public', bad)).toStartWith('3 project.env needs the line REPO=');
    expect(run('93-tracker-ship', 'address', `${repo}\n${app}\n`)).toBe('0 ');
    expect(run('92-tracker-one-app', 'public', `${repo}\n`)).toBe('0 ');
  });
  test('no command asks for the password', () => {
    for (const lab of mine) for (const s of lab.steps) expect(s.cmd, `${lab.id} ${s.id}`).not.toMatch(/\$APP_PASSWORD|\.env\b.*(?:cat|source)/);
  });
});

test('the course sends the learner to Platform, Ship and Analytics, and speaks about the work', () => {
  const texts = items.map((i) => (i.lab ? JSON.stringify(i.lab) : i.html)).join('\n');
  for (const host of ['platform.flisk.si', 'ship.flisk.si', 'analytics.flisk.si']) expect(texts).toContain(`https://${host}`);
  expect(texts).not.toMatch(/you are the test|tester|report a bug|\bbugs?\b|readme\.flisk\.si|citable\.flisk\.si/i);
});
