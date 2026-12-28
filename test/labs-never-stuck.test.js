// A learner is never stuck in a lab (docs/adr/0010): steps for the learner's own computer, hints after a failed check,
// and the commands of labs 01 and 02 that used to dead-end.
import { describe, expect, test } from 'bun:test';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../scripts/build.mjs';
import { labsData, runsOn } from '../scripts/labs-data.mjs';
import { handle } from '../src/index.js';
import { fliskSession } from '../src/flisk-session.js';
import { hintFor, isSelfStep, labById } from '../src/labs.js';

const { labs } = labsData();
const steps = Object.values(labs).flatMap((l) => l.steps.map((s) => ({ lab: l, step: s })));
const { pages } = build();

const bash = (cwd, command, env = {}) => Bun.spawnSync(['bash', '-c', command], { cwd, env: { ...process.env, ...env } });

describe('runs_on', () => {
  test('a step that needs Docker, Tilt, a GPU or a coding agent is for the learner\'s own computer', () => {
    // flisk doctor is exempt: it only reports, and passes when the report prints.
    const needs = /\bdocker\b|\bflisk up\b|\bclaude mcp\b|\btilt\b/;
    const loose = steps.filter(({ step }) => needs.test(step.cmd) && !isSelfStep(step)).map(({ lab, step }) => `${lab.id} ${step.id}`);
    expect(loose).toEqual([]);
  });
  test('a lab that calls a model with a key says where the key goes', () => {
    const raw = (id) => readFileSync(new URL(`../content/labs/${id}.yaml`, import.meta.url), 'utf8');
    for (const lab of Object.values(labs)) if (lab.needs.some((n) => /OpenRouter key/.test(n))) expect([lab.id, lab.env]).toEqual([lab.id, ['OPENROUTER_API_KEY', 'MODEL']]);
    expect(raw('11-chat-api')).toContain('env: [OPENROUTER_API_KEY, MODEL]');
  });
  test('a lab page offers Edit .env, and a template for it', () => {
    const html = pages.get('/labs/11-chat-api');
    expect(html).toContain('data-file=".env" data-template="OPENROUTER_API_KEY=\nMODEL=\n"');
  });
  test('an own step says so, can be copied, and has no Check button', () => {
    const html = pages.get('/labs/20-embeddings');
    const own = /<li class="c" data-step="db"[\s\S]*?<\/li>/.exec(html)[0];
    expect(own).toContain('Runs on your own computer, not on the one beside this lab.');
    expect(own).toContain('data-self="db"');
    expect(own).not.toContain('data-check');
    expect(own).toContain('class="codebox"');
    expect(html).toContain('data-check="embed"');
  });
  test('a lab that is all own steps hides the Fleet computer', () => {
    const html = pages.get('/labs/43-durable');
    expect(html).toContain('This lab runs on your own computer');
    expect(html).toMatch(/<section class="box" data-computer[^>]* hidden>/);
    expect(pages.get('/labs/01-installed')).not.toMatch(/<section class="box" data-computer[^>]* hidden>/);
  });
  test('a lab that needs earlier labs links them', () => {
    expect(pages.get('/labs/22-rag-evals')).toContain('data-requires="21-rag"');
    expect(pages.get('/labs/53-deploy')).toContain('data-requires="43-durable"');
  });
  test('an unknown runs_on is refused when the data is built', () => {
    expect(() => runsOn({ id: 'x' }, { id: 'y', runs_on: 'cloud' })).toThrow('runs_on must be one of fleet, own');
    expect(runsOn({ id: 'x', runs_on: 'own' }, { id: 'y' })).toBe('own');
    expect(runsOn({ id: 'x', runs_on: 'own' }, { id: 'y', runs_on: 'fleet' })).toBe('fleet');
  });
});

const KID = '202612210923';
const key = Buffer.from(await crypto.subtle.exportKey('pkcs8', (await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify'])).privateKey)).toString('base64url');
describe('the site never passes a step it did not run', () => {
  const env = { PUBLIC_ORIGIN: 'https://learn.flisk.si', SESSION_SECRET: 'test-secret', [`FS1_KEY_${KID}`]: key, FLEET_URL: 'https://fleet.test' };
  const cookie = async () => (await fliskSession({ slug: 'learn', days: 7 }).cookie(env, { login: 'ada', id: 7 }, Date.now())).split(';')[0];
  const check = async (lab, step, answer) => {
    const calls = [], limits = [];
    const fetchImpl = async (url, init) => { calls.push(`${init.method} ${new URL(url).pathname}`); limits.push(JSON.parse(init.body).timeout); return new Response(JSON.stringify(answer), { status: 200, headers: { 'content-type': 'application/json' } }); };
    const res = await handle(new Request('https://learn.flisk.si/api/check', { method: 'POST', headers: { origin: 'https://learn.flisk.si', cookie: await cookie(), 'content-type': 'application/json' }, body: JSON.stringify({ computer: 'pod-1', lab, step }) }), env, { fetchImpl, cache: undefined });
    return { status: res.status, body: await res.json(), calls, limits };
  };
  test('a step of a lab with a model may run for four minutes, any other for one', async () => {
    expect((await check('40-evals-judge', 'judge', { exitCode: 0, stdout: 'ok' })).limits).toEqual([240]);
    expect((await check('01-installed', 'version', { exitCode: 0, stdout: 'ok' })).limits).toEqual([60]);
    expect(pages.get('/labs/40-evals-judge')).toContain('one step can then take 4 minutes');
    expect(pages.get('/labs/01-installed')).toContain('for up to 60 seconds');
  });
  test('a check on an own step is refused, and nothing runs on the computer', async () => {
    const r = await check('20-embeddings', 'db', { exitCode: 0, stdout: 'ok' });
    expect(r.status).toBe(409);
    expect(r.body).toMatchObject({ own: true });
    expect(r.body.ok).toBeUndefined();
    expect(r.calls).toEqual([]);
  });
  test('a hand step is refused too', async () => {
    expect((await check('31-coding-agent-rules', 'plan', { exitCode: 0 })).status).toBe(409);
  });
  test('a failed check comes with what to do next', async () => {
    const r = await check('11-chat-api', 'key', { exitCode: 1, stdout: '', stderr: '' });
    expect(r.body.ok).toBe(false);
    expect(r.body.hints.join(' ')).toContain('Edit .env');
  });
  test('a machine-checked step still passes on exit 0 and has no hints', async () => {
    const r = await check('01-installed', 'version', { exitCode: 0, stdout: '1.4.61' });
    expect(r.body).toMatchObject({ ok: true, exitCode: 0 });
    expect(r.body.hints).toBeUndefined();
  });
});

test('no check hides the exit code of its command, so each one can fail', () => {
  // `redteam.py; echo "exit $?"` always ends well, and the step passed even when every attack worked.
  expect(steps.filter(({ step }) => /echo\s+"?exit \$\?/.test(step.cmd || '')).map(({ lab, step }) => `${lab.id} ${step.id}`)).toEqual([]);
});

describe('hints after a failed check', () => {
  const lab = (id) => labById(id);
  const hint = (id, step, result) => hintFor(lab(id), lab(id).steps.find((s) => s.id === step), result).join(' | ');
  test('a timeout says to press Check again', () => {
    expect(hint('10-local-model', 'pull', { exitCode: 124, output: '' })).toContain('press Check again');
    expect(hint('10-local-model', 'pull', { exitCode: 137, output: '' })).toContain('4 minutes');
    expect(hint('01-installed', 'version', { exitCode: 124, output: '' })).toContain('60 seconds');
    expect(hint('40-evals-judge', 'judge', { exitCode: 124, output: '', seconds: 120 })).toMatch(/2 minutes.*hosted model/);
  });
  test('a missing program names the labs to finish first', () => {
    expect(hint('22-rag-evals', 'measure', { exitCode: 127, output: 'uv: command not found' })).toContain('lab 21');
  });
  test('a missing key points at Edit .env', () => {
    expect(hint('13-tool-loop', 'schema', { exitCode: 1, output: 'KeyError: \'OPENROUTER_API_KEY\'' })).toContain('OPENROUTER_API_KEY=…');
  });
  test('a missing file points at the Edit button and, in a continued lab, at the cp command', () => {
    const text = hint('22-rag-evals', 'set', { exitCode: 1, output: 'wc: evalset.jsonl: No such file or directory' });
    expect(text).toContain('Press "Edit evalset.jsonl"');
    expect(text).toContain('cp command');
  });
  test('the step\'s own hint comes first, and an unknown failure still gets a next move', () => {
    expect(hint('01-installed', 'doctor', { exitCode: 1, output: '' }).startsWith('Nothing printed.')).toBe(true);
    expect(hint('52-gateway-policy', 'gate', { exitCode: 1, output: 'boom' })).toContain('press Check again');
  });
});

describe('lab 01 and lab 02 no longer dead-end', () => {
  const dir = mkdtempSync(join(tmpdir(), 'never-stuck-'));
  const bin = mkdtempSync(join(tmpdir(), 'never-stuck-bin-'));
  const fake = (name, body) => { writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`); chmodSync(join(bin, name), 0o755); };
  const PATH = `${bin}:${process.env.PATH}`;
  const cmd = (id, step) => labById(id).steps.find((s) => s.id === step).cmd;
  test('flisk doctor with missing Docker and Tilt prints its report, and the step passes', () => {
    fake('flisk', 'echo "✓ Host Ports"; echo "✗ Tilt CLI not found"; echo "✗ Docker CLI not found"; exit 1');
    const run = bash(dir, cmd('01-installed', 'doctor'), { PATH });
    expect(run.exitCode).toBe(0);
    expect(run.stdout.toString()).toContain('✗ Tilt CLI not found');
  });
  test('a doctor that prints nothing does not pass', () => {
    fake('flisk', 'exit 1');
    expect(bash(dir, cmd('01-installed', 'doctor'), { PATH }).exitCode).not.toBe(0);
  });
  test('the folder step can be run again and again', () => {
    for (let i = 0; i < 3; i += 1) expect(bash(dir, cmd('02-scaffold', 'folder'), { PATH }).exitCode).toBe(0);
    expect(bash(dir, cmd('02-scaffold', 'folder'), { PATH }).stdout.toString().trim().endsWith('my-app')).toBe(true);
  });
  test('the project step works in my-app, and a second run changes nothing', () => {
    fake('flisk', 'mkdir -p .flisk; echo created > package.json; echo "\\"name\\": \\"$4\\"" > .flisk/project.json');
    for (let i = 0; i < 2; i += 1) expect(bash(dir, cmd('02-scaffold', 'project'), { PATH }).exitCode).toBe(0);
    expect(bash(dir, 'ls my-app/.flisk >/dev/null').exitCode).toBe(0);
    rmSync(dir, { recursive: true }); rmSync(bin, { recursive: true });
  });
});

describe('the exam does not depend on lab progress', () => {
  test('the exam code and pages never read lab progress', () => {
    const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    for (const file of ['src/exam.js']) expect(read(file)).not.toMatch(/learn:(done|self)|labById|LAB_CARDS/);
    for (const path of ['/certification', '/exam', '/exam/foundations']) if (pages.has(path)) expect(pages.get(path)).not.toMatch(/data-progress|data-item=/);
  });
});
