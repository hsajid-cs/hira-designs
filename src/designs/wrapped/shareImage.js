// Draws the Wrapped summary as a 1080×1920 picture (story size, ready for
// Instagram/WhatsApp status), with plain Canvas 2D: no libraries, no DOM capture.
// Same content as the summary slide's share card.
import hira from './assets/hira.jpg';
import { owner, YEAR, questDays, topProjects, genres, personality } from './data/wrapped';

export const IMAGE = { w: 1080, h: 1920, name: `hira-wrapped-${YEAR}.png` };

const C = { bg: '#1a1033', cream: '#fff4e4', lime: '#c9f53b', pink: '#ff4f9a', sky: '#82d8ff', yellow: '#ffd23f', violet: '#6a3cff' };
const SANS = 'Archivo, "Arial Narrow", system-ui, sans-serif';
const MONO = '"DM Mono", ui-monospace, monospace';

// font + width (Archivo is variable: condensed numbers, expanded name)
function font(ctx, spec, stretch = 'normal') {
  ctx.font = spec;
  if ('fontStretch' in ctx) ctx.fontStretch = stretch;
}

// shortens text with "…" until it fits
function fit(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + '…').width > max) t = t.slice(0, -1);
  return t.trimEnd() + '…';
}

// largest size (down to min) at which text fits in max
function shrink(ctx, make, text, size, min, max, stretch) {
  for (let s = size; s >= min; s -= 2) {
    font(ctx, make(s), stretch);
    if (ctx.measureText(text).width <= max) return s;
  }
  return min;
}

function burst(ctx, cx, cy, r, points, color, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2 + rot;
    const rr = i % 2 ? r * 0.62 : r;
    ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function rings(ctx, cx, cy, r, n, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy, r - i * (r / n), 0, Math.PI * 2);
    ctx.stroke();
  }
}

function squiggle(ctx, x, y, w, color) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  const step = w / 8;
  for (let i = 0; i < 8; i++) ctx.quadraticCurveTo(x + step * i + step / 2, y + (i % 2 ? 34 : -34), x + step * (i + 1), y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// the photo in the same blob shape as the intro slide
function blobPath(ctx, x, y, w, h) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, [
      { x: w * 0.46, y: h * 0.55 }, { x: w * 0.54, y: h * 0.44 },
      { x: w * 0.42, y: h * 0.56 }, { x: w * 0.58, y: h * 0.45 },
    ]);
  } else {
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  }
}

async function load() {
  const img = new Image();
  img.src = hira;
  await Promise.all([
    img.decode(),
    document.fonts.load(`900 100px ${SANS}`),
    document.fonts.load(`800 40px ${SANS}`),
    document.fonts.load(`500 30px ${MONO}`),
  ]).catch(() => {});
  return img;
}

export async function renderShareImage() {
  const img = await load();
  const { w: W, h: H } = IMAGE;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const P = 90; // side padding

  // background + shapes
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  rings(ctx, 80, 1060, 330, 6, 'rgba(255,244,228,.12)');
  burst(ctx, 930, 300, 230, 14, C.pink, 0.2);
  squiggle(ctx, 70, 215, 150, C.yellow);

  // top bar: equaliser mark + year
  [[C.lime, 1], [C.pink, 0.6], [C.lime, 0.85], [C.sky, 0.45]].forEach(([c, k], i) => {
    ctx.fillStyle = c;
    const bh = 44 * k;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(P + i * 15, 132 - bh, 10, bh, 5) : ctx.rect(P + i * 15, 132 - bh, 10, bh);
    ctx.fill();
  });
  ctx.fillStyle = C.cream;
  ctx.textBaseline = 'alphabetic';
  font(ctx, `500 40px ${SANS}`);
  ctx.fillText('Hira', P + 76, 130);
  const hw = ctx.measureText('Hira ').width;
  font(ctx, `900 40px ${SANS}`, 'semi-expanded');
  ctx.fillText('Wrapped', P + 76 + hw, 130);
  ctx.textAlign = 'right';
  font(ctx, `900 110px ${SANS}`, 'extra-condensed');
  ctx.fillStyle = C.lime;
  ctx.fillText(String(YEAR), W - P, 150);
  ctx.textAlign = 'left';

  // photo
  const ph = 600, px = (W - ph) / 2, py = 250;
  ctx.save();
  blobPath(ctx, px, py, ph, ph);
  ctx.clip();
  ctx.drawImage(img, px, py, ph, ph);
  ctx.restore();
  blobPath(ctx, px, py, ph, ph);
  ctx.strokeStyle = C.lime;
  ctx.lineWidth = 10;
  ctx.stroke();

  // sticker
  burst(ctx, px + 20, py + ph - 100, 115, 10, C.pink, 0.15);
  ctx.save();
  ctx.translate(px + 20, py + ph - 100);
  ctx.rotate(-0.21);
  ctx.fillStyle = C.cream;
  ctx.textAlign = 'center';
  font(ctx, `900 32px ${SANS}`, 'semi-condensed');
  ctx.fillText('Software', 0, -4);
  ctx.fillText('Engineer', 0, 30);
  ctx.restore();

  // name
  ctx.textAlign = 'center';
  ctx.fillStyle = C.cream;
  const ns = shrink(ctx, s => `900 ${s}px ${SANS}`, owner.name, 130, 80, W - P * 2, 'expanded');
  font(ctx, `900 ${ns}px ${SANS}`, 'expanded');
  ctx.fillText(owner.name, W / 2, 1000);
  font(ctx, `500 34px ${MONO}`);
  ctx.fillStyle = C.lime;
  ctx.fillText(`${YEAR} Wrapped · ${owner.city}`, W / 2, 1056);
  ctx.textAlign = 'left';

  // two ranked lists
  const colW = (W - P * 2 - 60) / 2;
  const list = (x, title, items) => {
    ctx.fillStyle = 'rgba(255,244,228,.62)';
    font(ctx, `600 32px ${SANS}`);
    ctx.fillText(title, x, 1160);
    items.forEach((t, i) => {
      const y = 1232 + i * 66;
      ctx.fillStyle = 'rgba(255,244,228,.5)';
      font(ctx, `600 42px ${SANS}`);
      ctx.fillText(String(i + 1), x, y);
      ctx.fillStyle = C.cream;
      font(ctx, `800 44px ${SANS}`);
      ctx.fillText(fit(ctx, t, colW - 44), x + 40, y);
    });
  };
  list(P, 'Top projects', topProjects.map(p => p.title));
  list(P + colW + 60, 'Top genres', genres.map(g => g.short));

  // stats
  ctx.fillStyle = 'rgba(255,244,228,.2)';
  ctx.fillRect(P, 1580, W - P * 2, 2);
  ctx.fillStyle = 'rgba(255,244,228,.62)';
  font(ctx, `600 32px ${SANS}`);
  ctx.fillText('Days at Quest', P, 1648);
  ctx.fillText('Coding personality', P + colW + 60, 1648);
  ctx.fillStyle = C.lime;
  font(ctx, `900 150px ${SANS}`, 'extra-condensed');
  ctx.fillText(`${questDays()}+`, P - 4, 1790);
  const persona = personality.name.replace(/^The /, '');
  const [l1, ...rest] = persona.split(' ');
  const ps = shrink(ctx, s => `900 ${s}px ${SANS}`, l1.length > rest.join(' ').length ? l1 : rest.join(' '), 66, 40, colW, 'normal');
  font(ctx, `900 ${ps}px ${SANS}`);
  ctx.fillText(l1, P + colW + 60, 1720);
  ctx.fillText(rest.join(' '), P + colW + 60, 1720 + ps);

  // footer
  ctx.fillStyle = 'rgba(255,244,228,.7)';
  font(ctx, `500 30px ${MONO}`);
  ctx.fillText('designs.hirasajid.dev', P, 1868);
  ctx.textAlign = 'right';
  ctx.fillText(String(YEAR), W - P, 1868);

  const blob = await new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'));
  return { blob, file: new File([blob], IMAGE.name, { type: 'image/png' }) };
}
