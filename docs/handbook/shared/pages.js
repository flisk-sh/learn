// For the two longer books: running heads, page numbers, the contents page, and the check that build.sh reads.
// Running heads, page numbers and the contents page. The cover has no number, so the page after it is 1.
const pages = [...document.querySelectorAll('.pg')];
let part = '', last = '', toc = '';
pages.forEach((pg, n) => {
  if (!n) return;
  const { ch, t } = pg.dataset, label = /[A-Z]/.test(ch) ? `Appendix ${ch}` : `Chapter ${ch}`;
  if (!pg.querySelector('.open') && t) pg.insertAdjacentHTML('afterbegin', `<div class="head"><span>${t}</span><span>${label}</span></div>`);
  pg.insertAdjacentHTML('beforeend', `<div class="foot">[ ${n} ]</div>`);
  if (!t) return;
  pg.id = `p${n}`;
  if (pg.dataset.part) toc += `<div class="part">${pg.dataset.part}</div>`;
  if (ch !== last) toc += `<a class="c" href="#p${n}"><span>${/[A-Z]/.test(ch) ? `Appendix ${ch}` : ch}. ${t}</span><b>${n}</b></a><div class="s" data-s="${ch}"></div>`;
  last = ch;
});
$('#toc').innerHTML = toc;
document.querySelectorAll('[data-s]').forEach((d) => { d.textContent = [...document.querySelectorAll(`.pg[data-ch="${d.dataset.s}"] ${document.querySelector('.ent') && !/[A-Z]/.test(d.dataset.s) ? 'h3' : 'h2'}`)].map((h) => h.textContent.replace(/[.]$/, '')).join(' · '); });

// The page check that build.sh reads: nothing may reach the footer, and every icon must load.
addEventListener('load', () => {
  const bad = [], mm = 96 / 25.4, free = [];
  pages.forEach((pg, n) => {
    if (!n) return;
    const foot = pg.querySelector('.foot').getBoundingClientRect().top;
    const end = Math.max(...[...pg.children].filter((e) => !e.matches('.foot')).map((e) => e.getBoundingClientRect().bottom));
    const room = Math.round((foot - end) / mm);
    free.push(`${n}:${room}`);
    if (room < 1) bad.push(`page ${n} is ${1 - room} mm too long`);
    if (pg.scrollWidth > pg.clientWidth + 1) bad.push(`page ${n} is too wide`);
  });
  document.querySelectorAll('img').forEach((i) => { if (!i.naturalWidth) bad.push(`missing icon ${i.getAttribute('src')}`); });
  document.documentElement.dataset.free = free.join(' ');
  document.documentElement.dataset.check = bad.join('; ') || 'ok';
});
