// A learner's app and repository in memory, for the tests and the local run of "Check my app" (docs/adr/0022). `app` answers as Ship's
// Worker does for one address, and `github` answers for package.json. A test changes one answer at a time.
export const PACKAGE = { name: 'job-tracker', scripts: { start: 'node server.js' }, dependencies: { express: '^5.0.0', react: '^19.0.0' } };
export const pageWith = (host, tag = `<script defer data-domain="${host}" src="https://analytics.flisk.si/a.js"></script>`) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Job tracker</title>${tag}</head><body><div id="root"></div></body></html>`;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
// Ship's own page for an app that is being started: src/wake.js in flisk-sh/ship.
export const wakingPage = (name, title = `Waking ${name}`) => new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><title>${title}</title><body><h1>${title}</h1>`, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });

export function pretendApp({ code, answers = {} }) {
  const calls = [];
  return {
    calls,
    async fetch(request) {
      const { host, pathname } = new URL(request.url), key = `${request.method} ${pathname}`;
      calls.push({ key, host, headers: Object.fromEntries(request.headers), body: request.method === 'GET' ? '' : await request.text() });
      if (answers[key]) return answers[key](host);
      if (key === 'GET /') return new Response(pageWith(host), { headers: { 'content-type': 'text/html' } });
      if (key === 'GET /api/learn') return json({ code });
      if (key === 'GET /api/jobs') return json([{ company: 'Example Ltd', role: 'Developer' }]);
      if (key === 'POST /api/jobs') return json({ error: 'Send the password.' }, request.headers.get('authorization') ? 201 : 401);
      return new Response('Not found', { status: 404 });
    },
  };
}
