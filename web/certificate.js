// The certificate as a picture for a LinkedIn post (docs/adr/0022), drawn in the browser and sent nowhere. web/app.js loads this file
// only when there is a certificate to draw. The page of the same certificate on badges.flisk.si has the same look.
export const SIZE = [1200, 627]; // LinkedIn's shape. Drawn at twice the size, so it stays sharp
const SCALE = 2;
const SANS = '"Flisk Sans", system-ui, sans-serif', MONO = 'ui-monospace, Menlo, Consolas, monospace';
const INK = '#04120a', MUTE = '#46544b', GREEN = '#137a3a', RULE = '#cfcabd', PAPER = '#fffdf8';

/** The biggest size from `size` down to `min` at which the text fits, and the text itself, cut only when even `min` is too wide. */
export function fit(width, text, max, size, min) {
  let px = size;
  while (px > min && width(text, px) > max) px -= 1;
  let shown = text;
  while (shown.length > 1 && width(shown, px) > max) shown = `${shown.slice(0, shown.endsWith('…') ? -2 : -1)}…`;
  return { px, text: shown };
}

export async function drawCertificate(canvas, { login, title, repo, date, code }) {
  const [W, H] = SIZE, ctx = canvas.getContext('2d');
  // The page's own font. If it does not come in 4 seconds, the picture is drawn with the computer's font.
  const late = new Promise((done) => { setTimeout(done, 4000); });
  await Promise.race([Promise.all(['450 80px', '600 40px', '400 24px'].map((f) => document.fonts.load(`${f} "Flisk Sans"`, `${login}${title}`))).catch(() => {}), late]);
  canvas.width = W * SCALE; canvas.height = H * SCALE;
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.textBaseline = 'alphabetic';
  const font = (weight, px, family = SANS) => { ctx.font = `${weight} ${px}px ${family}`; if ('letterSpacing' in ctx) ctx.letterSpacing = px >= 36 ? `${-0.016 * px}px` : '0px'; };
  const put = (text, x, y, { weight = 400, size = 20, min = size, max = W, color = INK, family, align = 'left' } = {}) => {
    const f = fit((t, px) => { font(weight, px, family); return ctx.measureText(t).width; }, text, max, size, min);
    font(weight, f.px, family); ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(f.text, x, y);
  };

  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = RULE; ctx.lineWidth = 1.5; ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.fillStyle = GREEN; ctx.fillRect(24, 24, W - 48, 8);

  ctx.save(); ctx.translate(72, 74); ctx.scale(1.25, 1.25); ctx.fillStyle = GREEN; ctx.fill(new Path2D('M11 0 0 14h7l-2 10L18 9h-8z')); ctx.restore();
  put('Flisk Learn', 106, 98, { weight: 600, size: 26 });
  put('Certificate', W - 72, 98, { size: 22, color: MUTE, align: 'right' });

  put(login, 72, 236, { weight: 450, size: 84, min: 34, max: W - 144 });
  put('deployed a working app: an API, a React page, a password, analytics', 72, 286, { size: 28, color: MUTE });
  put(title, 72, 368, { weight: 600, size: 46, min: 28, max: W - 144, color: GREEN });

  ctx.fillStyle = RULE; ctx.fillRect(72, 416, W - 144, 1.5);
  for (const [label, value, x, max, family] of [['Checked on', date, 72, 270], ['Repository', `${login}/${repo}`, 370, 400], ['Certificate code', code, 810, 318, MONO]]) {
    put(label, x, 454, { size: 18, color: MUTE });
    put(value, x, 486, { size: 24, min: 16, max, weight: family ? 400 : 500, family });
  }
  put('Flisk Learn opened the live app and checked it. Not supervised.', 72, 562, { size: 19, color: MUTE });
  put('badges.flisk.si', W - 72, 562, { weight: 500, size: 19, align: 'right' });
}
