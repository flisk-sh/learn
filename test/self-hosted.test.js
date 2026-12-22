// No page asks Google Fonts or cdnjs for anything; the fonts are files of the build. /privacy is PRIVACY.md, linked from every footer.
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { build } from '../scripts/build.mjs';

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
  test('every page links both font stylesheets, and the bar font is marked so bar.js adds no Google link', () => {
    for (const [path, page] of html) {
      expect(page, path).toMatch(/<link rel="stylesheet" href="\/fonts\/fonts-[0-9a-f]+\.css">/);
      expect(page, path).toMatch(/<link rel="stylesheet" href="\/fonts\/fonts-[0-9a-f]+\.css" data-flisk-bar-font>/);
    }
  });
  test('every font file the stylesheets name is in the build, with font-display, and each family has its licence', () => {
    const sheets = [...new Set([...text('index.html').matchAll(/href="\/(fonts\/fonts-[0-9a-f]+\.css)"/g)].map((m) => m[1]))];
    expect(sheets.length).toBe(2);
    const families = new Set();
    for (const sheet of sheets) {
      const css = text(sheet);
      const urls = [...css.matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) => m[1]);
      expect(urls.length).toBeGreaterThan(5);
      for (const u of urls) expect(files.has(`fonts/${u}`), u).toBe(true);
      expect(css).not.toContain('font-display: block');
      expect(css).toContain('font-display: swap');
      for (const m of css.matchAll(/font-family:\s*'([^']+)'/g)) families.add(m[1].toLowerCase().replace(/\s/g, ''));
    }
    expect([...families].sort()).toEqual(['figtree', 'inter', 'spacegrotesk']);
    for (const f of families) expect(files.has(`fonts/licenses/${f}-OFL.txt`), f).toBe(true);
  });
  test('the CSP in dist/_headers does not need a font host', () => {
    expect(text('_headers')).toContain("font-src 'self' data:");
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
  test('every page footer links /privacy and the shared terms', () => {
    for (const [path, page] of html) {
      const footer = /<footer>.*<\/footer>/s.exec(page)[0];
      expect(footer, path).toContain('<a href="/privacy">Privacy</a>');
      expect(footer, path).toContain('<a href="https://flisk.si/terms/">Terms</a>');
    }
  });
  test('says the fonts come from this site, names no company and claims no legal compliance', () => {
    expect(privacyMd).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
    expect(privacyMd).not.toMatch(/GDPR|CCPA|compliant|compliance|Inc\.|Ltd|LLC/i);
  });
});
