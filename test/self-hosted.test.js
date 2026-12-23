// No page asks Google Fonts or cdnjs for anything; Flisk Sans comes from flisk.si and the bar fonts are files of the build. /privacy is PRIVACY.md; every footer links the shared notice on flisk.si.
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { build } from '../scripts/build.mjs';
import worker from '../src/index.js';

const { files, pages } = build();
const text = (f) => String(files.get(f));
const privacyMd = readFileSync(new URL('../PRIVACY.md', import.meta.url), 'utf8');
const html = [...pages.entries(), ['/404', text('404.html')]];

describe('fonts', () => {
  test('no page names Google Fonts or cdnjs', () => {
    for (const [path, page] of html) expect(page, path).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com/);
    expect(text('app.css')).not.toMatch(/googleapis|gstatic|cdnjs/);
    expect(text('app.js')).not.toMatch(/googleapis|gstatic|cdnjs/);
  });
  test('every page kind links Flisk Sans from flisk.si, and the bar font stays self-hosted and marked so bar.js adds no Google link', () => {
    const flisk = '<link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=1">';
    for (const [path, page] of html) {
      expect(page, path).toContain(flisk);
      expect(page, path).toMatch(/<link rel="stylesheet" href="\/fonts\/fonts-[0-9a-f]+\.css" data-flisk-bar-font>/);
      expect(page, path).not.toMatch(/fonts-[0-9a-f]+\.css">/);
    }
  });
  test('the page the Worker answers errors with links Flisk Sans too', async () => {
    const res = await worker.fetch(new Request('https://learn.flisk.si/api/nope', { method: 'POST' }), {});
    const body = await res.text();
    if (body.includes('<html')) expect(body).toContain('https://flisk.si/assets/fonts/flisk-sans.css?v=1');
    expect(readFileSync(new URL('../src/index.js', import.meta.url), 'utf8')).toContain('<link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=1"><link rel="stylesheet" href="/app.css">');
  });
  test('the text font is Flisk Sans: no Figtree left, headings 450 with -.016em, body 400', () => {
    const css = text('app.css');
    expect(css).not.toMatch(/Figtree/i);
    expect(css).toContain("font:400 16px/1.5 'Flisk Sans'");
    expect(css).toMatch(/h1\{[^}]*font-weight:450;[^}]*letter-spacing:-\.016em/);
    expect(css).toMatch(/h2\{[^}]*font-weight:450;[^}]*letter-spacing:-\.016em/);
    for (const f of files.keys()) expect(f, f).not.toMatch(/figtree/i);
  });
  test('the bar fonts (Inter, Space Grotesk) are in the build with font-display and each has its licence', () => {
    const sheets = [...new Set([...text('index.html').matchAll(/href="\/(fonts\/fonts-[0-9a-f]+\.css)"/g)].map((m) => m[1]))];
    expect(sheets.length).toBe(1);
    const families = new Set();
    const css = text(sheets[0]);
    const urls = [...css.matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(5);
    for (const u of urls) expect(files.has(`fonts/${u}`), u).toBe(true);
    expect(css).not.toContain('font-display: block');
    expect(css).toContain('font-display: swap');
    for (const m of css.matchAll(/font-family:\s*'([^']+)'/g)) families.add(m[1].toLowerCase().replace(/\s/g, ''));
    expect([...families].sort()).toEqual(['inter', 'spacegrotesk']);
    for (const f of families) expect(files.has(`fonts/licenses/${f}-OFL.txt`), f).toBe(true);
  });
  test('the CSP in dist/_headers lets Flisk Sans load from flisk.si and raw.githubusercontent.com only for it', () => {
    const csp = text('_headers');
    expect(csp).toMatch(/style-src [^;]*https:\/\/flisk\.si/);
    expect(csp).toMatch(/font-src [^;]*https:\/\/raw\.githubusercontent\.com/);
  });
});

describe('/privacy', () => {
  test('is a page of the build, in the sitemap, made from PRIVACY.md', () => {
    expect(pages.has('/privacy')).toBe(true);
    expect(files.has('privacy.html')).toBe(true);
    expect(text('sitemap.xml')).toContain('<loc>https://learn.flisk.si/privacy</loc>');
    const page = text('privacy.html');
    expect(page).toContain('<h1');
    for (const m of privacyMd.matchAll(/^\| `([^`]+)`/gm)) expect(page, m[1]).toContain(m[1]);
  });
  test('every page footer links the shared privacy notice and terms (GEL ADR 0023)', () => {
    for (const [path, page] of html) {
      const footer = /<footer>.*<\/footer>/s.exec(page)[0];
      expect(footer, path).toContain('<a href="https://flisk.si/privacy/">Privacy</a>');
      expect(footer, path).toContain('<a href="https://flisk.si/terms/">Terms</a>');
    }
  });
  test('says Flisk Sans loads from GitHub (so GitHub sees the IP address), names no company and claims no legal compliance', () => {
    expect(privacyMd).toMatch(/Flisk Sans[^\n]*raw\.githubusercontent\.com[^\n]*flisk\.si[^\n]*GitHub receives your IP address/);
    expect(privacyMd).not.toMatch(/Figtree|fonts\.googleapis|fonts\.gstatic/);
    expect(privacyMd).not.toMatch(/GDPR|CCPA|compliant|compliance|Inc\.|Ltd|LLC/i);
  });
});
