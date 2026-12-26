// Draws the picture of a shared link for each course that has one (`picture` in src/certificate-kinds.js): web/og/<course>.png, and <course>-uk.png in Ukrainian.
// The certificate on it is the sample of the course page (web/certificate.js), so the two never differ. Needs Chrome.
// Run after a change of the title or of the certificate: bun scripts/render-course-pictures.mjs
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { CERTIFICATES } from '../src/certificate-kinds.js';
import { ICON_SVG } from '../src/icon.js';
import { esc, SITE } from '../src/site.js';
import { FONTS, sampleSheet } from '../web/certificate.js';

// The typeface goes into the page as data, so a picture is never drawn with another one when the network is slow.
const FACES = { 'flisk-sans-latin': 'U+0000-00FF,U+2000-206F', 'flisk-sans-cyrillic': 'U+0301,U+0400-045F,U+0490-0491' };
const fontCss = (await Promise.all(Object.entries(FACES).map(async ([file, range]) => {
  const res = await fetch(`${FONTS}${file}.woff2`);
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  return `@font-face{font-family:'Flisk Sans';font-weight:100 900;src:url(data:font/woff2;base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}) format('woff2');unicode-range:${range}}`;
}))).join('');

const WORDS = {
  'node-react': {
    en: { title: 'Build and ship your own app', text: 'Node.js and React. Free, with a certificate for a project that works.' },
    uk: { title: 'Створи й запусти свій застосунок', text: 'Node.js і React. Безкоштовно, із сертифікатом за проєкт, що працює.' },
  },
};
const page = (kind, lang) => `<!doctype html><html lang="${lang}"><meta charset="utf-8">
<style>${fontCss}*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#04120a;color:#fff;font-family:'Flisk Sans',sans-serif;padding:64px 0 0 64px}
.name{display:flex;align-items:center;gap:14px;font-size:32px;font-weight:700}.name svg{width:44px;height:44px}
h1{width:500px;margin-top:64px;font-size:${lang === 'uk' ? 54 : 64}px;line-height:1.1;font-weight:700;letter-spacing:-.02em}p{width:470px;margin-top:28px;font-size:28px;line-height:1.4;color:#b7d3c1}
.sheet{position:absolute;left:590px;top:130px;width:570px;transform:rotate(-3deg);border-radius:8px;overflow:hidden}.sheet svg{display:block;width:100%;height:auto}</style>
<div class="name">${ICON_SVG}Flisk Learn</div><h1>${esc(WORDS[kind][lang].title)}</h1><p>${esc(WORDS[kind][lang].text)}</p>
<div class="sheet">${sampleSheet(kind, { lang, date: lang === 'uk' ? '25 грудня 2026' : '25 December 2026', url: `${SITE}/courses/${kind}`, id: 'og' })}</div></html>`;

const out = new URL('../web/og/', import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const kind of Object.keys(CERTIFICATES).filter((k) => CERTIFICATES[k].picture)) for (const lang of ['en', 'uk']) {
  await tab.setContent(page(kind, lang), { waitUntil: 'load' });
  await tab.evaluate(() => document.fonts.ready);
  const path = new URL(`${kind}${lang === 'uk' ? '-uk' : ''}.png`, out).pathname;
  await tab.screenshot({ path });
  console.log(`wrote ${path}`);
}
await browser.close();
