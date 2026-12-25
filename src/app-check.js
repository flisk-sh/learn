// "Check my app" (docs/adr/0022): Learn looks at the learner's own repository and live app, as any visitor could. It opens two
// addresses only: package.json of a repository of the signed-in person, and the address Ship gives that repository.
const TIMEOUT_MS = 10_000;
const PAGE_TIMEOUT_MS = 20_000; // the first answer of an app that has just started
const MAX_PAGE = 300_000;
const MAX_JSON = 200_000;
const AGENT = 'FliskLearn/1.0 (+https://learn.flisk.si)';

// The same name as Ship makes: slugFor() and HOST in flisk-sh/ship src/domain.js. Keep the two the same.
export function shipHost(owner, repo) {
  let s = `${repo}-${owner}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, ''); // after the first step no two hyphens stand together
  if (s.length < 3) s = `${s}-site`;
  return /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(s) ? `${s}.app.flisk.si` : null;
}
/** A repository name, without an owner: whose it is comes from the sign-in. The same rule as Ship's parseRepo(). */
export const repoName = (v) => (typeof v === 'string' && /^[A-Za-z0-9_][A-Za-z0-9._-]{0,99}$/.test(v.trim()) && !v.trim().endsWith('.git') ? v.trim() : null);

// At most `max` bytes as text. `cut` says that there was more.
async function readSome(res, max) {
  if (!res.body) return { text: '', cut: false };
  const reader = res.body.getReader(), dec = new TextDecoder();
  let text = '', size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return { text: text + dec.decode(), cut: false };
    size += value.length;
    text += dec.decode(value.subarray(0, Math.max(0, value.length - (size - max))), { stream: true });
    if (size > max) { await reader.cancel().catch(() => {}); return { text, cut: true }; }
  }
}
const json = (text) => { try { return JSON.parse(text); } catch { return undefined; } };
/** Is the Flisk Analytics tag for this very host in the page as it is sent? A tag inside an HTML comment does not count. */
export function hasAnalytics(html, host) {
  const live = html.split('<!--').map((part, i) => { const end = part.indexOf('-->'); return i === 0 ? part : end < 0 ? '' : part.slice(end + 3); }).join('');
  let other = null;
  // No "<" inside a tag: without that, a page of 300 KB full of "<script" takes more time than a free Worker has.
  for (const [tag] of live.matchAll(/<script\b[^<>]{0,1000}>/gi)) {
    if (!/\ssrc\s*=\s*["']?https:\/\/(analytics\.flisk\.si|flisk\.sh)\/a\.js(?=["'\s>?])/i.test(tag)) continue;
    const domain = /\sdata-domain\s*=\s*["']?([a-z0-9.-]{1,253})/i.exec(tag)?.[1].toLowerCase() ?? '';
    if (domain === host) return { found: true };
    other = domain;
  }
  return { found: false, other };
}

const TITLES = { repo: 'Your repository', app: 'Your app is live', code: 'Your own code', jobs: 'The list of jobs', lock: 'The password', analytics: 'Flisk Analytics' };
const line = (id, state, text) => ({ id, title: TITLES[id], state, text }); // state: ok, bad, wait (not the learner's fault) or skip

async function checkRepo(fetchImpl, login, repo) {
  const name = `github.com/${login}/${repo}`;
  try {
    const res = await fetchImpl(`https://raw.githubusercontent.com/${login}/${repo}/HEAD/package.json`, { redirect: 'manual', headers: { 'user-agent': AGENT }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (res.status === 404) return line('repo', 'bad', `There is no package.json at the top of ${name}. Check the name, that the repository is public, and that your work is pushed.`);
    if (res.status !== 200) return line('repo', 'wait', `GitHub answered ${res.status}. Try again in a few minutes.`);
    const { text, cut } = await readSome(res, MAX_JSON), pkg = cut ? undefined : json(text);
    if (!pkg || typeof pkg !== 'object') return line('repo', 'bad', `package.json in ${name} is not valid JSON.`);
    const old = 'GitHub can show the old file for 5 minutes after a push.';
    if (typeof (pkg.dependencies?.react ?? pkg.devDependencies?.react) !== 'string') return line('repo', 'bad', `package.json does not list react. Run "npm install react" and push. ${old}`);
    if (typeof pkg.scripts?.start !== 'string' || !pkg.scripts.start.trim()) return line('repo', 'bad', `package.json has no start script. Ship runs "npm start". ${old}`);
    return line('repo', 'ok', `${name} has React and a start script.`);
  } catch {
    return line('repo', 'wait', 'GitHub did not answer. Try again in a few minutes.');
  }
}

/**
 * Every line of the check. `ship` is the service binding to flisk-ship, which serves *.app.flisk.si: a Worker's fetch() to another host of
 * its own zone does not reach the Worker there. Returns { host, passed, checks }.
 */
export async function checkApp({ login, repo, code, ship, fetchImpl }) {
  const host = shipHost(login, repo), site = `https://${host}`;
  const ask = (path, { method = 'GET', headers = {}, body, max = MAX_JSON, ms = TIMEOUT_MS } = {}) => (async () => {
    const res = await ship.fetch(new Request(`${site}${path}`, { method, headers: { 'user-agent': AGENT, ...headers }, body, redirect: 'manual', signal: AbortSignal.timeout(ms) }));
    return { status: res.status, ...(await readSome(res, max)) };
  })().catch(() => null);

  // Ship wakes a sleeping app only for a person who opens the page (its ADR 0014). This is that person's own app and own press.
  const [first, page] = await Promise.all([
    checkRepo(fetchImpl, login, repo),
    ask('/', { headers: { accept: 'text/html', 'sec-fetch-mode': 'navigate' }, max: MAX_PAGE, ms: PAGE_TIMEOUT_MS }),
  ]);
  const notUp = appState(page, host);
  if (notUp) return { host, passed: false, checks: [first, notUp, ...['code', 'jobs', 'lock', 'analytics'].map((id) => line(id, 'skip', 'Checked when your app answers.'))] };

  const [learn, jobs, post] = await Promise.all([
    ask('/api/learn'), ask('/api/jobs'),
    // An empty body, so an app that forgets the password saves nothing because of us.
    ask('/api/jobs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }),
  ]);
  const checks = [first, line('app', 'ok', `${host} answers.`), checkCode(learn, code), checkJobs(jobs), checkLock(post), checkTag(page, host)];
  return { host, passed: checks.every((c) => c.state === 'ok'), checks };
}

const SILENT = 'did not answer in time. Try again in a minute.';
const answered = (r) => (r.status >= 300 && r.status < 400 ? 'sent us to another address, and it must answer itself' : `answered ${r.status}`);

function appState(page, host) {
  if (!page) return line('app', 'wait', `${host} did not answer in time. Open it in your browser, wait until you see your page, then check again.`);
  if (page.status === 503 && /<title>Waking [^<]{1,200}<\/title>/.test(page.text)) return line('app', 'wait', 'It is waking up. Ship stops an app that nobody uses, and starting it takes a few minutes. Try again in a minute.');
  if (page.status === 503 && /<title>[^<]{1,200} is asleep<\/title>/.test(page.text)) return line('app', 'wait', 'It is asleep, and has been woken as often as it may be in one day. Press Start in Ship, or try again tomorrow.');
  if (page.status === 404) return line('app', 'bad', `Nothing is online at ${host}. Deploy the repository in Ship, or press Start there. If Ship gave your app a different address, the name was taken: rename the repository on GitHub and deploy it again.`);
  if (page.status !== 200) return line('app', 'bad', `${host} ${answered(page)}. The front page must answer 200. The log in Ship says what went wrong.`);
  return null;
}
function checkCode(r, code) {
  if (!r) return line('code', 'wait', `GET /api/learn ${SILENT}`);
  if (r.status !== 200) return line('code', 'bad', `GET /api/learn ${answered(r)}. It must answer 200 with {"code": "…"}, the value of LEARN_CODE.`);
  const body = r.cut ? undefined : json(r.text);
  if (!body || typeof body !== 'object') return line('code', 'bad', 'GET /api/learn did not answer with JSON. Is the route above the one that serves your React page?');
  if (typeof body.code !== 'string' || !body.code.trim()) return line('code', 'bad', 'GET /api/learn has no code. Save LEARN_CODE in the Secrets tab in Ship, then deploy again.');
  if (body.code.trim() !== code) return line('code', 'bad', 'GET /api/learn answers with a different code. Copy yours from this page into the secret LEARN_CODE in Ship, then deploy again.');
  return line('code', 'ok', 'GET /api/learn answers with your code, so the app and its settings are yours.');
}
function checkJobs(r) {
  if (!r) return line('jobs', 'wait', `GET /api/jobs ${SILENT}`);
  if (r.status !== 200) return line('jobs', 'bad', `GET /api/jobs ${answered(r)}. It must answer 200 with a list.`);
  if (r.cut) return line('jobs', 'bad', 'GET /api/jobs answers with more than 200 KB. Send only the newest jobs.');
  if (!Array.isArray(json(r.text))) return line('jobs', 'bad', 'GET /api/jobs must answer with a JSON array, such as [].');
  return line('jobs', 'ok', 'GET /api/jobs answers with a list.');
}
function checkLock(r) {
  if (!r) return line('lock', 'wait', `POST /api/jobs ${SILENT}`);
  if (r.status !== 401) return line('lock', 'bad', `POST /api/jobs without the password ${answered(r)}. It must answer 401 before it reads anything else. If not, any visitor can change your list.`);
  return line('lock', 'ok', 'POST /api/jobs without the password answers 401.');
}
function checkTag(page, host) {
  const { found, other } = hasAnalytics(page.text, host);
  if (found) return line('analytics', 'ok', `The page has the Flisk Analytics tag for ${host}.`);
  if (other !== null) return line('analytics', 'bad', `The Flisk Analytics tag in your page is for ${other || 'no address'}. Its data-domain must be ${host}.`);
  return line('analytics', 'bad', `The page does not have the Flisk Analytics tag. Put it inside <head> in index.html, with data-domain="${host}", then deploy again.`);
}
