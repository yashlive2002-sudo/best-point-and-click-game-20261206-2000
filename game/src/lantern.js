// The Memory Lantern, the game's one trick: while it is lit the room dims, and inside its pool
// of light the place shows what it remembers — Gran's echo and the words she said there.
// The echoes are drawn on their own layer and cut to the lantern's circle.
import { FONT, INK, LANTERN_RADIUS, STAGE, VIEW } from './config.js';
import { drawGranEcho } from './characters.js';
import { SCENES } from './scenes.js';
import { glow, makeLayer } from './paint.js';

let memory = null;

/** Wrap `text` to lines no wider than `width` in the current font. */
export function wrapText(ctx, text, width) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Gran's words over an echo, in a dark bubble above her head: drawn whole, never cut by the pool. */
function drawEchoWords(ctx, echo, read) {
  ctx.save();
  ctx.font = FONT.echo;
  ctx.textAlign = 'center';
  const lines = wrapText(ctx, read ? echo.text : '· · ·', 280);
  const top = echo.at[1] - 186 * echo.scale - lines.length * 24;
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28;
  const cx = Math.max(w / 2 + 8, Math.min(VIEW.width - w / 2 - 8, echo.at[0]));
  ctx.fillStyle = 'rgba(4,26,38,0.82)';
  ctx.strokeStyle = 'rgba(143,243,255,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, top - 22, w, lines.length * 24 + 14, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK.ghost;
  lines.forEach((l, i) => ctx.fillText(l, cx, top + i * 24));
  ctx.restore();
}

/** One echo on the memory layer: Gran's figure, and a ring filling while the lantern reads her. */
function drawEcho(ctx, echo, read, progress, time) {
  drawGranEcho(ctx, echo.at[0], echo.at[1], echo.scale, echo.pose, read ? 0.9 : 0.55 + 0.4 * progress, time);
  ctx.save();
  if (!read && progress > 0) {
    ctx.strokeStyle = INK.ghost;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(echo.at[0], echo.at[1] - 70, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw the lantern's effect over the stage: dim everything, light a pool at `at`, and show the
 * scene's echoes inside it. `glowTimes` maps echo id to seconds the lantern has rested on it.
 */
export function drawMemoryLantern(ctx, state, at, glowTimes, readSeconds, time) {
  if (!state.lantern || !at) return;
  const [mx, my] = at;
  const r = LANTERN_RADIUS * (1 + 0.03 * Math.sin(time * 5));
  const h = STAGE.bottom - STAGE.top;
  // Dim the room, leaving the pool.
  const dim = ctx.createRadialGradient(mx, my, r * 0.5, mx, my, r * 2.4);
  dim.addColorStop(0, 'rgba(4,12,34,0)');
  dim.addColorStop(0.4, 'rgba(4,12,34,0.22)');
  dim.addColorStop(1, 'rgba(4,12,34,0.46)');
  ctx.fillStyle = dim;
  ctx.fillRect(0, STAGE.top, VIEW.width, h);
  glow(ctx, mx, my, r * 1.1, '#7fe8ff', 0.18);
  // The memory layer, cut to the pool.
  if (!memory) memory = makeLayer(VIEW.width, VIEW.height);
  const m = memory.ctx;
  m.clearRect(0, 0, VIEW.width, VIEW.height);
  m.fillStyle = 'rgba(40,140,170,0.16)';
  m.fillRect(0, 0, VIEW.width, VIEW.height);
  for (const echo of SCENES[state.scene].echoes) {
    const read = state.echoes.includes(echo.id);
    drawEcho(m, echo, read, Math.min(1, (glowTimes[echo.id] ?? 0) / readSeconds), time);
  }
  m.save();
  m.globalCompositeOperation = 'destination-in';
  const cut = m.createRadialGradient(mx, my, r * 0.7, mx, my, r * 1.45);
  cut.addColorStop(0, 'rgba(0,0,0,1)');
  cut.addColorStop(1, 'rgba(0,0,0,0)');
  m.fillStyle = cut;
  m.fillRect(0, 0, VIEW.width, VIEW.height);
  m.restore();
  ctx.drawImage(memory.canvas, 0, 0);
  for (const echo of SCENES[state.scene].echoes) {
    if (Math.hypot(echo.at[0] - mx, echo.at[1] - 80 - my) < r * 1.1) drawEchoWords(ctx, echo, state.echoes.includes(echo.id));
  }
  // Faint sparks where unread echoes wait outside the pool: a nudge, never the answer.
  for (const echo of SCENES[state.scene].echoes) {
    if (state.echoes.includes(echo.id)) continue;
    const ex = echo.at[0];
    const ey = echo.at[1] - 70;
    if (Math.hypot(ex - mx, ey - my) < r) continue;
    const tw = 0.5 + 0.5 * Math.sin(time * 4 + ex);
    glow(ctx, ex, ey, 26 + 10 * tw, '#8ff3ff', 0.35 + 0.3 * tw);
  }
  // The rim of the pool.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,214,140,0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 8]);
  ctx.lineDashOffset = -time * 20;
  ctx.beginPath();
  ctx.arc(mx, my, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
