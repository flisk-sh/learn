// Lays the entries of products.js out on pages: a chapter opens with a figure and a table, and entries fill the page and the next ones.
const X = '<span class="x">EXPERIMENTAL</span>', all = CHAPTERS.flatMap((c) => c.items), by = Object.fromEntries(all.map((p) => [p.name, p]));
const chip = (name) => { if (!by[name]) throw Error(`no product called ${name}`); return `<span>${cellIcon(by[name].icon)}${name}</span>`; };
const pic = all.filter((p) => p.icon[0] !== '*').map((p) => p.icon);
$('#tiles').innerHTML = Array.from({ length: 144 }, (_, i) => `<img src="${I(pic[(i * 7 + Math.floor(i / 12) * 5) % pic.length])}" alt="">`).join('');

// A command may wrap between words, but not inside one: "--wait" stays whole.
const code = (text) => text.replace(/`([^`]+)`/g, (_, c) => `<code>${c.split(' ').map((w) => `<span>${w}</span>`).join(' ')}</code>`);
const entry = (p) => `<section class="ent"><header>${cellIcon(p.icon)}<h3>${p.name}</h3>${p.x ? X : ''}<a href="https://${p.url}">${p.url}</a></header><p class="does">${p.does}</p>
<dl><div><dt>USE IT WHEN</dt><dd>${code(p.use)}</dd></div><div><dt>USE SOMETHING ELSE WHEN</dt><dd>${code(p.other)}</dd></div><div><dt>EXAMPLE</dt><dd>${code(p.ex)}</dd></div><div><dt>COST AND LIMITS</dt><dd>${code(p.limit)}</dd></div></dl>
<div class="row"><b>Works with</b>${p.with.map(chip).join('')}</div></section>`;

const after = document.querySelector('[data-ch="A"]');
const newPage = (c, n) => { const pg = document.createElement('div'); pg.className = 'pg'; pg.dataset.ch = n; pg.dataset.t = c.t; after.before(pg); return pg; };
CHAPTERS.forEach((c, i) => {
  const n = i + 1;
  let pg = newPage(c, n);
  pg.innerHTML = `<div class="open"><b>${n}</b><h1>${c.t}</h1></div><p>${c.intro}</p><div class="fig" id="g${n}"></div><p class="cap">Figure ${n}.1 – ${c.fig}</p><p>${c.walk}</p>
<h2>Which one do I use?</h2><table class="small"><tr><th style="width:62%">You want to</th><th colspan="2">Use</th></tr>${c.pick.map(([want, use]) => { const p = by[use.split(',')[0]]; if (!p) throw Error(`no product called ${use}`); return `<tr><td>${want}</td><td class="i">${cellIcon(p.icon)}</td><td><b>${use}</b></td></tr>`; }).join('')}</table><p class="cap">Table ${n}.1 – Start from what you want</p>`;
  FIGURES[i](`#g${n}`);
  // The first entry goes on this page. The others go on as few pages as possible, about the same number on each.
  const mm = 96 / 25.4, room = 249 * mm, gap = 4 * mm, [first, ...rest] = c.items;
  const add = (page, p) => { page.insertAdjacentHTML('beforeend', entry(p)); page.lastElementChild.dataset.name = p.name; return page.lastElementChild; };
  add(pg, first);
  const probe = rest.map((p) => { const el = add(pg, p), h = el.getBoundingClientRect().height; el.remove(); return h; });
  const split = (k) => Array.from({ length: k }, (_, q) => rest.map((_, x) => x).filter((x) => Math.floor((x * k) / rest.length) === q));
  const used = (group) => group.reduce((sum, x) => sum + probe[x] + gap, 0) - gap;
  let k = 1;
  while (split(k).some((group) => used(group) > room)) k++;
  split(k).forEach((group) => {
    const page = newPage(c, n), extra = Math.min(7 * mm, (room - used(group)) / Math.max(1, group.length - 1));
    group.forEach((x) => { add(page, rest[x]).style.marginBottom = `${gap + extra}px`; });
    page.lastElementChild.style.marginBottom = 0;
  });
});

const pageOf = (name) => [...document.querySelectorAll('.pg')].indexOf(document.querySelector(`.ent[data-name="${name}"]`).closest('.pg'));
$('#index').innerHTML = `<table>${[...all].sort((a, b) => a.name.replace('Flisk ', '').localeCompare(b.name.replace('Flisk ', ''))).map((p) => `<tr><td class="i">${cellIcon(p.icon)}</td><td><a href="#p${pageOf(p.name)}"><b>${p.name}</b></a></td><td>${pageOf(p.name)}</td><td>${p.src.join(', ')}</td></tr>`).join('')}</table>`;

// The names of the other clouds come from ../compare.js, which the handbooks use too. Platform waits until platform.flisk.si is live and has an entry.
$('#checked').textContent = FLISK_COMPARE.checked;
$('#compare').innerHTML = FLISK_COMPARE.rows.filter((r) => r.id !== 'platform').map((r) => [r, by[r.name] || by[`Flisk ${r.name}`]]).map(([r, p]) => `<tr><td class="i">${cellIcon(p.icon)}</td><td><b>${p.name}</b></td>${[r.aws, r.google, r.vercel].map((v) => `<td>${v || 'None'}</td>`).join('')}</tr>`).join('');
