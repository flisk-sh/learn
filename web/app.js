// Everything that depends on the visitor, on top of static pages: who is signed in, what is finished, the lab computer,
// the practice exam and questions to the docs. Progress stays in this browser.
void (async () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  // Only an https address or a page of this site becomes a link.
  const link = (href, text, cls) => { const a = el('a', cls, text); if (href.startsWith('https://') || href.startsWith('/')) a.href = href; return a; };
  // The site sets a readable cookie with the GitHub name next to the real, unreadable session cookie. It only draws the page;
  // the server checks the session on every action.
  const who = /(?:^|;\s*)learn_name=([A-Za-z0-9_-]{1,39})/.exec(document.cookie)?.[1] || '';
  const raw = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } },
  };
  // Each account has its own progress, files and answers in this browser. The account in use has them under the plain key, the
  // others under `<key>@<name>`. What a visitor did before the first sign-in goes to the account that signs in. After a sign-out
  // the progress of the last account stays on the page, as before.
  const own = (k) => /^learn:(done|self|read|files|computer|exam|certname|test:[a-z0-9-]+)$/.test(k);
  const owner = () => raw.get('learn:owner', '');
  if (who && owner() !== who) {
    const before = owner();
    let keys = [];
    try { keys = Object.keys(localStorage); } catch { /* private window */ }
    if (before) {
      // The old key goes first, because a nearly full browser has no room for both. When the new one does not fit, the old one comes back.
      const move = (from, to) => { const v = localStorage.getItem(from); localStorage.removeItem(from); try { localStorage.setItem(to, v); } catch { localStorage.setItem(from, v); } };
      for (const k of keys.filter(own)) move(k, `${k}@${before}`);
      for (const k of keys.filter((x) => x.endsWith(`@${who}`))) move(k, k.slice(0, -who.length - 1));
    }
    raw.set('learn:owner', who);
  }
  // A tab that was open before a switch keeps to the account it was opened with.
  const keyOf = (k) => (who && own(k) && ![who, ''].includes(owner()) ? `${k}@${who}` : k);
  const store = { get: (k, d) => raw.get(keyOf(k), d), set: (k, v) => raw.set(keyOf(k), v) };
  // The language of this page. What this file says in English is translated on the Ukrainian pages by web/uk.js (docs/adr/0023).
  const LANG = document.documentElement.lang || 'en';
  const LIMIT = 'Flisk has used its free requests for today, so computers, answers and sign-in are paused until 00:00 UTC. Courses and the practice exam still work.';
  // The server refuses an account that is not the one signed in now: this tab is from before a switch.
  const AS = who ? { 'x-flisk-account': who } : {};
  const post = async (path, body) => {
    const res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json', ...AS }, body: JSON.stringify(body) }).catch(() => null);
    if (!res) return { error: 'No connection. Try again.' };
    const data = await res.json().catch(() => ({ error: res.status === 429 ? LIMIT : 'The site sent an answer we could not read. Try again.' }));
    return { ...data, status: res.status };
  };

  // ---- who is signed in
  const account = $('[data-account]');
  if (who) {
    const name = el('span', '', who); name.dataset.fliskLogin = ''; name.translate = false;
    const out = el('form'); out.method = 'post'; out.action = '/auth/signout';
    const as = el('input'); as.type = 'hidden'; as.name = 'as'; as.value = who; out.append(as, el('button', '', 'Sign out'));
    const other = link('/auth/start?switch=1', 'Switch account'); other.dataset.switch = '';
    account.append(name, other, out);
    // The "Try it safely" box is for a signed-in learner: Platform needs the sign-in to start a practice session.
    for (const box of $$('[data-safe]')) box.hidden = false;
    for (const card of $$('[data-signcard]')) card.replaceChildren(el('h3', '', `Signed in as ${who}`), ...('noComputer' in card.dataset ? [] : [el('p', '', 'Open any lab, or a lesson with commands, to start your computer.')]));
  } else {
    const a = link('/auth/start', 'Sign in'); a.dataset.signin = ''; a.dataset.fliskEvent = 'sign_in'; account.append(a);
  }
  // Sign-in returns to /labs. Go back to the page the learner left.
  document.addEventListener('click', (e) => { if (e.target.closest('[data-signin],[data-switch]')) store.set('learn:back', location.pathname + (e.target.closest('#certificate') ? '#learn-code' : '')); });
  const back = store.get('learn:back', '');
  if (who && back) { store.set('learn:back', null); if (location.pathname === '/labs' && /^(\/uk)?\/(labs|courses|guides|exam)\/[a-z0-9/-]+(#learn-code)?$/.test(back)) location.replace(back); }

  // ---- progress: { lab id: [passed steps] } and [finished lessons]
  // learn:done holds the steps that a command checked. learn:self holds the steps that the learner says they did on their own
  // computer or checked by hand: the site did not check those, and shows them apart. See docs/adr/0010.
  const done = () => store.get('learn:done', {});
  const selfDone = () => store.get('learn:self', {});
  const marked = (lab) => new Set([...(done()[lab] || []), ...(selfDone()[lab] || [])]);
  const readSet = () => new Set(store.get('learn:read', []));
  // Finished steps from practice.flisk.si arrive in the # part of its redirect: #done=<lab>:<step>,<step>;<lab>:...
  const moved = new URLSearchParams(location.hash.slice(1)).get('done');
  if (moved) {
    // Nobody checked what a link says, so these count as marked by the learner.
    const checked = done(), d = selfDone();
    for (const part of moved.split(';')) {
      const [lab, steps = ''] = part.split(':');
      if (/^\d\d-[a-z0-9-]+$/.test(lab)) d[lab] = [...new Set([...(d[lab] || []), ...steps.split(',').filter((s) => /^[a-z0-9-]+$/.test(s) && !(checked[lab] || []).includes(s))])];
    }
    store.set('learn:self', d);
    history.replaceState(null, '', location.pathname);
  }
  const testPassed = (course) => store.get(`learn:test:${course}`, null)?.passed === true;
  const finished = (key) => {
    if (key.startsWith('test:')) return testPassed(key.slice(5)); const [, lab, steps] = key.split(':'); return lab ? marked(lab).size >= Number(steps) : readSet().has(key);
  };
  const paint = () => {
    for (const a of $$('[data-item]')) {
      a.dataset.done = finished(a.dataset.item) ? '1' : '';
      a.dataset.byself = a.dataset.item.startsWith('lab:') && (selfDone()[a.dataset.item.split(':')[1]] || []).length ? '1' : '';
    }
    for (const c of $$('[data-progress]')) {
      const keys = c.dataset.progress.split(' '), n = keys.filter(finished).length;
      $('.meter', c).hidden = $('[data-count]', c).hidden = !n;
      $('.meter i', c).style.width = `${Math.round((n / keys.length) * 100)}%`;
      $('[data-count]', c).textContent = n === keys.length ? 'Finished' : `${n} of ${keys.length} done`;
    }
    const go = $('[data-continue]'), items = $$('.items [data-item]');
    if (go && items.length && items.some((a) => a.dataset.done)) {
      const next = items.find((a) => !a.dataset.done);
      const test = next?.dataset.item.startsWith('test:'), certificate = !next && $('[data-certificate]');
      go.textContent = test ? 'Take the course test' : next ? 'Continue' : certificate ? 'See your certificate' : 'Start again';
      if (certificate) go.href = '#learn-code';
      if (go.dataset.fliskEvent) go.dataset.fliskEvent = go.dataset.fliskEvent.replace('.start', '.continue'); // not a new start
      if (next) go.href = next.getAttribute('href');
    }
    const end = $('[data-finished]');
    if (end) end.hidden = !items.length || items.some((a) => !a.dataset.done);
  };
  paint();
  // ---- the course outline beside a lesson or a lab. Where there is no room beside the text, a button opens it.
  const outline = $('[data-outline]');
  if (outline) {
    const aside = outline.closest('.toc'), current = $('[aria-current]', aside);
    outline.addEventListener('click', () => outline.setAttribute('aria-expanded', String(aside.toggleAttribute('data-open'))));
    // A long course: start at this page when it is below the fold of the outline.
    if (current && current.offsetTop + current.offsetHeight > aside.clientHeight) aside.scrollTop = current.offsetTop - aside.clientHeight / 2;
  }
  const finish = $('[data-finish]');
  if (finish) finish.addEventListener('click', () => { const r = readSet(); r.add(finish.dataset.finish); store.set('learn:read', [...r]); });

  // ---- copy buttons
  for (const pre of $$('.prose pre')) { const box = el('div', 'codebox'); pre.replaceWith(box); box.append(pre); }
  for (const box of $$('.codebox')) {
    const b = el('button', 'copy', 'Copy'); b.type = 'button';
    b.addEventListener('click', () => navigator.clipboard.writeText($('code', box).textContent).then(() => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1500); }));
    box.append(b);
  }

  // ---- the product map of the Flisk bar, served from this site
  const map = $('[data-map]');
  if (map && matchMedia('(min-width:821px)').matches) {
    const s = el('script'); s.src = '/assets/flisk-map.js';
    s.onload = () => window.fliskBarMap?.(map, { home: '', carry: (u) => u });
    document.head.append(s);
  }

  // ---- one lab, or one lesson with commands, on the learner's computer (docs/adr/0020)
  const page = $('[data-lab],[data-lesson]');
  if (page) {
    // `at` tells the server where a command runs. LAB is the name that this browser keeps files and steps under.
    const course = page.dataset.lesson, at = course ? { course } : { lab: page.dataset.lab }, LAB = course ? `course:${course}` : page.dataset.lab, what = course ? 'lesson' : 'lab';
    const panel = $('[data-computer]'), term = $('[data-term]', panel), editor = $('[data-editor]', panel);
    const say = (text, bad) => { const p = $('[data-say]', panel); p.textContent = text; p.dataset.bad = bad ? '1' : ''; };
    const screen = $('[data-screen]', panel), text = $('textarea', editor), tabTerm = $('[data-tab-term]', panel), tabFile = $('[data-tab-file]', panel), where = $('[data-folder]', panel), start = where.textContent;
    const print = (line, cls) => { term.append(el('span', cls || '', line)); screen.scrollTop = screen.scrollHeight; };
    let computer = store.get('learn:computer', null), file = null, folder, loaded = '';
    // The terminal and the editor share one place. Text that is not saved stays in the editor while the terminal shows.
    const show = (edit) => {
      editor.hidden = !edit; screen.hidden = edit; tabTerm.setAttribute('aria-pressed', String(!edit));
      let named = false;
      for (const b of $$('.tabs [data-file]', panel)) { const mine = b.dataset.file === file; named ||= mine; b.setAttribute('aria-pressed', String(edit && mine)); }
      tabFile.hidden = !file || named; tabFile.textContent = file || ''; tabFile.setAttribute('aria-pressed', String(edit));
    };
    const unsaved = () => file && text.value !== loaded;
    const mayLeave = () => !unsaved() || confirm(`${file} is not saved. Leave it?`);
    // What the learner saves in the editor also stays in this browser, because a computer stops after an hour and a project takes days.
    // Never a .env file: it holds keys.
    const kept = () => store.get('learn:files', {});
    // Not the files of a project that a command makes (data-made): put back before that command runs, they would stand in its way.
    const keep = (path, content) => {
      if (page.dataset.made !== undefined) return;
      if (/(^|\/)\.env[^/]*$/.test(path) || content.length > 100_000) return;
      const all = kept(); all[LAB] = { ...all[LAB], [path]: content }; store.set('learn:files', all);
    };
    // On a new computer: the files of the labs that this one continues go into the folder of the lab before, and all of them here.
    const putBack = async () => {
      const all = kept(), before = (page.dataset.history || '').split(' ').filter(Boolean);
      const earlier = Object.assign({}, ...before.map((id) => all[id] || {})), here = { ...earlier, ...all[LAB] };
      const jobs = [...(before.length ? Object.entries(earlier).map(([p, c]) => [before.at(-1), p, c]) : []), ...Object.entries(here).map(([p, c]) => [LAB, p, c])];
      if (!jobs.length) return;
      say('Putting your files back…');
      for (const [lab, path, content] of jobs) {
        const r = await post('/api/file', { computer, ...(lab === LAB ? at : { lab }), path, content });
        if (r.error) { if (!lost(r)) say(`${path} could not be put back: ${r.error}`, true); return; }
      }
      say(`Your ${Object.keys(here).length} saved file${Object.keys(here).length === 1 ? ' is' : 's are'} back on the new computer.`);
    };
    const passed = () => {
      const mine = done()[LAB] || [], own = selfDone()[LAB] || [];
      for (const li of $$('[data-step]')) {
        const id = li.dataset.step, byself = own.includes(id) && !mine.includes(id);
        li.dataset.done = mine.includes(id) || byself ? '1' : '';
        li.dataset.byself = byself ? '1' : '';
        const b = $('[data-self]', li), v = $('[data-verdict]', li);
        if (!b) continue;
        b.setAttribute('aria-pressed', own.includes(id) ? 'true' : 'false');
        b.textContent = own.includes(id) ? 'Done by you. Undo' : b.dataset.label;
        v.hidden = !own.includes(id); v.dataset.ok = 'self'; v.textContent = own.includes(id) ? 'Marked done by you. The site did not check this step.' : '';
      }
      paint();
    };
    // A failed check never takes back a step that a command passed before: it shows what to do next instead.
    const mark = (step, ok) => { if (!ok) return; const d = done(), set = new Set(d[LAB] || []); set.add(step); d[LAB] = [...set]; store.set('learn:done', d); passed(); };
    // Without a sign-in nothing can be checked here, so a learner on their own computer marks every step (docs/adr/0010).
    if (!who) for (const check of $$('[data-check]')) { const b = el('button', 'sm', 'I did this on my computer'); b.type = 'button'; b.dataset.self = check.dataset.check; check.after(b); }
    for (const b of $$('[data-self]')) b.dataset.label = b.textContent;
    for (const a of $$('[data-requires]')) if (!marked(a.dataset.requires).size) a.after(' (not started in this browser)');
    passed();
    const state = (s) => {
      panel.dataset.state = s; $('[data-state-text]', panel).textContent = s;
      $('[data-shell]', panel).hidden = $('[data-stop]', panel).hidden = s !== 'running';
      $('[data-hello]', panel).hidden = s === 'running'; $('[data-connect]', panel).hidden = true;
      const open = $('[data-open]', panel); open.hidden = s === 'running' || !who; open.disabled = s === 'starting'; open.textContent = s === 'starting' ? 'Starting…' : 'Open a computer';
      $('[data-signin]', panel).hidden = Boolean(who);
    };
    state(computer && who ? 'running' : 'off');
    // On a computer from earlier, a lesson's folder is known only after the first command: cd may have moved it.
    if (computer && who && course) where.textContent = '';
    if (!who) say(`Sign in to open a computer for this ${what}. You can also run the commands on your own.`);
    // A session that ended, or a computer that is gone, is said once and the panel goes back to its start.
    const lost = (r) => {
      if (r.gone) { computer = null; store.set('learn:computer', null); state('off'); say('The new computer stopped too. Look at your provider in Fleet, then open a computer again. Your saved files are kept.', true); return true; }
      if (r.signIn) {
        // The name in the header comes from a cookie of its own, which can outlive the session. Without this the page says both.
        document.cookie = 'learn_name=; Path=/; Secure; SameSite=Lax; Max-Age=0';
        const a = link('/auth/start', 'Sign in'); a.dataset.signin = ''; a.dataset.fliskEvent = 'sign_in'; account.replaceChildren(a);
        state('off'); $('[data-signin]', panel).hidden = false; $('[data-open]', panel).hidden = true; say('Your sign-in has ended. Sign in again to use the computer.', true); return true; }
      return false;
    };
    const open = async () => {
      if (!who) { say(`Sign in to open a computer for this ${what}.`, true); $('[data-signin]', panel).focus(); return null; }
      if (computer) return computer;
      state('starting'); say('');
      const r = await post('/api/computer', at);
      if (r.needProvider) { state('off'); $('[data-hello]', panel).hidden = true; $('[data-connect]', panel).hidden = false; $('[data-connect]', panel).key.focus({ preventScroll: true }); return null; }
      if (r.error) { state('off'); if (!lost(r)) say(r.error, true); return null; }
      computer = r.id; folder = undefined; store.set('learn:computer', computer);
      state('running'); say(''); show(false); where.textContent = start;
      $('[data-state-text]', panel).textContent = `running${r.provider ? ` on ${r.provider}` : ''}`;
      await putBack();
      return computer;
    };
    // A computer stops by itself, and the page cannot know before it asks. Then a new one opens, the saved files go back, and
    // the same thing is done again, once. `extra` is asked for again, because a new computer starts in the first folder.
    const send = async (path, extra) => {
      const r = await post(path, { computer, ...at, ...extra() });
      if (!r.gone) return r;
      computer = null; store.set('learn:computer', null);
      if (!(await open())) return { error: 'Your earlier computer had stopped, and a new one did not open yet.', waiting: true };
      print('Your earlier computer had stopped. This is a new one.\n', 'at');
      return post(path, { computer, ...at, ...extra() });
    };
    $('[data-open]', panel).addEventListener('click', open);
    $('[data-connect]', panel).addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.currentTarget, r = await post('/api/connect', { provider: f.provider.value, key: f.key.value });
      f.key.value = '';
      if (r.error) { if (!lost(r)) say(r.error, true); return; }
      await open();
    });
    $('[data-connect]', panel).provider.addEventListener('change', (e) => { const o = e.target.selectedOptions[0], a = $('[data-get-key]', panel); a.href = o.dataset.url; a.textContent = `Get a key from ${o.text.split(' · ')[0]}`; });
    $('[data-stop]', panel).addEventListener('click', async () => {
      const r = await post('/api/stop', { computer });
      if (r.error) { if (!lost(r)) say(r.error, true); return; }
      computer = null; store.set('learn:computer', null); state('off'); say('Computer stopped. Your passed steps are kept.');
    });
    const field = $('[data-line]', panel).command, past = [];
    let seen = 0;
    // Up and Down bring back earlier commands, as in any terminal.
    field.addEventListener('keydown', (e) => {
      const to = seen + (e.key === 'ArrowUp' ? -1 : 1);
      if (!['ArrowUp', 'ArrowDown'].includes(e.key) || to < 0 || to > past.length) return;
      e.preventDefault(); seen = to; field.value = past[to] || '';
    });
    // A click on the empty part of the screen goes to the prompt. A selection is left alone.
    screen.addEventListener('click', () => { if (!String(getSelection())) field.focus({ preventScroll: true }); });
    tabTerm.addEventListener('click', () => { show(false); field.focus({ preventScroll: true }); });
    tabFile.addEventListener('click', () => { show(true); text.focus({ preventScroll: true }); });
    text.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); $('[data-save]', editor).click(); } });
    text.addEventListener('input', () => { $('[data-editor-name]', editor).textContent = unsaved() ? `${file} (not saved)` : file; });
    const run = async (command) => {
      if (!command || !computer) return;
      if (field.disabled) { say('The command before this one is still running. Wait for it, then press Run again.', true); return; }
      show(false); field.disabled = true; panel.dataset.busy = '1'; past.push(command); seen = past.length;
      print(where.textContent, 'at'); print(` $ ${command}\n`, 'cmd');
      const r = await send('/api/run', () => ({ command }));
      if (r.error) print(`${r.error}\n`, 'bad');
      else { if (r.output) print(`${r.output}\n`); if (r.exitCode) print(r.exitCode === 124 ? 'The command ran out of time, so the computer stopped it (exit 124). Try it once more: a first run also downloads what it needs.\n' : r.exitCode === 127 ? '(exit 127: there is no such command. Look for a typing mistake)\n' : `(exit ${r.exitCode})\n`, 'bad'); if (r.folder) where.textContent = r.folder; }
      field.disabled = false; panel.dataset.busy = ''; if (!r.waiting) say(''); if (!lost(r) && computer) field.focus({ preventScroll: true });
    };
    $('[data-line]', panel).addEventListener('submit', async (e) => { e.preventDefault(); const command = field.value.trim(); if (field.disabled) return; field.value = ''; await run(command); });
    // A command in a lesson has a Run button next to Copy.
    for (const pre of $$('pre[data-run]')) {
      const b = el('button', 'copy run', 'Run'); b.type = 'button';
      b.addEventListener('click', async () => {
        b.disabled = true;
        const ready = await open();
        panel.scrollIntoView({ block: 'nearest' });
        if (ready) await run($('code', pre).textContent.trim());
        b.disabled = false;
      });
      pre.parentElement.append(b);
    }
    document.addEventListener('click', async (e) => {
      const fileBtn = e.target.closest('[data-file]'), check = e.target.closest('[data-check]'), self = e.target.closest('button[data-self]');
      const report = e.target.closest('[data-report]');
      if (report) {
        const box = report.closest('[data-product]'), id = report.dataset.of;
        for (const b of $$('button', box)) b.disabled = true;
        const r = await post('/api/report', { lab: LAB, step: id, answer: report.dataset.report });
        $('[data-reported]', box).textContent = r.error || `Fine, keep building: go on with the next step.${r.kept ? ' Flisk gets the product, the lab, the step, the button you pressed and the version of Learn, not your name or anything you typed.' : ''}`;
        if (r.error) for (const b of $$('button', box)) b.disabled = false;
        // A service that does not answer, or is not open to the learner, never stops the project.
        const d = selfDone();
        d[LAB] = [...new Set([...(d[LAB] || []), id])];
        store.set('learn:self', d); passed();
        return;
      }
      if (self) {
        const d = selfDone(), id = self.dataset.self, was = d[LAB] || [];
        d[LAB] = was.includes(id) ? was.filter((s) => s !== id) : [...was, id];
        store.set('learn:self', d); passed();
        return;
      }
      if (fileBtn) {
        if (!(await open())) return;
        // A step can name a folder ("interviews/"): the learner names the file in it, new or already there.
        const named = fileBtn.dataset.file, name = named.endsWith('/') ? (prompt(`Name of the file in ${named}`, 'one.md') || '').trim() : '';
        if (named.endsWith('/') && !name) return;
        const path = named + name;
        if (path === file && unsaved()) { show(true); text.focus({ preventScroll: true }); return; }
        if (!mayLeave()) return;
        const r = await send('/api/file', () => ({ path }));
        if (r.error) { if (!lost(r) && !r.waiting) say(r.error, true); return; }
        if (r.fresh && page.dataset.made !== undefined) { say('That file is not there yet. Run the first command of this lesson, and wait until it is finished.', true); return; }
        file = path; folder = r.folder; say('');
        // On a phone the step is far below the editor, so its task stands over the file.
        const step = fileBtn.closest('[data-step]'), task = $('[data-editor-task]', editor);
        task.hidden = !step; task.textContent = step ? $('h3', step).lastChild.textContent : '';
        $('[data-editor-name]', editor).textContent = file + (r.fresh ? ' (new file)' : '');
        text.value = r.content || (r.fresh ? fileBtn.dataset.template || '' : ''); loaded = text.value; show(true);
        text.focus({ preventScroll: true }); panel.scrollIntoView({ block: 'nearest' });
      }
      if (e.target.closest('[data-close]') && mayLeave()) { file = null; show(false); }
      if (e.target.closest('[data-save]') && file) {
        const content = text.value, r = await send('/api/file', () => ({ path: file, folder, content }));
        if (computer) show(true);
        if (r.error) { if (!lost(r) && !r.waiting) say(r.error, true); return; }
        loaded = content; $('[data-editor-name]', editor).textContent = `${file} (${unsaved() ? 'not saved' : 'saved'})`; print(`saved ${file}\n`, 'at'); keep(file, content);
      }
      if (check) {
        const li = check.closest('[data-step]'), out = $('[data-out]', li), verdict = $('[data-verdict]', li);
        if (!(await open())) { verdict.hidden = false; verdict.dataset.ok = '0'; verdict.textContent = who ? 'Open a computer first.' : 'Sign in first: the check runs on a computer that you open here. On your own computer, run the command and press "I did this".'; return; }
        check.disabled = true; out.hidden = false; out.textContent = 'Running the check on your computer…'; verdict.hidden = true;
        // A model on a small computer can take minutes. The seconds show that nothing hangs.
        const began = Date.now(), most = li.closest('[data-most]').dataset.most;
        const tick = setInterval(() => { const s = Math.round((Date.now() - began) / 1000); if (s >= 5) out.textContent = `Still running: ${s} seconds. This lab gives a step up to ${most}. Keep this page open.`; }, 1000);
        const r = await send('/api/check', () => ({ step: check.dataset.check }));
        clearInterval(tick); check.disabled = false;
        if (r.error) { out.textContent = r.error; lost(r); return; }
        out.textContent = `$ ${r.command}\n${r.output || '(no output)'}`;
        out.scrollTop = out.scrollHeight; // what the step asks for stands at the end
        verdict.hidden = false; verdict.dataset.ok = r.ok ? '1' : '0';
        verdict.textContent = r.ok ? 'Step passed.' : `Not yet (exit ${r.exitCode}). You pass when: ${r.expect}`;
        const hints = $('[data-hints]', li);
        hints.replaceChildren(...(r.ok ? [] : (r.hints || []).map((h) => el('li', '', h)))); hints.hidden = r.ok || !r.hints?.length;
        if (r.saved === false) verdict.textContent = 'Step passed, but we could not save it for your certificate. Press Check again.';
        for (const id of r.earned || []) if (PROJECTS[id]) verdict.append(' You have earned a certificate. ', link(`/courses/${id}#certificate`, `See your certificate: ${PROJECTS[id]}`));
        mark(check.dataset.check, r.ok);
      }
    });
  }

  // ---- both exams
  const button = (text, cls, act) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', act); return b; };
  const clockTo = (end) => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  // One bar for each area, and the courses for those below 70%. areas: [{ id, title, got, of }]
  const scoreCard = (areas) => {
    const list = el('div', 'c'), weak = areas.filter((d) => d.got / d.of < 0.7);
    for (const d of areas) {
      const row = el('div', 'row'), bar = el('div', 'bar'), fill = el('i', weak.includes(d) ? 'lo' : ''); fill.style.width = `${(d.got / d.of) * 100}%`; bar.append(fill);
      row.append(el('b', '', d.title), el('span', '', `${d.got} of ${d.of}`)); list.append(row, bar);
    }
    if (!weak.length) return [list];
    const box = el('div', 'c'), ul = el('ul'); box.style.marginTop = '16px'; ul.style.marginTop = '8px';
    for (const d of weak) {
      const li = el('li'); li.append(link(`/courses/${d.id}`, d.title));
      for (const b of d.book || []) li.append(' · ', link(b.href, `${b.label}, page ${b.page}`));
      ul.append(li);
    }
    box.append(el('h3', '', 'Study these next'), ul);
    return [list, box];
  };

  // ---- the badge panel (ADR 14, part 5; ADR 22). `a` is one passed exam, or one certificate for a project (then it has a `kind`). The
  // panel keeps its own state in `a.badge` and in `latest`, so "See all my results" never shows an older state than the one the person
  // just made.
  const latest = {};
  const names = {}; // the same for a name saved on this page
  const utcDay = (t, lang = LANG) => new Date(t).toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const utcMonth = (t) => new Date(t).toLocaleDateString(LANG, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const BADGES = 'https://badges.flisk.si';
  const outside = (href, text) => { const a = link(href, text); a.rel = 'noopener noreferrer'; a.target = '_blank'; a.append(el('span', 'vh', ' (opens in a new tab)')); return a; };
  const copyButton = (what, box, say) => button('Copy', 'sm', async () => {
    try { await navigator.clipboard.writeText(box.value); say(`${what} copied.`); } catch { say(`Your browser did not allow copying. Select the ${what.toLowerCase()} in the box and copy it by hand.`); }
  });
  const copyRow = (label, value, say, { rows = 0, edit = false } = {}) => {
    const row = el('div', 'bf'), id = `bf-${Math.random().toString(36).slice(2, 8)}`, name = el('label', '', label), box = el(rows ? 'textarea' : 'input');
    name.htmlFor = id; box.id = id; box.readOnly = !edit; box.value = value; if (rows) box.rows = rows;
    if (!edit) box.addEventListener('focus', () => box.select());
    const b = copyButton(label, box, say); b.setAttribute('aria-label', `Copy ${label.toLowerCase()}`);
    row.append(name, box, b);
    return row;
  };
  // A browser can read badges.flisk.si's answer: GitHub Pages sends `access-control-allow-origin: *`, also on a 404 (checked
  // 2026-12-23). So one HEAD request tells 200 (live) from 404 (not built yet). It goes to GitHub, not to this Worker, and runs
  // when the panel shows and when the person presses Check now: never on a timer.
  const isLive = async (code) => {
    const safe = /^[0-9A-HJKMNP-TV-Z]{12}$/.exec(code)?.[0];
    if (!safe) return 'unsure';
    try { const r = await fetch(`${BADGES}/learn/${encodeURIComponent(safe)}/`, { method: 'HEAD', cache: 'no-store', credentials: 'omit' }); return r.status === 200 ? 'live' : r.status === 404 ? 'waiting' : 'unsure'; } catch { return 'unsure'; }
  };
  // What the panel says about each kind.
  const PROJECTS = {
    'node-react': 'Node.js and React on Flisk',
    'first-code': 'First Program in JavaScript', run: 'Run an App with Flisk', platform: 'A Client Website on Flisk', sandboxes: 'Sandboxes for Agents', models: 'Working with AI Models', knowledge: 'Knowledge for AI Assistants', harness: 'The Agent Harness', reliable: 'Reliable AI Systems', deliver: 'AI for a Customer',
    agents: 'Agents, Computers and Models', publish: 'Publish and Get Found', change: 'Change Things Safely', identity: 'Sign-in and Connections', business: 'Flisk Business for Owners', docker: 'Docker Basics for Flisk', tilt: 'Tilt Basics for Flisk', cloudflare: 'Cloudflare Workers Basics', 'claude-projects': 'Working with Claude Projects',
  };
  const COURSE = 'https://learn.flisk.si/courses/';
  // The LinkedIn page that issues every certificate (docs/adr/0014). The id links the entry in a profile to that page, with its logo;
  // the name alone can be taken for another company called Flisk.
  const LINKEDIN_PAGE = { id: '147050572', name: 'flisk.si' };
  const aboutExam = (a) => ({
    word: 'certification', name: 'Flisk Foundations', entry: 'Flisk Foundations Certification',
    shows: () => [...(a.name ? [`the name on the certificate, ${a.name}`] : []), 'your GitHub name and number', 'the certification name, Flisk Foundations', `the date you passed, ${utcDay(a.started)}`, `the date it is valid until, ${utcDay(a.validUntil)}`, 'the certification code, a random 12-character code', 'the pass mark, 70%, and the words "open book, not supervised"'],
    never: 'Never your score, your answers or the questions.',
    posts: (url) => [
      ['Post in English', `I passed the exam for the Flisk Foundations Certification. The pass mark is 70%. It is open book, not supervised.\n\nMy certification: ${url}`, { rows: 5, edit: true, lang: 'en' }],
      ['Post in Ukrainian', `Іспит Flisk Foundations складено, сертифікацію отримано. Прохідний бал 70%. Можна користуватися матеріалами, без нагляду.\n\nМоя сертифікація: ${url}`, { rows: 5, edit: true, lang: 'uk' }],
    ],
  });
  const aboutProject = (a) => {
    const code = `https://github.com/${who || a.login}/${a.repo}`;
    return {
      word: 'certificate', name: PROJECTS[a.kind], entry: `Course: ${PROJECTS[a.kind]}`,
      shows: () => [...(a.name ? [`the name on the certificate, ${a.name}`] : []), 'your GitHub name and number', `the certificate name, ${PROJECTS[a.kind]}`, `the date your app passed, ${utcDay(a.started)}`, `your repository, ${a.repo}, and the address of your app, ${a.host}`, 'the certificate code, a random 12-character code', 'what we checked, and the words "not supervised"'],
      never: 'Never your password, your keys or the other settings of your app.',
      posts: (url) => [
        ['Post in English', `I built and deployed a job application tracker with Node.js and React. It has an API that takes changes only with a password, a React page, and analytics that I set up myself.\n\nThe code: ${code}\n\nI made it in a free course by flisk.si, an open-source project: ${COURSE}${a.kind}\nMy course certificate (Flisk Learn checked the live app): ${url}`, { rows: 10, edit: true }],
        ['Post in Ukrainian', `Мій новий проєкт: трекер відгуків на вакансії на Node.js і React. У ньому є API, який приймає зміни лише з паролем, сторінка на React і аналітика відвідувань, налаштована власноруч. Застосунок працює в інтернеті.\n\nКод: ${code}\n\nПроєкт зроблено в безкоштовному курсі flisk.si, це проєкт з відкритим кодом: ${COURSE}${a.kind}\nСертифікат курсу (Flisk Learn перевірив живий застосунок): ${url}`, { rows: 10, edit: true }],
      ],
    };
  };
  // A certificate for the labs of a course (docs/adr/0031).
  const aboutLabs = (a) => {
    const all = a.checked + a.own;
    return {
      word: 'certificate', name: PROJECTS[a.kind], entry: `Course: ${PROJECTS[a.kind]}`,
      shows: () => [...(a.name ? [`the name on the certificate, ${a.name}`] : []), 'your GitHub name and number', `the certificate name, ${PROJECTS[a.kind]}`, `the date your last lab step passed, ${utcDay(a.started)}`, `how many lab steps we checked, ${a.checked} of ${all}`, 'the certificate code, a random 12-character code', 'what we checked, and the words "not supervised"'],
      never: 'Never your files, your commands or your keys.',
      posts: (url) => [
        ['Post in English', `I passed the labs of a free course by flisk.si, an open-source project: ${PROJECTS[a.kind]}. A command checked ${a.checked} of the ${all} lab steps.\n\nThe course: ${COURSE}${a.kind}\nMy course certificate: ${url}`, { rows: 7, edit: true }],
        ['Post in Ukrainian', `Лаби безкоштовного курсу flisk.si пройдено: ${PROJECTS[a.kind]}. flisk.si це проєкт з відкритим кодом. Кроків лаб, перевірених командою: ${a.checked} з ${all}.\n\nКурс: ${COURSE}${a.kind}\nСертифікат курсу: ${url}`, { rows: 7, edit: true }],
      ],
    };
  };
  // A certificate for the test at the end of a course (docs/adr/0032). The number of right answers is on nothing that others see.
  const aboutTest = (a) => ({
    word: 'certificate', name: PROJECTS[a.kind], entry: `Course: ${PROJECTS[a.kind]}`,
    shows: () => [...(a.name ? [`the name on the certificate, ${a.name}`] : []), 'your GitHub name and number', `the certificate name, ${PROJECTS[a.kind]}`, `the date you passed the course test, ${utcDay(a.started)}`, `the pass mark, ${a.pass} of ${a.asked}`, 'the certificate code'],
    never: 'Never your answers, or how many were right.',
    posts: (url) => [
      ['Post in English', `I passed the test at the end of a free course by flisk.si, an open-source project: ${PROJECTS[a.kind]}.\n\nThe course: ${COURSE}${a.kind}\nMy course certificate: ${url}`, { rows: 6, edit: true, lang: 'en' }],
      ['Post in Ukrainian', `Тест безкоштовного курсу flisk.si складено: ${PROJECTS[a.kind]}. flisk.si це проєкт з відкритим кодом.\n\nКурс: ${COURSE}${a.kind}\nСертифікат курсу: ${url}`, { rows: 6, edit: true, lang: 'uk' }],
    ],
  });
  // The certificate itself: the sheet, the name on it, the print and the pictures are in web/certificate.js.
  const certificateBox = (a, url, shown) => {
    const parts = { preview: el('div'), form: el('div'), files: el('div'), note() {} };
    parts.preview.append(el('p', 'm', 'Drawing your certificate…'));
    import('/certificate.js').then((m) => {
      const made = m.certificateParts(a, { login: who || a.login, date: (lang) => utcDay(a.started, lang), until: (lang) => utcDay(a.validUntil, lang), url }, {
        lang: store.get('learn:certlang', LANG), chose: (lang) => store.set('learn:certlang', lang),
        save: (name) => post('/api/certificate/name', { course: a.kind || 'foundations', started: a.started, name }).then((r) => { if (!r.error) store.set('learn:certname', name || null); return r; }),
        suggest: store.get('learn:certname', ''),
        saved: () => { names[a.started] = a.name; shown(true); return a.badge.public ? 'Saved. Your public page shows it when it is built again, in a few hours.' : 'Saved.'; },
        tools: { el, button },
      });
      for (const k of ['preview', 'form', 'files']) parts[k].replaceChildren(made[k]);
      parts.note = made.note; shown();
    }).catch(() => { parts.preview.replaceChildren(el('p', '', 'The certificate did not load. Open this page again to try once more.')); });
    return parts;
  };
  const badgePanel = (a) => {
    const about = a.checked ? aboutLabs(a) : a.asked ? aboutTest(a) : a.kind ? aboutProject(a) : aboutExam(a);
    const box = el('div', 'bpanel'), status = el('p', 'm'), asOf = () => Date.now();
    box.setAttribute('aria-live', 'off');
    status.setAttribute('role', 'status');
    a.badge = latest[a.started] || a.badge || { code: null, public: false };
    if (Object.hasOwn(names, a.started)) a.name = names[a.started];
    const say = (t) => { status.textContent = t; };
    const alertLine = (t) => { const p = el('p', 'bad', t); p.setAttribute('role', 'alert'); return p; };
    const expired = () => Boolean(a.validUntil) && asOf() >= a.validUntil;
    let live = 'checking', focusTo = '', posts = null; // made once, so a post the person has edited stays
    let pic = null; // a pass from before badges gets its code, and with it this picture, when it is made public
    const toggle = async (e, makePublic) => {
      const b = e.currentTarget; b.disabled = true; say(`Making your ${about.word} ${makePublic ? 'public' : 'private'}…`);
      const r = await post(makePublic ? '/api/exam/publish' : '/api/exam/unpublish', { started: a.started });
      if (r.error || (r.public !== makePublic)) { b.disabled = false; say(''); box.querySelector('[data-berror]')?.remove(); const m = alertLine(r.error || 'That did not work. Try again.'); m.dataset.berror = ''; b.after(m); return; }
      a.badge = latest[a.started] = { code: r.code || a.badge.code, public: makePublic };
      live = 'checking'; focusTo = makePublic ? 'private' : 'public'; draw();
      if (makePublic) void check();
      else say(`Your ${about.word} is private. Its page says "withdrawn" when someone opens it. The old copy can stay for a few hours, sometimes longer.`);
    };
    const check = async () => {
      live = 'checking'; say('Checking whether your page is live…');
      live = await isLive(a.badge.code); draw(true);
      say(live === 'live' ? 'Your page is live.' : live === 'waiting' ? 'Your page is not there yet. It is built a few times a day.' : 'This browser could not check. Open the link to see.');
    };
    const draw = (keepFocus) => {
      const had = box.contains(document.activeElement) && document.activeElement.id;
      const code = a.badge.code, url = `${BADGES}/learn/${code}/`;
      if (code) pic ??= certificateBox(a, url, (stay) => draw(stay ?? true));
      const kids = [el('h3', '', `Your ${a.kind ? 'course certificate' : 'certification'}: ${about.name}`), ...(pic ? [pic.preview, pic.form] : [])];
      pic?.note(!a.badge.public ? 'The QR code and the web address on it do not work yet. They work after you press Make public and your page is built, which takes a few hours. So press Make public first if other people will check it.'
        : live === 'live' ? 'The QR code and the web address on it open your public page.' : 'The QR code and the web address on it work when your page is live. That takes a few hours. You can print it and download it now.');
      if (expired()) {
        kids.push(el('p', '', `This certification expired on ${utcDay(a.validUntil)}. An expired certification cannot be made public.`));
        if (a.badge.public) { kids.push(el('p', '', 'It is still public, and its page says "expired". You can take it down.'), button('Make private', 'sm', (e) => { void toggle(e, false); })); }
      } else if (!a.badge.public) {
        kids.push(el('p', '', a.kind ? 'Private. Only you can see it here.' : 'Private. Only you can see this result.'));
        const list = el('ul'); list.append(...about.shows().map((t) => el('li', '', t)));
        const head = el('p', '', 'If you press Make public, anyone with the link can see:'); head.style.marginBottom = '0';
        kids.push(head, list, el('p', 'm', `${about.never} You can make it private again at any time.`));
        const b = button('Make public', 'p', (e) => { void toggle(e, true); }); b.id = `pub-${a.started}`; kids.push(b, ...(pic ? [pic.files] : []));
      } else {
        kids.push(el('p', '', `Public. Anyone with this address can see the ${about.word} page:`));
        const p = el('p'); p.style.overflowWrap = 'anywhere'; p.append(outside(url, url)); kids.push(p);
        const off = button('Make private', '', (e) => { void toggle(e, false); }); off.id = `priv-${a.started}`; kids.push(off);
        const wait = el('div');
        if (live === 'live') wait.append(el('p', '', 'Your page is live.'));
        else if (live === 'checking') wait.append(el('p', 'm', 'Checking whether your page is live…'));
        else {
          wait.append(el('p', '', live === 'waiting' ? 'Your page is being published. This takes a few hours, sometimes longer.' : 'Your page may still be being published. This takes a few hours, sometimes longer.'));
          const row = el('div', 'row left'); row.append(outside(url, 'Try your page'), (() => { const c = button('Check now', 'sm', () => { void check(); }); c.id = `chk-${a.started}`; return c; })());
          wait.append(row, el('p', 'm', `You can close this page and come back later: your link stays the same. Check now asks GitHub, where the page is hosted, and not Flisk. GitHub can answer from a cache, so a "not yet" can be a few minutes old. This page checks when you open it and when you make the ${about.word} public. After that, press Check now.`));
        }
        kids.push(wait, ...(pic ? [pic.files] : []));
        const share = el('div', 'bshare'), on = new Date(a.started), end = a.validUntil && new Date(a.validUntil);
        const add = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(about.entry)}&organizationId=${LINKEDIN_PAGE.id}&issueYear=${on.getUTCFullYear()}&issueMonth=${on.getUTCMonth() + 1}${end ? `&expirationYear=${end.getUTCFullYear()}&expirationMonth=${end.getUTCMonth() + 1}` : ''}&certUrl=${encodeURIComponent(url)}&certId=${code}`;
        const addLink = outside(add, 'Add to LinkedIn profile'); addLink.className = 'b p'; addLink.id = `add-${a.started}`;
        share.append(el('h4', '', 'Add it to your LinkedIn profile'), addLink,
          el('p', 'm', `LinkedIn may open an empty form and ignore what we send. If it does, copy each field below into the form. For the issuing organization, pick flisk.si in the list that LinkedIn shows. Dates are in UTC, as on the public page, and LinkedIn asks for month and year.${end ? '' : ' This certificate has no expiration date, so leave that field empty.'}`));
        for (const [l, v] of [['Name', about.entry], ['Issuing organization', LINKEDIN_PAGE.name], ['Issue date', utcMonth(a.started)], ...(end ? [['Expiration date', utcMonth(a.validUntil)]] : []), ['Credential ID', code], ['Credential URL', url]]) share.append(copyRow(l, v, say));
        const postLink = outside(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, 'Post on LinkedIn'); postLink.className = 'b';
        share.append(el('h4', '', 'Post about it on LinkedIn'), postLink,
          el('p', 'm', pic ? `${live === 'live' ? 'The button shows a preview without your name.' : 'The button needs your page to be live.'} To show your own certificate${live === 'live' ? '' : ' now'}, start a post on LinkedIn, add the picture above and paste one of these texts, in your own words.${live === 'live' ? '' : ' The link in it opens when your page is live.'}`
            : live === 'live' ? 'LinkedIn takes only the address from the link. Copy this text to write your post:' : 'Wait until your page is live before you post, or LinkedIn shows no preview. LinkedIn takes only the address from the link. Copy this text to write your post:'),
          ...(posts ??= about.posts(url).map(([l, v, how]) => copyRow(l, v, say, how))));
        kids.push(share);
      }
      kids.push(status);
      box.replaceChildren(...kids);
      const target = keepFocus && had ? (document.getElementById(had) ? had : `priv-${a.started}`) : focusTo === 'private' ? `priv-${a.started}` : focusTo === 'public' ? `pub-${a.started}` : '';
      if (target) document.getElementById(target)?.focus(); else if (focusTo === 'public') box.querySelector('button')?.focus();
      focusTo = '';
    };
    draw();
    if (a.badge.public && !expired()) void check();
    return box;
  };

  // ---- the real exam: the server picks the questions, keeps the time of the start, and grades. Answers wait in this browser until
  // they are sent, so a closed page or a lost connection loses nothing.
  const real = $('[data-foundations]');
  if (real) {
    const intro = [...real.childNodes], state = $('[data-exam-state]', real), sample = $('[data-badge-sample]', real), KEY = 'learn:exam';
    const AREAS = { run: 'Run an app locally', agents: 'Agents, computers and models', publish: 'Publish and get found', change: 'Change things safely', identity: 'Sign-in and connections' };
    const day = (t) => new Date(t).toLocaleDateString(LANG, { day: 'numeric', month: 'long', year: 'numeric' });
    const moment = (t) => new Date(t).toLocaleString(LANG, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    let open = null, mine = null, tick, sending = false;
    const load = async () => {
      const res = await fetch('/api/exam', { headers: AS }).catch(() => null);
      if (!res) return { error: 'No connection. Open this page again when you are online.' };
      return res.json().catch(() => ({ error: res.status === 429 ? LIMIT : 'The site sent an answer we could not read. Try again.' }));
    };
    const line = (text) => { const p = el('p', '', text); p.setAttribute('role', 'status'); return p; };
    const home = (data, note) => {
      clearInterval(tick);
      const out = note ? [line(note)] : [];
      if (data.signIn) { const a = link(real.dataset.signinHref, 'Sign in with GitHub to start', 'b p'); a.dataset.signin = ''; a.dataset.fliskEvent = 'sign_in'; out.push(a); }
      else if (data.error && !data.attempts) out.push(line(data.error));
      else if (data.nextAt) out.push(line(`You can start your next exam on ${moment(data.nextAt)}.`));
      else out.push(button('Start the exam', 'p', start));
      const projects = data.certificates || [], steps = data.steps?.length || 0, tests = Object.keys(data.tests || {}).length;
      if (data.attempts?.length || projects.length || steps || tests) {
        const box = el('div', 'c'); box.style.marginTop = '24px'; box.append(el('h2', '', 'Your results'));
        for (const a of [...(data.attempts || [])].reverse()) {
          const row = el('div', 'row'); row.append(el('b', '', a.passed ? 'Passed' : 'Not passed'), el('span', '', `${a.right} of ${a.of} · ${day(a.started)}${a.validUntil ? ` · valid until ${day(a.validUntil)}` : ''}`)); box.append(row);
          if (a.passed && a.validUntil) box.append(badgePanel(a));
        }
        for (const c of projects) {
          const row = el('div', 'row'), course = link(`/courses/${c.kind}`, PROJECTS[c.kind]); course.style.fontWeight = '700';
          row.append(course, el('span', '', `${c.checked ? 'Your labs' : c.asked ? 'Your course test' : 'Your app'} passed on ${utcDay(c.started)}`)); box.append(row, badgePanel(c));
        }
        if (steps) { const row = el('div', 'row'); row.append(el('b', '', 'Lab steps that we saw pass'), el('span', '', String(steps))); box.append(row); }
        const del = button('Delete my results', 'sm', async () => {
          if (!confirm(projects.length || steps || tests ? 'Delete all your exam results, your certificates, and the lab steps and course tests that count for them? This cannot be undone.' : 'Delete all your exam results? This cannot be undone.')) return;
          del.disabled = true;
          const r = await post('/api/exam/delete', {});
          // A failed delete deletes nothing: the results and this button stay, and the error shows next to the button.
          if (r.error || r.status !== 200) {
            del.disabled = false; $('[data-delete-error]', box)?.remove();
            const m = el('p', 'bad', `Your results were not deleted. ${r.error || 'Try again.'}`); m.setAttribute('role', 'alert'); m.dataset.deleteError = ''; del.after(m);
            return;
          }
          for (const k of Object.keys(latest)) delete latest[k];
          home(r, 'Your results are deleted.');
        });
        del.style.marginTop = '12px'; box.append(del); out.push(box);
      }
      // The sample is for who has no badge yet. A person who passed sees the real one above.
      sample?.toggleAttribute('hidden', (data.attempts || []).some((a) => a.passed));
      state.replaceChildren(...out); real.replaceChildren(...intro);
    };
    const start = async (e) => {
      e.target.disabled = true;
      const r = await post('/api/exam/start', {});
      if (r.open) take(r.open); else home(r, r.attempts ? r.error : '');
    };
    const keep = () => store.set(KEY, mine);
    const left = () => open.questions.flatMap((q, i) => ((mine.pick[i] || []).length === q.answers ? [] : [i]));
    const take = (exam) => {
      open = exam;
      const kept = store.get(KEY, null);
      // Another browser, or cleared storage: the answers are not here. Never send empty ones by ourselves.
      // The start time goes into storage as a number, whatever the answer holds.
      const started = Number(open.started);
      const here = kept?.started === started;
      // Only what this exam knows is taken back from storage: a question number, and options each question has.
      const pickOf = (q, i) => { const p = here ? kept.pick?.[i] : null; return Array.isArray(p) ? q.options.flatMap((_, k) => (p.includes(k) ? [k] : [])) : []; };
      const at = here ? Math.trunc(Number(kept.i)) || 0 : 0;
      mine = { started, i: Math.min(Math.max(at, 0), open.questions.length), pick: open.questions.map(pickOf) };
      clearInterval(tick);
      if (Date.now() >= open.endsAt) { if (here) void send(); else timeUp('The time is over, and your answers are not in this browser. Open this page in the browser where you started, and they are sent from there.', 'Finish without answers'); return; }
      keep();
      tick = setInterval(() => { if (Date.now() >= open.endsAt) void send(); else if ($('#clock')) $('#clock').textContent = clockTo(open.endsAt); }, 1000);
      if (mine.i >= open.questions.length) overview(); else ask();
    };
    const top = (text) => { const row = el('div', 'row m'), c = el('b', '', clockTo(open.endsAt)); c.id = 'clock'; row.append(el('span', '', text), c); return row; };
    const show = (title, ...rest) => { title.tabIndex = -1; title.style.outline = '0'; real.replaceChildren(...rest); scrollTo(0, 0); title.focus({ preventScroll: true }); };
    const go = (i) => { mine.i = i; keep(); if (i >= open.questions.length) overview(); else ask(); };
    const ask = () => {
      const n = mine.i, q = open.questions[n], title = el('h2', '', q.q), group = el('div');
      title.id = 'question'; title.style.cssText = 'font-size:24px;line-height:1.35;margin:16px 0';
      group.setAttribute('role', q.answers > 1 ? 'group' : 'radiogroup'); group.setAttribute('aria-labelledby', 'question');
      q.options.forEach((text, i) => {
        const label = el('label', 'opt'), input = el('input');
        input.type = q.answers > 1 ? 'checkbox' : 'radio'; input.name = 'o'; input.checked = (mine.pick[n] || []).includes(i);
        input.addEventListener('change', () => { mine.pick[n] = $$('input', group).flatMap((x, k) => (x.checked ? [k] : [])); keep(); });
        label.append(input, el('span', '', text)); group.append(label);
      });
      const prev = button('Back', '', () => go(n - 1)); prev.disabled = !n;
      const nav = el('div', 'row'); nav.append(prev, button(n === open.questions.length - 1 ? 'Review and send' : 'Next', 'p', () => go(n + 1)));
      const jump = el('p', 'm'); jump.style.marginTop = '24px'; jump.append(button('See all questions', 'sm', () => go(open.questions.length)));
      show(title, top(`Question ${n + 1} of ${open.questions.length} · ${AREAS[q.domain]}`), title, group, nav, jump);
    };
    const overview = () => {
      const missing = left(), title = el('h2', '', missing.length ? `${missing.length} of ${open.questions.length} questions are not finished` : 'You answered every question');
      const list = el('div', 'numbers');
      open.questions.forEach((_, i) => { const b = button(String(i + 1), missing.includes(i) ? 'sm' : 'sm p', () => go(i)); b.setAttribute('aria-label', `Question ${i + 1}, ${missing.includes(i) ? 'not finished' : 'answered'}`); list.append(b); });
      const nav = el('div', 'row left'); nav.append(button('Send my answers', 'p', () => { if (!left().length || confirm('Some questions are not finished. Send anyway?')) void send(); }));
      show(title, top('Review'), title, el('p', '', 'Open a question to change it. After you send, you cannot change an answer.'), list, nav);
    };
    const timeUp = (text, again) => {
      clearInterval(tick);
      const title = el('h2', '', 'Your answers are not sent yet'), nav = el('div', 'row left'); nav.append(button(again, 'p', () => { void send(); }));
      show(title, title, line(text), nav);
    };
    const send = async () => {
      if (sending) return;
      sending = true; clearInterval(tick);
      const r = await post('/api/exam/finish', { started: open.started, answers: open.questions.map((_, i) => mine.pick[i] || []) });
      sending = false;
      if (r.result) { store.set(KEY, null); return result(r); }
      if (r.status === 410) { store.set(KEY, null); return home(r, r.error); }
      return timeUp(`${r.error} Your answers are kept in this browser. Send them before ${moment(open.sendBy)}.`, 'Send again');
    };
    const result = async (r) => {
      const books = await fetch('/exam.json').then((x) => x.json()).then((j) => Object.fromEntries(j.domains.map((d) => [d.id, d.book]))).catch(() => ({}));
      const { result: a } = r, title = el('h1', '', a.passed ? 'You passed' : 'Not passed yet');
      const head = el('p', '', `${a.right} of ${a.of} right. The pass mark is 28.${a.passed ? ` Your result is valid until ${day(a.validUntil)}. The exam is open book, and nobody watches it.` : ''}`);
      const areas = Object.entries(a.areas).map(([id, [got, of]]) => ({ id, title: AREAS[id], got, of, book: books[id] }));
      const nav = el('div', 'row left'); nav.style.margin = '24px 0 40px'; nav.append(button('See all my results', '', () => { home(r); scrollTo(0, 0); }));
      show(title, title, head, ...scoreCard(areas), ...(a.passed ? [(() => { const c = el('div', 'c'); c.style.marginTop = '16px'; c.append(badgePanel(a)); return c; })()] : []), nav);
    };
    const now = who ? await load() : { signIn: true };
    if (now.open) take(now.open); else home(now);
  }

  // ---- the badges of the course certificates on the exam page (docs/adr/0030). Each card says everything in words too.
  const badges = $$('[data-badge]');
  if (badges.length) import('/certificate.js').then((m) => badges.forEach((box) => { box.innerHTML = m.kindBadge(box.dataset.badge, LANG); })).catch(() => {});

  // ---- the sample certificate on a course page (docs/adr/0022). Without it the page still says everything, so a failed load shows nothing.
  const samples = $$('[data-sample]');
  let drawn; // done when the samples have their place, so nothing above the panel moves any more
  if (samples.length) {
    drawn = import('/certificate.js').then((m) => samples.forEach((box, i) => {
      $('[role=img]', box).innerHTML = m.sampleSheet(box.dataset.sample, { ...(box.dataset.checked && { work: 'labs', checked: Number(box.dataset.checked), own: Number(box.dataset.own) }), ...(box.dataset.asked && { work: 'test', asked: Number(box.dataset.asked), pass: Number(box.dataset.pass) }), lang: LANG, date: utcDay(Date.now()), until: utcDay(Date.now() + 365 * 86_400_000), url: `https://learn.flisk.si/${box.dataset.sample === 'foundations' ? 'certification' : `courses/${box.dataset.sample}`}`, id: `sample${i}` });
      box.hidden = false;
    })).catch(() => {});
  }

  // ---- "Check my app" on a course page (ADR 22). Asked for only when the panel comes into view, so reading the course costs no request.
  const cert = $('[data-certificate]');
  if (cert) {
    const state = $('[data-certificate-state]', cert), kind = cert.dataset.certificate;
    const lessonList = (slugs) => {
      const ul = el('ul');
      for (const slug of slugs) { const li = el('li'); li.append(link(`/courses/${kind}/${slug}`, $(`[data-item="${kind}/${CSS.escape(slug)}"] b`)?.textContent || slug)); ul.append(li); }
      return ul;
    };
    const earned = (c, checks, result) => {
      $('[data-sample]', cert)?.remove(); // the real one takes its place
      const title = el('h3', '', checks?.length ? 'Your app passed every check' : 'You have this certificate'); title.tabIndex = -1;
      const more = el('p', 'm', 'It is also with your results on the '); more.append(link('/exam/foundations', 'exam page'), '. Delete my results there deletes it too.');
      state.replaceChildren(title, ...(checks?.length ? [list(checks)] : []), ...(result ? score(result) : []), badgePanel(c), more);
      if (c.asked && !testPassed(kind)) { store.set(`learn:test:${kind}`, { passed: true }); paint(); }
      if (checks) title.focus({ preventScroll: true });
    };
    // How many were right is said here, once. It is not on the certificate, and it is not kept.
    const score = ({ right, of, lessons, missed = [] }) => [el('p', '', `${right} of ${of} right.`), ...(missed.length ? [el('p', '', 'These questions were not right:'), missedList(missed)] : []), ...(lessons.length ? [el('p', '', 'What you missed is in these lessons:'), lessonList(lessons)] : [])];
    const missedList = (questions) => { const ul = el('ul'); for (const q of questions) { const li = el('li', '', q); li.lang = 'en'; ul.append(li); } return ul; };
    const MARK = { ok: 'Done', bad: 'To fix', wait: 'Wait', skip: 'Not yet' };
    const list = (checks) => {
      const ul = el('ul', 'checks');
      for (const c of checks) { const li = el('li'), text = el('div'); li.dataset.state = c.state; text.append(el('b', '', c.title), el('p', '', c.text)); li.append(el('span', 'mark', MARK[c.state] || c.state), text); ul.append(li); }
      return ul;
    };
    const ready = (me) => {
      const say = el('p', 'm'), out = el('div'), form = el('form', 'cform'), input = el('input'), go = el('button', 'p', 'Check my app');
      go.dataset.fliskEvent = `${kind}.check`; // Flisk Analytics counts the press, without the name or the repository
      say.setAttribute('role', 'status');
      const name = el('label', '', 'Your repository on GitHub'), field = el('span', 'crepo');
      input.name = 'repo'; input.id = 'certificate-repo'; name.htmlFor = input.id; input.value = cert.dataset.repo; input.required = true; input.maxLength = 100;
      input.autocomplete = 'off'; input.spellcheck = false; input.autocapitalize = 'off';
      field.append(el('span', '', `${me.login}/`), input); form.append(name, field, go);
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); go.disabled = true; out.replaceChildren(); say.textContent = 'Checking your app. This can take 30 seconds…';
        const r = await post('/api/certificate/check', { course: kind, repo: input.value.trim() });
        go.disabled = false;
        if (r.certificate) { window.flisk?.(`${kind}.passed`); earned(r.certificate, r.checks); return; }
        if (r.checks) out.append(list(r.checks));
        const good = (r.checks || []).filter((c) => c.state === 'ok').length;
        say.textContent = r.error ? `${r.error}${r.nextAt ? ` You can check again at ${new Date(r.nextAt).toLocaleTimeString(LANG, { hour: '2-digit', minute: '2-digit' })}.` : ''}`
          : `${good} of ${r.checks.length} done. You can check ${r.left} more time${r.left === 1 ? '' : 's'} this hour.`;
      });
      state.replaceChildren(el('h3', '', '1. Save your code in Ship'), el('p', '', 'Add it in the Secrets tab of your project as LEARN_CODE. It shows that the app and its settings are yours. It is not a password: your app shows it to everyone, and it works only for you.'),
        copyRow('LEARN_CODE', me.code, (t) => { say.textContent = t; }), el('h3', '', '2. Check your live app'), form, say, out);
    };
    // The labs of the course, with what the server saw (docs/adr/0031).
    const labsReady = (me) => {
      const ul = el('ul', 'checks'), all = me.labs.every((l) => l.passed >= l.of), say = el('p', 'm');
      say.setAttribute('role', 'status');
      for (const l of me.labs) {
        const li = el('li'), text = el('div'), name = el('b'); li.dataset.state = l.passed >= l.of ? 'ok' : 'skip';
        name.append(link(`/labs/${l.id}`, l.title)); text.append(name, el('p', '', `${l.passed} of ${l.of} steps passed`)); li.append(el('span', 'mark', l.passed >= l.of ? 'Done' : 'Not yet'), text); ul.append(li);
      }
      const get = button('Get my certificate', 'p', async () => {
        get.disabled = true;
        const r = await post('/api/certificate/check', { course: kind });
        if (r.certificate) { earned(r.certificate); return; }
        get.disabled = false; say.textContent = r.error || 'That did not work. Try again.';
      });
      state.replaceChildren(el('h3', '', 'Your lab steps'), ul, el('p', 'm', 'Press Check on each step while you are signed in. A step counts from 26 December 2026 on, so one that you passed before needs one more Check.'), ...(all ? [get, say] : []));
    };
    // The test of the course (docs/adr/0032): all questions on one page, no clock. The choices wait in this browser until they are sent.
    const testReady = (test) => {
      const KEY = `learn:test:${kind}`, at = (t) => new Date(t).toLocaleTimeString(LANG, { hour: '2-digit', minute: '2-digit' });
      const alert = (t) => { const p = el('p', 'bad', t); p.setAttribute('role', 'alert'); return p; };
      const begin = (say = '') => {
        const go = button(test.open ? 'Continue the test' : 'Start the test', 'p', async () => {
          go.disabled = true;
          const r = test.open ? test : await post('/api/certificate/test', { course: kind });
          if (r.certificate) { earned(r.certificate); return; }
          if (r.open) { ask(r.open); return; }
          test = { ...test, open: null, nextAt: r.nextAt || null }; begin(r.nextAt ? '' : r.error || 'That did not work. Try again.');
        });
        const wait = test.nextAt && test.nextAt > Date.now();
        state.replaceChildren(el('h3', '', 'The course test'), el('p', '', `${test.asked} questions. ${test.pass} right answers are enough to pass. There is no clock, and you can look things up in the lessons.`),
          ...(wait ? [el('p', '', `You can take the test again at ${at(test.nextAt)}.`)] : [go]), ...(say ? [alert(say)] : []));
      };
      const ask = (open) => {
        const kept = store.get(KEY, null), pick = open.questions.map((q, i) => { const n = kept?.started === open.started ? kept.pick?.[i] : null; return Number.isInteger(n) && n >= 0 && n < q.options.length ? n : null; });
        const form = el('form', 'ctest'), go = el('button', 'p', 'Send my answers'), say = el('div'), title = el('h3', '', 'The course test'); title.tabIndex = -1;
        open.questions.forEach((q, i) => {
          const set = el('fieldset'), head = el('legend', '', `${i + 1}. `), words = el('span', '', q.q); words.lang = 'en'; head.append(words); set.append(head);
          q.options.forEach((text, k) => {
            const label = el('label', 'opt'), input = el('input'), option = el('span', '', text); option.lang = 'en';
            input.type = 'radio'; input.name = `q${i}`; input.required = true; input.checked = pick[i] === k;
            input.addEventListener('change', () => { pick[i] = k; store.set(KEY, { started: open.started, pick }); });
            label.append(input, option); set.append(label);
          });
          form.append(set);
        });
        // The page goes to the first empty question and says there which others are empty: the browser names only one.
        const left = el('p', 'bad'); left.setAttribute('role', 'alert'); form.noValidate = true;
        form.append(go);
        form.addEventListener('submit', async (e) => {
          e.preventDefault(); say.replaceChildren();
          const empty = pick.flatMap((k, i) => (k === null ? [i] : []));
          left.remove();
          if (empty.length) {
            const first = $(`input[name=q${empty[0]}]`, form), set = first.closest('fieldset');
            left.textContent = `Not answered yet: ${empty.map((i) => i + 1).join(', ')}.`; set.append(left);
            first.focus({ preventScroll: true }); set.scrollIntoView({ block: 'center' }); return;
          }
          go.disabled = true;
          const r = await post('/api/certificate/send', { course: kind, started: open.started, answers: pick });
          go.disabled = false;
          if (r.certificate) { store.set(KEY, { passed: true }); earned(r.certificate, [], r.result); paint(); return; }
          if (r.status === 410) { store.set(KEY, null); test = { ...test, open: null, nextAt: null }; begin(r.error); return; }
          if (r.passed !== false) { say.append(alert(`${r.error || 'That did not work. Try again.'} Your answers are kept in this browser.`)); return; }
          store.set(KEY, null); missed(r);
        });
        state.replaceChildren(title, form, say); title.focus({ preventScroll: true });
      };
      const missed = (r) => {
        const title = el('h3', '', 'Not passed yet'), ul = lessonList(r.lessons); title.tabIndex = -1;
        state.replaceChildren(title, el('p', '', `${r.right} of ${r.of} right. ${test.pass} are needed to pass.`), el('p', '', 'Read these lessons again. The answers that you missed are there:'), ul, el('p', '', `You can take the test again at ${at(r.nextAt)}.`));
        title.focus({ preventScroll: true }); cert.scrollIntoView();
      };
      if (testPassed(kind)) { store.set(KEY, null); paint(); } // the results were deleted since
      begin();
    };
    const start = async () => {
      if (!who) { const a = link(cert.dataset.signinHref, 'Sign in with GitHub to start', 'b p'); a.dataset.signin = ''; a.dataset.fliskEvent = 'sign_in'; state.replaceChildren(a); return; }
      const res = await fetch(`/api/certificate?course=${encodeURIComponent(kind)}`, { headers: AS }).catch(() => null);
      const me = res ? await res.json().catch(() => ({ error: res.status === 429 ? LIMIT : 'The site sent an answer we could not read. Open this page again.' })) : { error: 'No connection. Open this page again when you are online.' };
      if (me.signIn) { const a = link(cert.dataset.signinHref, 'Sign in with GitHub to start', 'b p'); a.dataset.signin = ''; a.dataset.fliskEvent = 'sign_in'; state.replaceChildren(a); return; }
      if (me.error) { state.replaceChildren(el('p', '', me.error)); return; }
      if (me.certificate) earned(me.certificate); else if (me.test) testReady(me.test); else if (me.labs) labsReady(me); else ready(me);
    };
    const open = async () => {
      await start();
      // The Ship lesson and the way back from the sign-in lead to the code. The browser went there before the sample above it had its place.
      if (location.hash === '#learn-code') { await drawn; state.scrollIntoView(); }
      // "See your certificate" in a lab leads to the panel, which was too short then to reach the top of the window.
      if (location.hash === '#certificate') { await drawn; cert.closest('section').scrollIntoView(); }
    };
    const seen = new IntersectionObserver((all) => { if (all.some((x) => x.isIntersecting)) { seen.disconnect(); void open(); } }, { rootMargin: '300px' });
    seen.observe(cert);
  }

  // ---- the practice exam
  const examBox = $('[data-exam]');
  // The buttons work from the start. A press before the questions are here waits for them.
  let wanted = '', begin = (mode) => { wanted = mode; };
  if (examBox) for (const b of $$('[data-mode]', examBox)) b.addEventListener('click', () => begin(b.dataset.mode));
  const EXAM = examBox && await fetch(document.documentElement.lang === 'uk' ? '/uk/exam.json' : '/exam.json').then((r) => r.json()).catch(() => null);
  if (examBox && !EXAM) examBox.append(el('p', '', 'The questions did not load. Check your connection, then open this page again.'));
  if (EXAM) {
    const mix = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const right = (q) => q.pick.length === q.answers && q.pick.every((i) => q.o[i].ok);
    const area = (id) => EXAM.domains.find((d) => d.id === id);
    let S = null, tick;
    const clock = () => clockTo(S.end);
    const why = (q) => { const d = el('div', 'why'); d.append(el('b', '', right(q) ? 'Right. ' : 'Not quite. '), q.why, el('br'), link(q.source, 'Read the source')); return d; };
    begin = (mode) => {
      const one = area(mode);
      S = { timed: mode === 'timed', i: 0, end: Date.now() + 30 * 60e3, qs: mix(EXAM.questions.filter((q) => !one || q.domain === mode)).map((q) => ({ ...q, o: mix(q.options.map((t, i) => ({ t, ok: i < q.answers }))), pick: [], seen: false })) };
      clearInterval(tick);
      if (S.timed) tick = setInterval(() => { if (Date.now() >= S.end) result(); else if ($('#clock')) $('#clock').textContent = clock(); }, 1000);
      ask();
    };
    const ask = () => {
      const q = S.qs[S.i], show = q.seen && !S.timed, last = S.i === S.qs.length - 1;
      const top = el('div', 'row m'); top.append(el('span', '', `Question ${S.i + 1} of ${S.qs.length} · ${area(q.domain).title}`));
      if (S.timed) { const c = el('b', '', clock()); c.id = 'clock'; top.append(c); }
      const title = el('h2', '', q.q); title.tabIndex = -1; title.id = 'question'; title.style.cssText = 'font-size:24px;line-height:1.35;margin:16px 0;outline:0';
      const group = el('div'); group.setAttribute('role', q.answers > 1 ? 'group' : 'radiogroup'); group.setAttribute('aria-labelledby', 'question');
      const act = S.timed || q.seen
        ? button(last ? 'See result' : 'Next', 'p', () => { if (last) result(); else { S.i += 1; ask(); } })
        : button('Check answer', 'p', () => { q.seen = true; ask(); });
      const ready = () => { act.disabled = !S.timed && !q.seen && q.pick.length !== q.answers; };
      q.o.forEach((o, i) => {
        const label = el('label', `opt${show ? (o.ok ? ' ok' : q.pick.includes(i) ? ' no' : '') : ''}`), input = el('input');
        input.type = q.answers > 1 ? 'checkbox' : 'radio'; input.name = 'o'; input.checked = q.pick.includes(i); input.disabled = show;
        input.addEventListener('change', () => { q.pick = $$('input', group).flatMap((n, k) => (n.checked ? [k] : [])); ready(); });
        const text = el('span', '', o.t); if (show && o.ok) text.append(' ', el('b', '', '(correct)'));
        label.append(input, text); group.append(label);
      });
      const prev = button('Back', '', () => { S.i -= 1; ask(); }); prev.disabled = !S.i;
      const nav = el('div', 'row'); nav.append(prev, act);
      examBox.replaceChildren(top, title, group, ...(show ? [why(q)] : []), nav);
      ready(); scrollTo(0, 0); title.focus({ preventScroll: true });
    };
    const result = () => {
      clearInterval(tick);
      const n = S.qs.filter(right).length, percent = Math.round((n / S.qs.length) * 100);
      const areas = EXAM.domains.map((d) => { const qs = S.qs.filter((q) => q.domain === d.id); return { ...d, of: qs.length, got: qs.filter(right).length }; }).filter((d) => d.of);
      const title = el('h1', 'big', `${percent}%`); title.tabIndex = -1; title.style.outline = '0';
      const head = el('p', '', `${n} of ${S.qs.length} right. ${percent >= 70 ? 'That is above the 70% pass mark.' : 'The pass mark is 70%.'}`);
      const out = [title, head, ...scoreCard(areas)];
      const again = el('div', 'row left'); again.style.margin = '24px 0 40px'; again.append(button('Try again', 'p', () => location.reload()), ...(new Set(S.qs.map((q) => q.domain)).size === 1 ? [link(`/courses/${S.qs[0].domain}`, 'Back to the course', 'b')] : [])); out.push(again);
      const wrong = S.qs.filter((q) => !right(q));
      if (wrong.length) { out.push(el('h2', '', 'What you missed')); for (const q of wrong) { const c = el('div', 'c'); c.style.marginBottom = '16px'; c.append(el('h3', '', q.q), el('p', '', `Answer: ${q.o.filter((o) => o.ok).map((o) => o.t).join('; ')}`), why(q)); out.push(c); } }
      examBox.replaceChildren(...out); scrollTo(0, 0); title.focus({ preventScroll: true });
    };
    const fromHash = () => { const id = location.hash.slice(1); if (area(id)) begin(id); };
    addEventListener('hashchange', fromHash);
    if (wanted) begin(wanted); else fromHash();
  }

  // ---- questions to the docs
  const form = $('[data-ask]');
  if (form) {
    const thread = $('[data-thread]'), input = $('textarea', form);
    const inline = (parent, text, sources) => {
      let last = 0;
      const clean = text.replace(/\*\*/g, '');
      for (const m of clean.matchAll(/`([^`]+)`|\[(\d+(?:, ?\d+)*)\]/g)) {
        parent.append(clean.slice(last, m.index)); last = m.index + m[0].length;
        if (m[1]) { parent.append(el('code', '', m[1])); continue; }
        for (const n of m[2].split(',').map(Number)) { const s = sources.find((x) => x.n === n); if (s) parent.append(link(s.url, String(n), 'cite')); }
      }
      parent.append(clean.slice(last));
    };
    const rich = (text, sources) => {
      const out = document.createDocumentFragment(); let list = null, code = null;
      for (const raw of text.split('\n')) {
        if (raw.trim().startsWith('```')) { if (code) code = null; else { const pre = el('pre'); code = el('code'); pre.append(code); out.append(pre); } list = null; continue; }
        if (code) { code.append(`${raw}\n`); continue; }
        const line = raw.trim(), item = /^(\d+[.)]|[-*]) (.*)$/.exec(line);
        if (!line) { list = null; continue; }
        if (item) { const tag = /\d/.test(item[1]) ? 'ol' : 'ul'; if (list?.localName !== tag) { list = el(tag); out.append(list); } const li = el('li'); inline(li, item[2], sources); list.append(li); } else { list = null; const p = el('p'); inline(p, line.replace(/^#+ /, ''), sources); out.append(p); }
      }
      return out;
    };
    const WHY = { off: 'Written answers are off right now.', budget: "Today's written answers are used up.", down: 'The model did not answer.', key: 'The model did not answer.', none: 'The model found no full answer.' };
    const show = (box, data) => {
      box.replaceChildren();
      if (data.error) { box.append(el('p', '', data.error)); return; }
      const sources = data.sources || [], name = (s) => (s.heading ? `${s.title} › ${s.heading}` : s.title);
      if (data.notCovered) { const p = el('p', '', 'The Flisk docs do not cover that. Try other words, or '); p.append(link('https://discord.gg/qMu5Xn8Kaq', 'ask on Discord'), '.'); box.append(p); } else if (data.answer) box.append(rich(data.answer, sources));
      else { box.append(el('p', '', `${WHY[data.why] || WHY.none} These are the closest passages in the docs.`)); for (const p of data.passages || []) { const s = sources.find((x) => x.n === p.n), d = el('div', 'passage'); if (s) d.append(el('b', '', `${name(s)}\n`)); d.append(p.text); box.append(d); } }
      if (sources.length) { const row = el('div', 'sources'); row.append('From: '); for (const s of sources) row.append(link(s.url, `${s.n}. ${name(s)}`)); box.append(row); }
      for (const l of data.labs || []) { const a = link(`/labs/${l.id}`, `Do the lab: ${l.title}`, 'b sm'); a.style.margin = '12px 8px 0 0'; box.append(a); }
    };
    let busy = false;
    const send = async (question) => {
      if (busy || question.length < 3) return;
      busy = true; const go = $('button', form); go.disabled = true;
      const box = el('div', 'c'); box.append(el('p', '', 'Reading the docs…'));
      thread.append(el('div', 'q', question), box); input.value = '';
      show(box, await post('/api/ask', { question }));
      box.scrollIntoView({ block: 'nearest' }); busy = false; go.disabled = false; input.focus();
    };
    form.addEventListener('submit', (e) => { e.preventDefault(); void send(input.value.trim()); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
    for (const b of $$('[data-example]')) b.addEventListener('click', () => { void send(b.textContent); });
  }

})();
