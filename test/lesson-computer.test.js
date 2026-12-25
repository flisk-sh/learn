// The Fleet computer beside a lesson (docs/adr/0020): which lessons have one, and that `cd` works in it.
import { afterAll, describe, expect, test } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../scripts/build.mjs';
import { handle } from '../src/index.js';
import { courseId, endedIn, inLessonDir, lessonFolder, NODE, safeFile, SETUP } from '../src/labs.js';
import { canRun, lessonComputer, needsOwn } from '../src/lesson-computer.js';
import { isSelfStep } from '../src/lab-steps.js';

const { pages, courses } = build();
const items = courses.flatMap((c) => c.chapters.flatMap((ch) => ch.items.map((item) => ({ course: c, item }))));
const lessons = items.filter(({ item }) => !item.lab).map(({ course, item }) => ({ course, item, html: pages.get(`/courses/${course.id}/${item.slug}`) }));
const PANEL = /<section class="box" data-computer data-state="off" aria-label="Your computer">/;

describe('which pages have a computer', () => {
  test('the terminal lesson has one, and its commands can be run', () => {
    const html = pages.get('/courses/first-code/the-terminal');
    expect(html).toMatch(PANEL);
    expect(html).toContain('data-lesson="first-code"');
    expect(html).toContain('<pre data-run><code class="language-bash">pwd');
  });
  test('every lesson with commands has one, or says that they are for your own computer', () => {
    for (const { course, item, html } of lessons.filter((l) => l.html.includes('class="language-bash"'))) {
      const name = `${course.id}/${item.slug}`;
      if (item.computer === 'fleet') expect(html, name).toMatch(PANEL);
      else expect(html, name).toContain('Run the commands of this lesson on your own computer.');
    }
  });
  test('every lab with a step for Fleet has one', () => {
    for (const { item } of items.filter((i) => i.item.lab)) expect(PANEL.test(pages.get(`/labs/${item.lab.id}`)), item.lab.id).toBe(!item.lab.steps.every(isSelfStep));
  });
  test('a file that a lesson names has an Edit button, and may be opened', () => {
    expect(pages.get('/courses/first-code/your-first-program')).toContain('data-file="price.js">Edit price.js');
    for (const { item } of lessons) for (const f of item.files) expect(safeFile(f), f).toBe(f);
  });
  test('no Run button on a command that can only fail there, or that has a gap to fill in', () => {
    for (const c of ['docker ps', 'tilt up', 'flisk up shop', 'flisk logs -s api', 'npx wrangler@4 dev', 'curl http://127.0.0.1:8787/hello', 'claude mcp add x']) expect(needsOwn(c), c).toBe(true);
    for (const c of ['pwd', 'flisk doctor', 'flisk up shop --dry-run', 'flisk upgrade', 'node price.js 4 2.5']) expect(canRun(c), c).toBe(true);
    for (const c of ['curl -H "Authorization: Bearer $FLEET_KEY" x', "echo 'KEY=paste-your-key-here' > .env", 'node gel.mjs --root /path/to/your/repo', 'flisk import . --dry-run']) expect([needsOwn(c), canRun(c)], c).toEqual([false, false]);
  });
  test('front matter takes own and nothing else', () => {
    const html = '<pre><code class="language-bash">ls\n</code></pre>';
    expect(lessonComputer(html).computer).toBe('fleet');
    expect(lessonComputer(html, { computer: 'own' })).toEqual({ html, computer: 'own', files: [] });
    expect(lessonComputer('<p>words</p>').computer).toBe('');
    expect(() => lessonComputer(html, { computer: 'cloud' })).toThrow('computer must be own');
  });
});

describe('a lesson\'s commands, in a real shell', () => {
  const homes = [];
  const machine = () => {
    const home = mkdtempSync(join(tmpdir(), 'lesson-')); homes.push(home);
    // Fleet runs a command with `sh -c`, from the home folder.
    return { home, sh: (command) => { const r = Bun.spawnSync(['sh', '-c', command], { cwd: home, env: { ...process.env, HOME: home } }); const { stdout, folder } = endedIn(r.stdout.toString()); return { code: r.exitCode, out: stdout.trim(), folder }; } };
  };
  afterAll(() => { for (const h of homes) rmSync(h, { recursive: true, force: true }); });

  test('cd is kept for the next command, also after a failure or an exit', () => {
    const { home, sh } = machine();
    expect(sh(inLessonDir('first-code', 'pwd')).out).toBe(`${home}/lessons/first-code`);
    sh(inLessonDir('first-code', 'mkdir my-first-tool'));
    sh(inLessonDir('first-code', 'cd my-first-tool'));
    expect(sh(inLessonDir('first-code', 'pwd')).out).toBe(`${home}/lessons/first-code/my-first-tool`);
    expect(sh(inLessonDir('first-code', 'cd ..; exit 3')).code).toBe(3);
    expect(sh(inLessonDir('first-code', 'pwd')).out).toBe(`${home}/lessons/first-code`);
    expect(sh(inLessonDir('first-code', 'cd nowhere')).code).not.toBe(0);
    expect(sh(inLessonDir('first-code', 'false')).code).toBe(1);
  });
  test('the prompt is told where a command ended, and the output does not show it', () => {
    const { sh } = machine();
    expect(sh(inLessonDir('first-code', 'mkdir a && cd a && echo hi'))).toEqual({ code: 0, out: 'hi', folder: '~/lessons/first-code/a' });
    expect(sh(inLessonDir('first-code', 'cd /; false'))).toEqual({ code: 1, out: '', folder: '/' });
    expect(endedIn('cut off after 60 seconds')).toEqual({ stdout: 'cut off after 60 seconds' });
    expect(endedIn(undefined)).toEqual({ stdout: '' });
  });
  test('a folder that was deleted does not lock the learner out, and two courses do not share one', () => {
    const { home, sh } = machine();
    sh(inLessonDir('first-code', 'mkdir gone && cd gone'));
    rmSync(`${home}/lessons/first-code/gone`, { recursive: true });
    expect(sh(inLessonDir('first-code', 'pwd')).out).toBe(`${home}/lessons/first-code`);
    expect(sh(inLessonDir('run', 'pwd')).out).toBe(`${home}/lessons/run`);
  });
  test('a file goes where the learner is, and the program there runs', () => {
    const { sh } = machine();
    sh(inLessonDir('first-code', 'mkdir my-first-tool && cd my-first-tool'));
    const [, program] = /```js\n([\s\S]*?)```/.exec(readFileSync(new URL('../content/lessons/start/your-first-program.md', import.meta.url), 'utf8'));
    writeFileSync(join(sh(lessonFolder('first-code')).out, 'price.js'), program);
    expect(sh(inLessonDir('first-code', 'node price.js 4 2.5')).out).toBe('Total: 10');
  });
  test('a computer whose Node is older than 20.9 gets a newer one before flisk, and the others do not', () => {
    for (const [version, exit] of [['18.20.8', 1], ['20.8.1', 1], ['20.9.0', 0], ['22.0.0', 0], ['24.1.0', 0]]) {
      const check = /node -e "([^"]+)"/.exec(NODE)[1].replace('process.versions.node', `'${version}'`);
      expect(Bun.spawnSync(['node', '-e', check]).exitCode, version).toBe(exit);
    }
    expect(inLessonDir('run', 'flisk doctor').indexOf('node@22')).toBeLessThan(inLessonDir('run', 'flisk doctor').indexOf('@flisk-sh/flisk'));
    expect(SETUP.indexOf('node@22')).toBeLessThan(SETUP.indexOf('@flisk-sh/flisk'));
    expect(inLessonDir('first-code', 'node --version')).not.toContain('install');
  });
  test('a first command does not wait for an install that it does not need', () => {
    expect(inLessonDir('first-code', 'pwd')).not.toContain('install');
    for (const c of ['curl https://platform.flisk.si/x', 'node tool.mjs build.flisk.si plan_app', 'npx @flisk-sh/pages']) expect(inLessonDir('platform', c), c).not.toContain('install -g');
    expect(inLessonDir('run', 'mkdir a && flisk project')).toContain('npm install -g');
    expect(inLessonDir('run', 'flisk doctor')).toContain('npm install -g @flisk-sh/flisk');
  });
});

describe('the routes, for a lesson', () => {
  const ORIGIN = 'https://learn.flisk.si';
  const key = async () => Buffer.from(await crypto.subtle.exportKey('pkcs8', (await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify'])).privateKey)).toString('base64url');
  const post = async (path, body, answer = { exitCode: 0, stdout: 'Welcome!\n/home/u/lessons/first-code/my-first-tool\n' }) => {
    const calls = [];
    const env = { PUBLIC_ORIGIN: ORIGIN, DEV_LOGIN: 'ada', SESSION_SECRET: 'test-secret', [`FS1_KEY_${'0'.repeat(12)}`]: await key() };
    const fetchImpl = async (url, init) => { calls.push({ method: init.method, body: init.body && JSON.parse(init.body) }); return Response.json(answer); };
    const res = await handle(new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ computer: 'pod-1', ...body }) }), env, { fetchImpl });
    return { status: res.status, calls };
  };
  test('a command runs in the folder of the course', async () => {
    const { status, calls } = await post('/api/run', { course: 'first-code', command: 'ls' });
    expect(status).toBe(200);
    expect(calls[0].body.command).toBe(inLessonDir('first-code', 'ls'));
  });
  test('a file is written where the learner is', async () => {
    const { calls } = await post('/api/file', { course: 'first-code', path: 'price.js', content: 'x' });
    expect(calls.at(-1)).toMatchObject({ method: 'PUT', body: { path: '/home/u/lessons/first-code/my-first-tool/price.js', content: 'x' } });
  });
  test('a file is saved in the folder that it was opened in, also after a cd', async () => {
    const { calls } = await post('/api/file', { course: 'first-code', path: 'index.html', content: 'x', folder: '/home/u/lessons/first-code' });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ method: 'PUT', body: { path: '/home/u/lessons/first-code/index.html' } });
    for (const folder of ['relative', '/a/../b', '/a\nb', 7]) expect((await post('/api/file', { course: 'first-code', path: 'a.js', content: 'x', folder })).calls.at(-1).body.path, String(folder)).toBe('/home/u/lessons/first-code/my-first-tool/a.js');
  });
  test('a course name cannot carry a command, and a lesson has nothing to check', async () => {
    for (const bad of ['a"; rm -rf ~', '../x', '$(id)', '', undefined]) {
      expect(courseId(bad), String(bad)).toBeNull();
      const { status, calls } = await post('/api/run', { course: bad, command: 'ls' });
      expect(status).toBe(404);
      expect(calls).toEqual([]);
    }
    expect((await post('/api/check', { course: 'first-code', step: 'x' })).status).toBe(404);
  });
});
