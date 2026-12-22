// Drawing helpers for the extended handbook: product icons in named boundaries, numbered flows, and plain drawings for parts without an icon.
// Same look as the short handbook (docs/handbook/handbook.html). Icons come from web/assets/icons, synced by scripts/sync-content.mjs.
const I = (n) => `../../../web/assets/icons/${n}.svg`, $ = (s) => document.querySelector(s);

// Parts without a product icon get a plain drawing (32 x 32) in the same tile shape.
const S = 'fill="none" stroke="#fff" stroke-width="2.4"';
const G = {
  ship: '<path d="M6 22h20l-3 5H9zM15 5v14H8zM17 9l7 10h-7z" fill="#fff"/>',
  login: `<circle cx="12" cy="16" r="5" ${S}/><path d="M17 16h10m-3 0v5" ${S}/>`,
  plug: `<path d="M12 5v6m8-6v6M9 11h14v4a7 7 0 0 1-14 0zM16 22v5" ${S}/>`,
  db: `<ellipse cx="16" cy="9" rx="9" ry="3.6" ${S}/><path d="M7 9v14c0 2 4 3.6 9 3.6s9-1.6 9-3.6V9M7 16c0 2 4 3.6 9 3.6s9-1.6 9-3.6" ${S}/>`,
  api: `<path d="M12 9l-7 7 7 7m8-14l7 7-7 7" ${S}/>`,
  web: `<rect x="5" y="7" width="22" height="18" rx="2" ${S}/><path d="M5 12.5h22" ${S}/>`,
  door: `<path d="M5 16h8m12-8l-12 8 12 8m-12-8h12" ${S}/>`,
  you: '<circle cx="16" cy="11" r="5" fill="#fff"/><path d="M6 27c1-7 5-9 10-9s9 2 10 9z" fill="#fff"/>',
  pod: `<rect x="5" y="8" width="22" height="16" rx="2" ${S}/><path d="M9 13l3 3-3 3m6 0h5" ${S}/>`,
  issue: `<circle cx="16" cy="16" r="9.5" ${S}/><path d="M11.5 16l3 3 6-6" ${S}/>`,
  app: '<path d="M6 6h8v8H6zM18 6h8v8h-8zM6 18h8v8H6zM18 18h8v8h-8z" fill="#fff"/>',
  pr: `<circle cx="10" cy="8" r="3" ${S}/><circle cx="10" cy="24" r="3" ${S}/><circle cx="22" cy="24" r="3" ${S}/><path d="M10 11v10M22 21v-8c0-3-2-5-5-5" ${S}/>`,
  cloud: `<path d="M10 24a6 6 0 0 1-.5-12 8 8 0 0 1 15 2 5 5 0 0 1-.5 10z" ${S}/>`,
  back: `<path d="M12 8l-6 6 6 6M6 14h13a6 6 0 0 1 0 12h-5" ${S}/>`,
  stop: `<path d="M9 9l14 14M23 9L9 23" ${S}/>`,
  file: `<path d="M9 4h10l5 5v19H9zM19 4v5h5" ${S}/>`,
  lock: `<rect x="8" y="14" width="16" height="12" rx="2" ${S}/><path d="M11 14v-3a5 5 0 0 1 10 0v3" ${S}/>`,
  gear: `<circle cx="16" cy="16" r="4" ${S}/><path d="M16 4v5m0 14v5M4 16h5m14 0h5M8 8l3 3m10 10l3 3M24 8l-3 3M11 21l-3 3" ${S}/>`,
  bell: `<path d="M8 22V15a8 8 0 0 1 16 0v7l2 2H6zM13 27h6" ${S}/>`,
  mail: `<rect x="4" y="8" width="24" height="16" rx="2" ${S}/><path d="M5 10l11 8 11-8" ${S}/>`,
};
const TINT = { ship: '#137a3a', login: '#0b5bd3', plug: '#7c3aed', db: '#2f5f8f', door: '#b45309', back: '#b3261e', stop: '#b3261e', lock: '#7c3aed', bell: '#b45309' };
const tile = (k) => `<rect width="40" height="40" rx="9" fill="${TINT[k] || '#33443a'}"/><g transform="translate(4 4)">${G[k]}</g>`;

// node: [icon or drawing, x, y, name, note]; x,y is the middle of the 40-unit tile.
const node = ([k, x, y, name, note]) => `${G[k] ? `<g transform="translate(${x - 20} ${y - 20})">${tile(k)}</g>` : `<image href="${I(k)}" x="${x - 20}" y="${y - 20}" width="40" height="40"/>`}<text x="${x}" y="${y + 33}" text-anchor="middle" font-size="11" font-weight="700">${name}</text>${note ? `<text x="${x}" y="${y + 45}" text-anchor="middle" font-size="9.5" fill="#444">${note}</text>` : ''}`;
// box: [x, y, width, height, name, color, dashed]
const box = ([x, y, w, h, name, color, dash]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" fill-opacity=".05" stroke="${color}" stroke-width="1.3"${dash ? ' stroke-dasharray="5 4"' : ''}/><text x="${x + 7}" y="${y + 14}" font-size="10" font-weight="700" fill="${color}">${name}</text>`;
// line: [path, number, x, y, color]; the number sits on the line at x,y. No number when it is 0.
const line = ([d, n, x, y, c = '#222']) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.5" marker-end="url(#a)"/>${n ? `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${c}" stroke-width="1.2"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" font-size="10" font-weight="700" fill="${c}">${n}</text>` : ''}`;
const draw = (id, h, label, boxes, lines, nodes) => { $(id).innerHTML = `<svg viewBox="0 0 680 ${h}" role="img" aria-label="${label}"><defs><marker id="a${id.slice(1)}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 0l10 5-10 5z" fill="context-stroke"/></marker></defs>${boxes.map(box).join('')}${lines.map((l) => line(l).replace('url(#a)', `url(#a${id.slice(1)})`)).join('')}${nodes.map(node).join('')}</svg>`; };
const BLUE = '#2f5f8f', ORANGE = '#b45309', GREEN = '#137a3a', RED = '#b3261e', PURPLE = '#7c3aed';
// A table cell icon: a product icon, or a drawing when the name starts with *.
const cellIcon = (i) => (i[0] === '*' ? `<svg viewBox="0 0 40 40">${tile(i.slice(1))}</svg>` : `<img src="${I(i)}" alt="">`);
