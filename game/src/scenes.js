// The three places of the night and their parts: each scene's hotspots (where they are, where
// Isla stands to use them, what clicking does by default), its echoes (what the Memory Lantern
// can find there) and the band of floor she can walk on. drawSceneProps paints what changes:
// items lying about, Bram, the lamp, the drawer.
import { drawBram } from './characters.js';
import { drawItemIcon } from './items.js';
import { drawLens } from './backdrops.js';
import { glow } from './paint.js';
import { flag, has } from './state.js';

/**
 * Hotspot fields: id, name, area [x, y, w, h], stand [x, y] (where Isla walks to), verb (the
 * left-click verb: talk, take, use, open, go, look), marker [x, y] (where its label sits), and
 * optional shown(state) for things that can be taken away.
 */
export const SCENES = {
  quay: {
    title: 'Saltmere Quay',
    walk: { x0: 90, x1: 1190, y0: 548, y1: 606 },
    scale: (y) => 0.9 + (y - 548) * 0.0022,
    hotspots: [
      { id: 'lamp_dark', name: 'Dark lamp house', area: [140, 30, 200, 120], stand: [250, 560], verb: 'look', marker: [238, 170] },
      { id: 'tower_door', name: 'Lighthouse door', area: [200, 424, 76, 98], stand: [250, 560], verb: 'open', marker: [238, 440] },
      { id: 'noticeboard', name: 'Ferry noticeboard', area: [368, 352, 108, 80], stand: [430, 562], verb: 'look', marker: [422, 350] },
      { id: 'crates', name: 'Fish crates', area: [534, 410, 182, 122], stand: [616, 566], verb: 'use', marker: [604, 412] },
      { id: 'pipe', name: 'Clay pipe', area: [676, 566, 60, 34], stand: [650, 592], verb: 'take', marker: [704, 572], shown: (s) => !flag(s, 'pipeTaken') },
      { id: 'bram', name: 'Bram the ferryman', area: [736, 340, 92, 220], stand: [700, 578], verb: 'talk', marker: [784, 336] },
      { id: 'rowboat', name: "Bram's rowboat", area: [956, 426, 220, 66], stand: [1060, 566], verb: 'use', marker: [980, 474] },
      { id: 'pot_rope', name: 'Lobster-pot rope', area: [1176, 430, 96, 76], stand: [1180, 560], verb: 'use', marker: [1214, 474] },
    ],
    echoes: [
      { id: 'pot', at: [1124, 600], pose: 'reach', scale: 0.95, text: '“Safe from gulls — and safe from Bram’s pockets.”', reply: "Gran dropped her spare key into the lobster pot! The rope's out of reach from here, though." },
      { id: 'bollard', at: [850, 470], pose: 'stand', scale: 0.95, text: '“The light’s for the ones still out there, Bram.”', reply: 'She used to sit right there with him. I never knew they were friends.' },
      { id: 'board', at: [470, 470], pose: 'write', scale: 0.9, text: '“Merrow due at midnight. Never let her come in dark.”', reply: 'Midnight. That gives me just over an hour.' },
    ],
  },
  study: {
    title: "The Keeper's Room",
    walk: { x0: 110, x1: 1200, y0: 544, y1: 610 },
    scale: (y) => 0.95 + (y - 544) * 0.002,
    hotspots: [
      { id: 'study_door', name: 'Door to the quay', area: [24, 250, 112, 250], stand: [130, 566], verb: 'go', marker: [80, 270] },
      { id: 'stove', name: 'Iron stove', area: [140, 160, 110, 340], stand: [226, 566], verb: 'look', marker: [195, 372] },
      { id: 'barrel', name: 'Oil barrel', area: [286, 398, 108, 116], stand: [340, 566], verb: 'use', marker: [334, 394] },
      { id: 'window', name: 'Moon window', area: [400, 110, 140, 220], stand: [470, 566], verb: 'look', marker: [470, 300] },
      { id: 'calendar', name: 'Old calendar', area: [612, 150, 92, 112], stand: [660, 566], verb: 'look', marker: [658, 296] },
      { id: 'logbook', name: "Keeper's logbook", area: [754, 346, 88, 40], stand: [800, 570], verb: 'look', marker: [798, 340] },
      { id: 'desk', name: 'Dial drawer', area: [744, 402, 212, 98], stand: [866, 574], verb: 'open', marker: [850, 412] },
      { id: 'portrait', name: "Gran's portrait", area: [1004, 120, 120, 150], stand: [1060, 574], verb: 'look', marker: [1064, 300] },
      { id: 'stair', name: 'Stair to the lamp', area: [1140, 40, 140, 470], stand: [1186, 560], verb: 'go', marker: [1196, 240] },
    ],
    echoes: [
      { id: 'calendar', at: [700, 470], pose: 'reach', scale: 1, text: '“Fourteenth of March. The Corrie. Three… one… four.”', reply: '3-1-4 — the night the Corrie went down. That has to be the drawer.' },
      { id: 'stove', at: [270, 480], pose: 'stand', scale: 1, text: '“Bram keeps the good matches. He’d trade them for that pipe he’s always losing.”', reply: "Matches from Bram, then. He'll want his pipe back first." },
      { id: 'desk', at: [960, 480], pose: 'write', scale: 1, text: '“Wick and chamois in the drawer. The drawer remembers the night.”', reply: 'The drawer remembers the night… which night?' },
    ],
  },
  lamp: {
    title: 'The Lamp Room',
    walk: { x0: 150, x1: 1180, y0: 534, y1: 612 },
    scale: (y) => 0.95 + (y - 534) * 0.002,
    hotspots: [
      { id: 'hatch', name: 'Hatch down', area: [40, 570, 190, 80], stand: [170, 586], verb: 'go', marker: [130, 572] },
      { id: 'reservoir', name: 'Oil reservoir', area: [420, 404, 100, 110], stand: [470, 566], verb: 'use', marker: [468, 400] },
      { id: 'lens', name: 'Great lens', area: [544, 160, 192, 220], stand: [640, 570], verb: 'use', marker: [800, 236] },
      { id: 'burner', name: 'Burner', area: [576, 390, 128, 124], stand: [620, 572], verb: 'use', marker: [640, 430] },
      { id: 'crank', name: 'Clockwork crank', area: [776, 390, 128, 124], stand: [840, 570], verb: 'use', marker: [840, 386] },
      { id: 'telescope', name: 'Telescope', area: [1060, 360, 150, 150], stand: [1110, 572], verb: 'look', marker: [1130, 362] },
      { id: 'ferry', name: 'The Merrow ferry', area: [990, 330, 130, 40], stand: [1080, 572], verb: 'look', marker: [1056, 326] },
    ],
    echoes: [
      { id: 'lens', at: [760, 470], pose: 'reach', scale: 1, text: '“Clean glass first, or the light just sits there and sulks.”', reply: "The lens is caked in salt. Gran's chamois would shift it." },
      { id: 'crank', at: [930, 480], pose: 'stand', scale: 1, text: '“Forty turns. A light that stands still is a lie to sailors.”', reply: 'The lens has to turn, or the ferry will read it as a house window.' },
    ],
  },
  ending: {
    title: 'Saltmere Quay, midnight',
    walk: { x0: 90, x1: 1190, y0: 548, y1: 606 },
    scale: (y) => 0.9 + (y - 548) * 0.0022,
    hotspots: [],
    echoes: [],
  },
};

export const ECHO_COUNT = Object.values(SCENES).reduce((n, s) => n + s.echoes.length, 0);
export const HOTSPOT_COUNT = Object.values(SCENES).reduce((n, s) => n + s.hotspots.length, 0);

/** The hotspots of `scene` that are there right now. */
export function liveHotspots(state) {
  return SCENES[state.scene].hotspots.filter((h) => !h.shown || h.shown(state));
}

/** The hotspot under (x, y), topmost (last listed) first, or null. */
export function hotspotAt(state, x, y) {
  const list = liveHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const [ax, ay, aw, ah] = list[i].area;
    if (x >= ax && x <= ax + aw && y >= ay && y <= ay + ah) return list[i];
  }
  return null;
}

/** Clamp a point into the scene's walkable band. */
export function clampWalk(scene, x, y) {
  const w = SCENES[scene].walk;
  return [Math.max(w.x0, Math.min(w.x1, x)), Math.max(w.y0, Math.min(w.y1, y))];
}

/** Draw the parts of the scene that change with the story, behind Isla (back) or in front (front). */
export function drawSceneProps(ctx, state, layer, time) {
  const s = state.scene;
  if (s === 'quay' || s === 'ending') {
    if (layer === 'back') {
      drawGulls(ctx, time, s === 'ending');
      if (s === 'ending' || flag(state, 'lit')) drawBeam(ctx, 238, 74, time);
      if (s === 'quay' && !flag(state, 'oilTaken')) drawItemIcon(ctx, 'oilcan', 598, 404, 42);
      if (s === 'quay' && !flag(state, 'pipeTaken')) drawItemIcon(ctx, 'pipe', 704, 584, 40);
      if (s === 'ending') drawFerry(ctx, time);
      const pipeBack = flag(state, 'pipeReturned');
      ctx.shadowColor = 'rgba(6,4,12,0.7)';
      ctx.shadowBlur = 10;
      drawBram(ctx, 784, 560, pipeBack, pipeBack ? 'warm' : 'gruff', time);
      ctx.shadowColor = 'rgba(0,0,0,0)';
      ctx.shadowBlur = 0;
      if (s === 'quay' && !flag(state, 'hookTaken')) {
        ctx.save();
        ctx.translate(1084, 444);
        ctx.rotate(-0.12);
        ctx.fillStyle = '#d8b27a';
        ctx.fillRect(-110, -3, 210, 6);
        ctx.fillStyle = '#9aa0aa';
        ctx.fillRect(96, -12, 7, 20);
        ctx.fillRect(96, -12, 14, 5);
        ctx.restore();
      }
    }
  } else if (s === 'study') {
    if (layer === 'back') {
      if (flag(state, 'drawerOpen')) {
        ctx.fillStyle = '#4a2a18';
        ctx.fillRect(764, 470, 172, 34);
        ctx.fillStyle = '#2a160c';
        ctx.fillRect(770, 474, 160, 12);
      }
      glow(ctx, 906, 346, 40, '#ffc35a', 0.5 + 0.1 * Math.sin(time * 7));
      glow(ctx, 906, 380, 170, '#ffb060', 0.28 + 0.04 * Math.sin(time * 7));
      ctx.fillStyle = '#fff2c0';
      ctx.beginPath();
      ctx.ellipse(906, 343, 3, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (s === 'lamp') {
    if (layer === 'back') {
      const lit = flag(state, 'lit');
      drawLens(ctx, flag(state, 'lensClean'), lit, time);
      if (flag(state, 'wickIn')) {
        ctx.fillStyle = '#efe6d0';
        ctx.fillRect(636, 404, 8, 14);
      }
      if (flag(state, 'reservoirFull')) {
        ctx.fillStyle = '#e8a060';
        ctx.fillRect(438, 460, 60, 20);
      }
      if (lit && flag(state, 'wound')) drawBeam(ctx, 640, 300, time);
    }
  }
}

/** The lighthouse beam sweeping across the sky from (x, y). */
function drawBeam(ctx, x, y, time) {
  const a = Math.sin(time * 0.7) * 0.5 + 0.1;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const side of [1, -1]) {
    const dir = side === 1 ? a : Math.PI + a * 0.6;
    const g = ctx.createRadialGradient(x, y, 10, x, y, 1200);
    g.addColorStop(0, 'rgba(255,232,170,0.85)');
    g.addColorStop(0.5, 'rgba(255,232,170,0.3)');
    g.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(dir - 0.11) * 1300, y + Math.sin(dir - 0.11) * 1300);
    ctx.lineTo(x + Math.cos(dir + 0.11) * 1300, y + Math.sin(dir + 0.11) * 1300);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  glow(ctx, x, y, 80, '#ffe6a0', 0.95);
}

/** Gulls wheeling over the water: simple flapping wing strokes on slow loops. */
function drawGulls(ctx, time, night) {
  ctx.save();
  ctx.strokeStyle = night ? 'rgba(220,225,240,0.8)' : 'rgba(40,24,48,0.85)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i += 1) {
    const t = time * (0.05 + i * 0.012) + i * 0.27;
    const x = 480 + ((t % 1) * 900 + i * 160) % 820;
    const y = 200 + i * 34 + Math.sin(time * 0.8 + i) * 18;
    const flap = Math.sin(time * (5 + i) + i) * 7;
    const span = 11 + i * 2;
    ctx.beginPath();
    ctx.moveTo(x - span, y - flap);
    ctx.quadraticCurveTo(x - span / 2, y - 6 - flap / 2, x, y);
    ctx.quadraticCurveTo(x + span / 2, y - 6 - flap / 2, x + span, y - flap);
    ctx.stroke();
  }
  ctx.restore();
}

/** The Merrow ferry steaming in for the ending. */
function drawFerry(ctx, time) {
  const x = 920;
  ctx.save();
  ctx.translate(x, 412 + Math.sin(time * 1.3) * 1.5);
  ctx.scale(0.6, 0.6);
  ctx.fillStyle = '#0b0e1a';
  ctx.beginPath();
  ctx.moveTo(-90, 0);
  ctx.lineTo(90, 0);
  ctx.lineTo(70, 22);
  ctx.lineTo(-74, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-40, -24, 70, 24);
  ctx.fillRect(4, -50, 14, 26);
  ctx.restore();
  for (const dx of [-18, -6, 6]) glow(ctx, x + dx, 405, 8, '#ffd27a', 0.9);
  glow(ctx, x + 48, 403, 7, '#ff5a4a', 0.8);
}
