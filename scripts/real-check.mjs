// Presses every Run button of every lesson on a real Fleet computer, course by course, with the site's own command code.
// The browser tests use a local shell; this is the check that a provider's computer is what the lessons expect (docs/adr/0020).
//   FLEET_GRANT_FILE=<file> bun scripts/real-check.mjs [course ...]
// The file holds a grant token that a person approved with one click: https://fleet.flisk.si/SKILL.md. It costs a few cents.
import { readFileSync } from 'node:fs';
import { build } from './build.mjs';
import { endedIn, inLessonDir, lessonFolder } from '../src/labs.js';

const FLEET = process.env.FLEET_URL || 'https://fleet.flisk.si';
if (!process.env.FLEET_GRANT_FILE) { console.error('Set FLEET_GRANT_FILE. How to get a grant: https://fleet.flisk.si/SKILL.md'); process.exit(2); }
const grant = readFileSync(process.env.FLEET_GRANT_FILE, 'utf8').trim();
const only = process.argv.slice(2);
const plain = (html) => html.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');
const api = async (method, path, token, body) => {
  const res = await fetch(FLEET + path, { method, headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
  return { status: res.status, ...(await res.json().catch(() => ({}))) };
};
// What a learner does by hand between two commands: the file that the lesson shows, saved under the name of its Edit button.
const LANG = { js: 'js', mjs: 'js', html: 'html' };
const shown = (item, file) => new RegExp(String.raw`<code class="language-${LANG[file.split('.').pop()]}">([\s\S]*?)</code>`).exec(item.html)?.[1];
// These need something of the learner's own (a key), or say no on purpose.
const MAY_FAIL = [/^node index\.mjs/, /^flisk doctor/, /^flisk config verify/];

const failed = [];
let count = 0;
for (const course of build().courses.filter((c) => !only.length || only.includes(c.id))) {
  const lessons = course.chapters.flatMap((ch) => ch.items).filter((i) => i.computer === 'fleet');
  if (!lessons.some((l) => l.html.includes('<pre data-run>'))) continue;
  const key = await api('POST', '/v1/agent-keys', grant, { name: `real-check ${course.id}` });
  const pod = key.key ? await api('POST', '/v1/pods', key.key, {}) : key;
  if (!pod.id) throw new Error(`no computer for ${course.id}: ${pod.error}`);
  const at = `/v1/pods/${encodeURIComponent(pod.id)}`;
  try {
    for (const lesson of lessons) {
      for (const file of lesson.files) {
        const text = shown(lesson, file);
        if (!text) continue;
        const folder = (await api('POST', `${at}/run`, key.key, { command: lessonFolder(course.id) })).stdout.trim().split('\n').at(-1);
        const put = await api('PUT', `${at}/files`, key.key, { path: `${folder}/${file}`, content: plain(text) });
        if (put.status !== 200) failed.push(`${course.id}/${lesson.slug}: ${file} could not be written: ${put.error}`);
      }
      for (const [, html] of lesson.html.matchAll(/<pre data-run><code class="[^"]*">([\s\S]*?)<\/code>/g)) {
        const command = plain(html).trim(), t = Date.now();
        const r = await api('POST', `${at}/run`, key.key, { command: inLessonDir(course.id, command), timeout: 60 });
        const { stdout } = endedIn(r.stdout), ok = r.exitCode === 0 || (r.status === 200 && MAY_FAIL.some((m) => m.test(command)));
        count++;
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${pod.provider} ${course.id}/${lesson.slug}  ${command.split('\n')[0].slice(0, 70)}  (exit ${r.exitCode}, ${Date.now() - t} ms)`);
        if (!ok) failed.push(`${course.id}/${lesson.slug}: ${command.split('\n')[0]}\n      ${`${r.error || ''}${stdout}${r.stderr || ''}`.trim().slice(-400).replaceAll('\n', '\n      ')}`);
      }
    }
  } finally {
    await api('DELETE', at, key.key);
    await api('DELETE', `/v1/agent-keys/${key.id}`, key.key);
  }
}
console.log(`${count - failed.length} of ${count} commands passed`);
if (failed.length) { console.log(failed.map((f) => `- ${f}`).join('\n')); process.exitCode = 1; }
