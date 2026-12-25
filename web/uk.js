// The Ukrainian pages (/uk, docs/adr/0023). Their text is Ukrainian already when they arrive. This is for what web/app.js adds later, in
// English: it is translated before the browser paints it, and a link to a page that exists in Ukrainian goes to that one.
import { ATTRIBUTES, hasLatin, LEAVE, translator } from './translate.js';
import { pages, words } from './uk-words.js';

const translate = translator(words), here = new Set(pages);
const text = (node) => {
  if (!hasLatin(node.data) || node.parentElement?.closest(LEAVE)) return;
  const to = translate(node.data);
  if (to !== undefined && to !== node.data) node.data = to;
};
const attribute = (el, name) => {
  const value = el.getAttribute(name);
  if (!value || !hasLatin(value) || el.closest('[translate=no]')) return;
  const to = translate(value);
  if (to !== undefined && to !== value) el.setAttribute(name, to);
};
const link = (a) => {
  const href = a.getAttribute('href'), [, path, rest] = /^([^?#]*)(.*)$/s.exec(href || '');
  if (here.has(path) && !a.hasAttribute('data-lang')) a.setAttribute('href', `/uk${path === '/' ? '' : path}${rest}`);
};
const element = (el) => {
  for (const name of ATTRIBUTES) if (el.hasAttribute(name)) attribute(el, name);
  if (el.localName === 'a') link(el);
};
const all = (root) => {
  if (root.nodeType === Node.TEXT_NODE) { text(root); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  element(root);
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { if (walk.currentNode.nodeType === Node.TEXT_NODE) text(walk.currentNode); else element(walk.currentNode); }
};
new MutationObserver((changes) => {
  for (const c of changes) {
    if (c.type === 'characterData') text(c.target);
    else if (c.type === 'attributes') element(c.target);
    else c.addedNodes.forEach(all);
  }
}).observe(document.getElementById('main').parentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRIBUTES, 'href'] });

// The questions of the browser's own small windows.
for (const name of ['confirm', 'prompt']) {
  const ask = window[name].bind(window);
  window[name] = (question, ...rest) => ask(translate(question) ?? question, ...rest);
}
