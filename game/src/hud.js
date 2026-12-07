// Everything drawn over the scene: the top banner (place, goal, clock, progress), the dialogue
// box with the speaker's portrait, hotspot labels, the inventory strip with the lantern button,
// and the cursor, which always says what a click will do.
import { FONT, HUD, INK, STAGE, VIEW } from './config.js';
import { ITEMS, ITEM_COUNT, drawItemIcon } from './items.js';
import { ECHO_COUNT, SCENES, liveHotspots } from './scenes.js';
import { TASKS, clockText, nextGoal } from './state.js';
import { drawLanternBody } from './characters.js';
import { roundRect } from './paint.js';
import { wrapText } from './lantern.js';

const SPEAKERS = {
  isla: { name: 'Isla', colour: '#7fd0c8' },
  bram: { name: 'Bram', colour: '#f2c14a' },
  gran: { name: 'Gran’s echo', colour: INK.ghost },
};

/** The verb a left-click on hotspot `h` shows, with a held item or without. */
export function verbFor(h, held) {
  if (held) return `Use ${ITEMS[held].name} on ${h.name}`;
  const word = { talk: 'Talk to', take: 'Take', use: 'Use', open: 'Open', go: 'Go to', look: 'Look at' }[h.verb];
  return `${word} ${h.name}`;
}

export function drawBanner(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, HUD.bannerHeight);
  g.addColorStop(0, 'rgba(10,8,18,0.96)');
  g.addColorStop(1, 'rgba(24,18,30,0.92)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, HUD.bannerHeight);
  ctx.fillStyle = '#a07a34';
  ctx.fillRect(0, HUD.bannerHeight - 2, VIEW.width, 2);
  ctx.textBaseline = 'middle';
  ctx.font = FONT.title;
  ctx.fillStyle = INK.amber;
  ctx.textAlign = 'left';
  ctx.fillText('SALTMERE LANTERN', 16, 23);
  ctx.font = FONT.label;
  ctx.fillStyle = INK.text;
  ctx.fillText(`·  ${SCENES[state.scene].title}`, 284, 24);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`Goal: ${nextGoal(state)}`, 690, 24);
  ctx.textAlign = 'right';
  ctx.fillStyle = INK.text;
  ctx.fillText(`${clockText(state.clock)}  ·  Echoes ${state.echoes.length}/${ECHO_COUNT}  ·  Tasks ${state.tasks.length}/${TASKS.length}`, VIEW.width - 16, 24);
  ctx.textBaseline = 'alphabetic';
}

/** A small round portrait of who is speaking. */
function drawPortrait(ctx, who, x, y) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.fillStyle = who === 'gran' ? '#0d3340' : '#2a2030';
  ctx.fill();
  ctx.clip();
  if (who === 'isla') {
    ctx.fillStyle = '#1f6f78';
    ctx.fillRect(x - 30, y + 14, 60, 20);
    ctx.fillStyle = '#c8352e';
    ctx.fillRect(x - 16, y + 10, 32, 8);
    ctx.fillStyle = '#e9b98f';
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6a3a22';
    ctx.beginPath();
    ctx.ellipse(x - 10, y, 7, 13, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x, y - 12, 16, 10, 0, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 3, y - 25, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (who === 'bram') {
    ctx.fillStyle = '#e8b52a';
    ctx.fillRect(x - 30, y + 16, 60, 20);
    ctx.fillStyle = '#d9a07a';
    ctx.beginPath();
    ctx.ellipse(x, y, 15, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eeeae0';
    ctx.beginPath();
    ctx.moveTo(x - 15, y);
    ctx.quadraticCurveTo(x, y + 34, x + 15, y);
    ctx.fill();
    ctx.fillStyle = '#e8b52a';
    ctx.beginPath();
    ctx.ellipse(x, y - 14, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y - 18, 16, 11, 0, Math.PI, 0);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(140,240,255,0.7)';
    ctx.beginPath();
    ctx.arc(x, y + 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 6, y - 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 22, y + 18, 44, 20);
  }
  ctx.restore();
  ctx.strokeStyle = SPEAKERS[who].colour;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.stroke();
}

/** The dialogue box near the top of the stage, typed out quickly. */
export function drawDialogue(ctx, line) {
  if (!line) return;
  const x = 372;
  const y = STAGE.top + 10;
  const w = VIEW.width - x - 16;
  const sp = SPEAKERS[line.who];
  ctx.font = line.who === 'gran' ? FONT.echo : FONT.body;
  const lines = wrapText(ctx, line.text, w - 110);
  const h = Math.max(HUD.dialogueHeight - 10, 46 + lines.length * 24);
  ctx.fillStyle = line.who === 'gran' ? 'rgba(4,26,36,0.9)' : 'rgba(14,10,20,0.88)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = sp.colour;
  ctx.lineWidth = 2;
  ctx.stroke();
  drawPortrait(ctx, line.who, x + 44, y + h / 2);
  ctx.font = FONT.label;
  ctx.fillStyle = sp.colour;
  ctx.textAlign = 'left';
  ctx.fillText(sp.name, x + 90, y + 26);
  ctx.font = line.who === 'gran' ? FONT.echo : FONT.body;
  ctx.fillStyle = line.who === 'gran' ? INK.ghost : INK.text;
  const shown = Math.floor(line.age * 90);
  let left = shown;
  lines.forEach((l, i) => {
    const part = l.slice(0, Math.max(0, left));
    left -= l.length + 1;
    ctx.fillText(part, x + 90, y + 52 + i * 24);
  });
  ctx.font = FONT.small;
  ctx.fillStyle = INK.dim;
  ctx.textAlign = 'right';
  ctx.fillText('click ▸', x + w - 12, y + h - 10);
  ctx.textAlign = 'left';
}

/** A pill label with a glowing dot, for one hotspot. */
function drawLabel(ctx, h, active) {
  const [mx, my] = h.marker;
  ctx.font = FONT.label;
  const tw = ctx.measureText(h.name).width;
  const w = tw + 34;
  const x = Math.max(6, Math.min(VIEW.width - w - 6, mx - w / 2));
  const y = my - 30;
  ctx.fillStyle = active ? 'rgba(255,214,120,0.95)' : 'rgba(16,12,22,0.82)';
  roundRect(ctx, x, y, w, 26, 13);
  ctx.fill();
  ctx.strokeStyle = active ? '#fff2c0' : 'rgba(255,214,120,0.85)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = active ? '#2a1a0a' : INK.hot;
  ctx.beginPath();
  ctx.arc(x + 14, y + 13, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = active ? '#2a1a0a' : INK.text;
  ctx.textAlign = 'left';
  ctx.fillText(h.name, x + 24, y + 19);
}

/** Labels for every hotspot (Tab held), or just the hovered one; plus a glint on each. */
export function drawHotspotHints(ctx, state, hovered, showAll, time) {
  if (state.ended) return;
  for (const h of liveHotspots(state)) {
    const [mx, my] = h.marker;
    const pulse = 0.5 + 0.5 * Math.sin(time * 3 + mx * 0.05);
    ctx.fillStyle = `rgba(255,224,140,${0.35 + 0.4 * pulse})`;
    ctx.beginPath();
    ctx.arc(mx, my + 12, 3 + pulse * 2, 0, Math.PI * 2);
    ctx.fill();
    if (showAll || h === hovered) drawLabel(ctx, h, h === hovered);
  }
}

/** The bottom strip: Memory Lantern button, eight item slots, and the controls. */
export function drawStrip(ctx, state, hoverSlot) {
  const top = VIEW.height - HUD.stripHeight;
  const g = ctx.createLinearGradient(0, top, 0, VIEW.height);
  g.addColorStop(0, '#2a1d16');
  g.addColorStop(1, '#140d0a');
  ctx.fillStyle = g;
  ctx.fillRect(0, top, VIEW.width, HUD.stripHeight);
  ctx.fillStyle = '#a07a34';
  ctx.fillRect(0, top, VIEW.width, 3);
  // Lantern button.
  const on = state.lantern;
  ctx.fillStyle = on ? 'rgba(60,180,200,0.35)' : 'rgba(255,255,255,0.06)';
  roundRect(ctx, 10, top + 12, 164, 80, 10);
  ctx.fill();
  ctx.strokeStyle = on ? INK.ghost : '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawLanternBody(ctx, 38, top + 30, on ? 1 : 0.2);
  ctx.font = '700 14px Georgia, serif';
  ctx.fillStyle = on ? INK.ghost : INK.amber;
  ctx.textAlign = 'left';
  ctx.fillText('MEMORY', 62, top + 40);
  ctx.fillText('LANTERN', 62, top + 58);
  ctx.font = FONT.small;
  ctx.fillStyle = INK.text;
  ctx.fillText(on ? '[Space] ON' : '[Space] off', 62, top + 78);
  // Item slots.
  for (let i = 0; i < ITEM_COUNT; i += 1) {
    const r = slotRect(i);
    const item = state.inventory[i];
    const held = item && state.held === item;
    ctx.fillStyle = held ? 'rgba(255,214,120,0.35)' : hoverSlot === i && item ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.35)';
    roundRect(ctx, r[0], r[1], r[2], r[3], 9);
    ctx.fill();
    ctx.strokeStyle = held ? INK.hot : 'rgba(160,122,52,0.7)';
    ctx.lineWidth = held ? 3 : 1.5;
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r[0] + r[2] / 2, r[1] + r[3] / 2 - 6, 50);
      ctx.font = '12px Georgia, serif';
      ctx.fillStyle = INK.text;
      ctx.textAlign = 'center';
      ctx.fillText(shortName(item), r[0] + r[2] / 2, r[1] + r[3] - 6);
    } else {
      ctx.font = FONT.small;
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.textAlign = 'center';
      ctx.fillText(String(i + 1), r[0] + r[2] / 2, r[1] + r[3] / 2 + 5);
    }
  }
  // Controls.
  ctx.textAlign = 'left';
  ctx.font = FONT.small;
  ctx.fillStyle = INK.dim;
  const x = 872;
  const label = state.held ? `Holding: ${ITEMS[state.held].name} — click where to use it` : 'Click an item to hold it, then click where to use it';
  ctx.fillStyle = state.held ? INK.hot : INK.text;
  ctx.fillText(label, x, top + 30);
  ctx.fillStyle = INK.dim;
  ctx.fillText('Left-click: walk / use   ·   Right-click: look closely', x, top + 52);
  ctx.fillText('Tab: show hotspots  ·  Double-click: dash  ·  M: sound', x, top + 74);
  ctx.fillText('Space: Memory Lantern — rest its light on a glimmer', x, top + 96);
}

function shortName(item) {
  return { pipe: 'Clay pipe', boathook: 'Boathook', key: 'Brass key', oilcan: 'Oil can', oilfull: 'Lamp oil', wick: 'Wick', cloth: 'Chamois', matches: 'Matches' }[item];
}

/** Where item slot i sits: [x, y, w, h]. */
export function slotRect(i) {
  const top = VIEW.height - HUD.stripHeight;
  return [186 + i * (HUD.slotSize + HUD.slotGap), top + 14, HUD.slotSize, HUD.slotSize + 2];
}

/** The slot under (x, y), or -1. */
export function slotAt(x, y) {
  for (let i = 0; i < ITEM_COUNT; i += 1) {
    const r = slotRect(i);
    if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) return i;
  }
  return -1;
}

export function lanternButtonAt(x, y) {
  const top = VIEW.height - HUD.stripHeight;
  return x >= 10 && x <= 174 && y >= top + 12 && y <= top + 92;
}

/** The cursor: an arrow to walk, a hand, a speech mark, a door, an eye, the held item, or the lantern. */
export function drawCursor(ctx, state, x, y, hovered) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  const verb = hovered ? hovered.verb : 'walk';
  if (state.held) {
    drawItemIcon(ctx, state.held, 14, 14, 34);
    ctx.strokeStyle = hovered ? INK.hot : 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(14, 14, 22, 0, Math.PI * 2);
    ctx.stroke();
  } else if (state.lantern && !hovered) {
    drawLanternBody(ctx, 0, -14, 1);
  } else {
    ctx.fillStyle = '#fff4dc';
    ctx.strokeStyle = '#1a1008';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (verb === 'walk') {
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 22);
      ctx.lineTo(6, 16);
      ctx.lineTo(11, 26);
      ctx.lineTo(15, 24);
      ctx.lineTo(10, 14);
      ctx.lineTo(18, 14);
      ctx.closePath();
    } else if (verb === 'talk') {
      ctx.ellipse(10, 6, 16, 11, 0, 0, Math.PI * 2);
      ctx.moveTo(2, 14);
      ctx.lineTo(-4, 24);
      ctx.lineTo(10, 16);
    } else if (verb === 'go') {
      ctx.moveTo(-4, -6);
      ctx.lineTo(10, -6);
      ctx.lineTo(10, -14);
      ctx.lineTo(26, 2);
      ctx.lineTo(10, 18);
      ctx.lineTo(10, 10);
      ctx.lineTo(-4, 10);
      ctx.closePath();
    } else if (verb === 'look') {
      ctx.ellipse(10, 4, 16, 9, 0, 0, Math.PI * 2);
    } else {
      // A hand: palm and three fingers.
      ctx.roundRect(0, 6, 20, 18, 6);
      ctx.roundRect(1, -8, 5, 16, 2.5);
      ctx.roundRect(7, -11, 5, 18, 2.5);
      ctx.roundRect(13, -8, 5, 16, 2.5);
    }
    ctx.fill();
    ctx.stroke();
    if (verb === 'look') {
      ctx.fillStyle = '#1a1008';
      ctx.beginPath();
      ctx.arc(10, 4, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  if (hovered) {
    const text = verbFor(hovered, state.held);
    ctx.font = FONT.label;
    const w = ctx.measureText(text).width + 20;
    const lx = Math.max(6, Math.min(VIEW.width - w - 6, x + 24));
    const ly = Math.max(STAGE.top + 4, y + 30);
    ctx.fillStyle = 'rgba(16,12,22,0.9)';
    roundRect(ctx, lx, ly, w, 26, 8);
    ctx.fill();
    ctx.strokeStyle = INK.hot;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = INK.hot;
    ctx.textAlign = 'left';
    ctx.fillText(text, lx + 10, ly + 19);
  }
}

/** Floating notes: an item picked up, a task done. */
export function drawToasts(ctx, state, events) {
  let row = 0;
  for (const e of events) {
    const a = Math.min(1, 2.2 - e.age);
    const text = e.text === 'task' ? `Task done  ·  ${state.tasks.length}/${TASKS.length}` : `Picked up: ${ITEMS[e.text.slice(2)]?.name ?? ''}`;
    ctx.font = FONT.label;
    const w = ctx.measureText(text).width + 28;
    const x = VIEW.width / 2 - w / 2;
    const y = STAGE.bottom - 50 - row * 34 - e.age * 14;
    ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = e.text === 'task' ? 'rgba(60,120,70,0.92)' : 'rgba(120,80,20,0.92)';
    roundRect(ctx, x, y, w, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#fff4dc';
    ctx.textAlign = 'center';
    ctx.fillText(text, VIEW.width / 2, y + 20);
    ctx.globalAlpha = 1;
    row += 1;
  }
  ctx.textAlign = 'left';
}
