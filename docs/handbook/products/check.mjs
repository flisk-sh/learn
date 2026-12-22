// Fails when a product on the header map has no entry in products.js, or when an entry is not complete. build.sh and the tests run it.
import { existsSync, readFileSync } from 'node:fs';
import './products.js';

const web = new URL('../../../web/assets/', import.meta.url);
export const items = globalThis.CHAPTERS.flatMap((c) => c.items);

// The map keeps its products in one line: const TIP = {"chat": ["Chat", "area", "text"], ...};
export function mapProducts() {
  const js = readFileSync(new URL('flisk-map.js', web), 'utf8');
  const found = /const TIP = (\{.*?\]\})/s.exec(js);
  if (!found) throw new Error('flisk-map.js has no TIP list any more; change mapProducts() in check.mjs');
  return JSON.parse(found[1]);
}

export function problems() {
  const out = [], names = new Set(items.map((p) => p.name));
  for (const [id, [name]] of Object.entries(mapProducts())) if (!items.some((p) => p.map === id)) out.push(`${name} is on the map (${id}) but has no entry in products.js`);
  for (const p of items) {
    if (p.map && !mapProducts()[p.map]) out.push(`${p.name}: ${p.map} is not on the map any more`);
    for (const f of ['icon', 'url', 'does', 'use', 'other', 'ex', 'limit']) if (!p[f]) out.push(`${p.name} has no ${f}`);
    if (!p.src?.length) out.push(`${p.name} has no source`);
    if (p.icon[0] !== '*' && !existsSync(new URL(`icons/${p.icon}.svg`, web))) out.push(`${p.name}: no icon ${p.icon}`);
    for (const w of p.with) if (!names.has(w)) out.push(`${p.name} works with ${w}, which has no entry`);
  }
  return out;
}

if (import.meta.main) {
  const bad = problems();
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  console.log(`${items.length} products, and all ${Object.keys(mapProducts()).length} on the map are here`);
}
