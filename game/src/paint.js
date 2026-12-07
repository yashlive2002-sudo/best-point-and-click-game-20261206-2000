// Painterly drawing helpers: every backdrop is built from these, so the whole game shares one
// brush. A shape is filled flat, then worked over with many small, slightly off-colour strokes
// clipped to it, which reads as gouache rather than vector art.
import { between } from './random.js';

/** Parse '#rrggbb' into [r, g, b]. */
export function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** '#rrggbb' mixed toward '#rrggbb' by t (0..1), as an rgba() string with alpha a. */
export function mix(hexA, hexB, t, a = 1) {
  const p = rgb(hexA);
  const q = rgb(hexB);
  const c = p.map((v, i) => Math.round(v + (q[i] - v) * t));
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

/** A colour jittered in lightness by up to `amount` (0..1), for brush variety. */
export function jitter(rng, hex, amount, alpha = 1) {
  const t = between(rng, -amount, amount);
  return t >= 0 ? mix(hex, '#ffffff', t, alpha) : mix(hex, '#000000', -t, alpha);
}

/** Vertical gradient filled over a rectangle, stops given as [offset, colour]. */
export function vGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Trace a polygon path from [[x, y], ...]. */
export function polyPath(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

/**
 * Fill the current shape (made by `trace(ctx)`) in `base`, then scatter `count` short strokes
 * inside it, each a little lighter or darker, leaning along `angle`: the painted texture.
 */
export function brushFill(ctx, rng, trace, base, { count = 200, size = 14, amount = 0.12, angle = 0, alpha = 0.35, bounds } = {}) {
  ctx.save();
  trace(ctx);
  ctx.fillStyle = base;
  ctx.fill();
  ctx.clip();
  const b = bounds ?? [0, 0, ctx.canvas.width, ctx.canvas.height];
  for (let i = 0; i < count; i += 1) {
    const x = between(rng, b[0], b[0] + b[2]);
    const y = between(rng, b[1], b[1] + b[3]);
    const len = size * between(rng, 0.6, 1.8);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + between(rng, -0.35, 0.35));
    ctx.fillStyle = jitter(rng, base, amount, alpha);
    ctx.beginPath();
    ctx.ellipse(0, 0, len, len * between(rng, 0.18, 0.38), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** A soft round glow (additive), for lamps, windows and the moon. */
export function glow(ctx, x, y, r, colour, strength = 0.8) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, mix(colour, colour, 0, strength));
  g.addColorStop(0.35, mix(colour, colour, 0, strength * 0.35));
  g.addColorStop(1, mix(colour, colour, 0, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** A soft dark ellipse under a figure or object. */
export function contactShadow(ctx, x, y, w, h, alpha = 0.35) {
  // Five nested ellipses, each a little darker: a soft edge without gradients.
  ctx.save();
  ctx.fillStyle = `rgba(5,8,15,${alpha / 5})`;
  for (let k = 5; k >= 1; k -= 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, (w * k) / 5, (h * k) / 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Puffy cloud bank made of overlapping dabs, lit from below by `rim`. */
export function cloudBank(ctx, rng, x, y, w, body, rim, puffs = 14) {
  for (let i = 0; i < puffs; i += 1) {
    const px = x + between(rng, 0, w);
    const py = y + between(rng, -18, 14);
    const r = between(rng, 22, 54);
    ctx.fillStyle = jitter(rng, body, 0.08, 0.55);
    ctx.beginPath();
    ctx.ellipse(px, py, r * 1.6, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mix(rim, rim, 0, 0.25);
    ctx.beginPath();
    ctx.ellipse(px, py + r * 0.55, r * 1.3, r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Horizontal glints on water, brighter near `cx`. */
export function waterGlints(ctx, rng, x, y, w, h, colour, cx, count = 120) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i += 1) {
    const gx = between(rng, x, x + w);
    const gy = between(rng, y, y + h);
    const near = 1 - Math.min(1, Math.abs(gx - cx) / (w * 0.5));
    ctx.fillStyle = mix(colour, colour, 0, 0.08 + 0.45 * near * rng());
    ctx.fillRect(gx, gy, between(rng, 6, 26) * (0.5 + (gy - y) / h), 1.6);
  }
  ctx.restore();
}

/** Paper grain over the whole canvas: tiny light and dark specks. */
export function grain(ctx, rng, amount = 0.05) {
  const { width, height } = ctx.canvas;
  const img = ctx.getImageData(0, 0, width, height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rng() - 0.5) * 255 * amount;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

/** Darken the corners so the eye goes to the middle of the scene. */
export function vignette(ctx, x, y, w, h, strength = 0.55) {
  const g = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.35, x + w / 2, y + h / 2, w * 0.72);
  g.addColorStop(0, 'rgba(4,6,14,0)');
  g.addColorStop(1, `rgba(4,6,14,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** An offscreen canvas of the given size, and its 2D context. */
export function makeLayer(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

/** Rounded rectangle path. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
