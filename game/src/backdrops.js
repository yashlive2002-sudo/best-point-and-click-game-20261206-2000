// The painted backgrounds, one function per place. Each paints once into an offscreen layer with
// a fixed seed (so it is the same every time) and the scene draws that layer every frame. Moving
// light (the lamp, the beam, the sea's shimmer) is drawn on top by scenes.js, not baked in here.
import { VIEW } from './config.js';
import { seededRandom, between } from './random.js';
import { brushFill, cloudBank, contactShadow, glow, grain, makeLayer, mix, polyPath, vGradient, vignette, waterGlints, jitter } from './paint.js';

const W = VIEW.width;
const H = VIEW.height;

/** The lighthouse tower on the quay: white with rust bands, its gallery and lamp house on top. */
function paintTower(ctx, rng, night) {
  const baseY = 520;
  const topY = 92;
  const cx = 238;
  const bw = 112;
  const tw = 70;
  const tower = (c) => polyPath(c, [[cx - bw, baseY], [cx - tw, topY + 60], [cx + tw, topY + 60], [cx + bw, baseY]]);
  brushFill(ctx, rng, tower, night ? '#7d8aa6' : '#e9dccb', { count: 520, size: 12, amount: 0.1, angle: Math.PI / 2, bounds: [cx - bw, topY, bw * 2, baseY - topY] });
  // Rust bands.
  for (const [y0, y1] of [[180, 228], [310, 362]]) {
    const k0 = (y0 - (topY + 60)) / (baseY - topY - 60);
    const k1 = (y1 - (topY + 60)) / (baseY - topY - 60);
    const w0 = tw + (bw - tw) * k0;
    const w1 = tw + (bw - tw) * k1;
    brushFill(ctx, rng, (c) => polyPath(c, [[cx - w0, y0], [cx + w0, y0], [cx + w1, y1], [cx - w1, y1]]), night ? '#5a3040' : '#b4532a', { count: 120, size: 10, amount: 0.12, bounds: [cx - bw, y0, bw * 2, y1 - y0] });
  }
  // Shade the sea-facing side: light comes from the sunset on the right.
  ctx.save();
  tower(ctx);
  ctx.clip();
  const shade = ctx.createLinearGradient(cx - bw, 0, cx + bw, 0);
  shade.addColorStop(0, night ? 'rgba(8,12,30,0.55)' : 'rgba(40,20,60,0.45)');
  shade.addColorStop(0.6, 'rgba(0,0,0,0)');
  shade.addColorStop(1, night ? 'rgba(120,160,220,0.12)' : 'rgba(255,170,90,0.28)');
  ctx.fillStyle = shade;
  ctx.fillRect(cx - bw, topY, bw * 2, baseY - topY);
  ctx.restore();
  // Gallery rail and lamp house.
  ctx.fillStyle = '#2a2230';
  ctx.fillRect(cx - tw - 22, topY + 52, (tw + 22) * 2, 12);
  for (let x = cx - tw - 20; x <= cx + tw + 20; x += 11) ctx.fillRect(x, topY + 30, 3, 24);
  ctx.fillRect(cx - tw - 22, topY + 28, (tw + 22) * 2, 4);
  ctx.fillStyle = night ? '#1a2238' : '#2d2a3e';
  ctx.fillRect(cx - 44, topY - 6, 88, 38);
  ctx.fillStyle = '#3b2b33';
  ctx.beginPath();
  ctx.moveTo(cx - 54, topY - 4);
  ctx.lineTo(cx, topY - 46);
  ctx.lineTo(cx + 54, topY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 2, topY - 62, 4, 18);
  // Little windows up the tower.
  for (const y of [260, 400]) {
    ctx.fillStyle = night ? '#ffcf7a' : '#33283a';
    ctx.fillRect(cx - 8, y, 16, 26);
  }
  // Door.
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.moveTo(cx - 30, baseY);
  ctx.lineTo(cx - 30, 448);
  ctx.quadraticCurveTo(cx, 420, cx + 30, 448);
  ctx.lineTo(cx + 30, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4a2c';
  ctx.lineWidth = 3;
  for (let x = cx - 20; x <= cx + 20; x += 13) {
    ctx.beginPath();
    ctx.moveTo(x, baseY - 2);
    ctx.lineTo(x, 440);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(cx + 18, 484, 4, 0, Math.PI * 2);
  ctx.fill();
}

/** Saltmere Quay: the dark lighthouse left, a sunset sea right, a wooden pier and Bram's bollard. */
export function paintQuay({ night = false } = {}) {
  const { canvas, ctx } = makeLayer(W, H);
  const rng = seededRandom(night ? 77 : 41);
  // Sky.
  vGradient(ctx, 0, 0, W, 430, night
    ? [[0, '#050a1c'], [0.55, '#14204a'], [1, '#2d3d6e']]
    : [[0, '#1b1f45'], [0.38, '#5b3f78'], [0.72, '#d9736a'], [1, '#ffb466']]);
  if (night) {
    for (let i = 0; i < 160; i += 1) {
      ctx.fillStyle = `rgba(255,255,240,${between(rng, 0.2, 0.9)})`;
      ctx.fillRect(between(rng, 0, W), between(rng, 0, 360), 1.6, 1.6);
    }
    glow(ctx, 1010, 120, 90, '#dfe8ff', 0.5);
    ctx.fillStyle = '#f4f1e0';
    ctx.beginPath();
    ctx.arc(1010, 120, 26, 0, Math.PI * 2);
    ctx.fill();
  } else {
    glow(ctx, 990, 392, 260, '#ffb057', 0.75);
    ctx.fillStyle = '#ffe2a0';
    ctx.beginPath();
    ctx.arc(990, 394, 44, Math.PI, 0);
    ctx.fill();
  }
  cloudBank(ctx, rng, 520, 150, 700, night ? '#1d2a55' : '#6c4a82', night ? '#41558f' : '#ff9c6b', 16);
  cloudBank(ctx, rng, 760, 270, 520, night ? '#24305e' : '#a15a77', night ? '#4d63a0' : '#ffc07a', 12);
  // Far headlands.
  brushFill(ctx, rng, (c) => polyPath(c, [[380, 410], [520, 372], [640, 388], [760, 360], [880, 396], [940, 410]]), night ? '#151a33' : '#4a3157', { count: 60, size: 10, bounds: [380, 350, 560, 70] });
  brushFill(ctx, rng, (c) => polyPath(c, [[1100, 410], [1180, 384], [1280, 376], [1280, 410]]), night ? '#121630' : '#3f2a4d', { count: 30, size: 10, bounds: [1100, 370, 180, 40] });
  // Sea.
  vGradient(ctx, 0, 408, W, 312, night
    ? [[0, '#203763'], [1, '#081022']]
    : [[0, '#e48d6a'], [0.15, '#8d5a77'], [0.5, '#2e4d6e'], [1, '#13283f']]);
  waterGlints(ctx, rng, 330, 412, 950, 200, night ? '#a9c4ff' : '#ffd08a', night ? 1010 : 990, 260);
  // Rocks under the tower.
  brushFill(ctx, rng, (c) => polyPath(c, [[0, 480], [60, 430], [150, 452], [330, 440], [420, 470], [440, 540], [0, 560]]), night ? '#1c1f30' : '#3d3244', { count: 200, size: 12, bounds: [0, 420, 450, 140] });
  paintTower(ctx, rng, night);
  // Stone quay.
  brushFill(ctx, rng, (c) => polyPath(c, [[0, 520], [860, 500], [900, 720], [0, 720]]), night ? '#33334a' : '#6f6070', { count: 700, size: 13, amount: 0.14, bounds: [0, 500, 900, 220] });
  ctx.strokeStyle = night ? 'rgba(10,12,24,0.5)' : 'rgba(40,28,40,0.45)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 6; row += 1) {
    const y = 530 + row * 34;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(880, y - 18 + row * 3);
    ctx.stroke();
    for (let x = (row % 2) * 60; x < 880; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, y - x * 0.02);
      ctx.lineTo(x + 8, y + 32 - x * 0.02);
      ctx.stroke();
    }
  }
  // Bram's rowboat, the Patience, moored just beyond the pier's far edge.
  ctx.save();
  ctx.translate(1080, 486);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 130, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  brushFill(ctx, rng, (c) => { c.beginPath(); c.moveTo(-124, -34); c.quadraticCurveTo(0, 14, 124, -40); c.lineTo(112, -50); c.quadraticCurveTo(0, -36, -110, -44); c.closePath(); }, night ? '#3a2430' : '#2f6d6a', { count: 70, size: 10, bounds: [-130, -56, 260, 70] });
  ctx.fillStyle = night ? '#6a4a50' : '#e8d6a8';
  ctx.beginPath();
  ctx.moveTo(-112, -46);
  ctx.quadraticCurveTo(0, -32, 114, -50);
  ctx.lineTo(114, -44);
  ctx.quadraticCurveTo(0, -26, -112, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = night ? '#d8c8b0' : '#fff4dc';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('PATIENCE', -30, -14);
  ctx.restore();
  // Wooden pier to the right.
  brushFill(ctx, rng, (c) => polyPath(c, [[820, 498], [1280, 488], [1280, 600], [840, 612]]), night ? '#3a2e36' : '#8a5a3c', { count: 380, size: 16, amount: 0.15, angle: 0, bounds: [820, 486, 460, 130] });
  ctx.strokeStyle = night ? 'rgba(10,8,14,0.6)' : 'rgba(50,24,14,0.55)';
  for (let x = 860; x < 1280; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, 497 - (x - 820) * 0.02);
    ctx.lineTo(x + 6, 610 - (x - 820) * 0.02);
    ctx.stroke();
  }
  // Pier posts in the water.
  for (const x of [880, 1010, 1140, 1262]) {
    ctx.fillStyle = night ? '#1b1418' : '#3e2619';
    ctx.fillRect(x, 606, 16, 114);
  }
  vGradient(ctx, 840, 612, 440, 108, night ? [[0, '#0c1630'], [1, '#050a18']] : [[0, '#1e3954'], [1, '#0f1f33']]);
  waterGlints(ctx, rng, 840, 618, 440, 100, night ? '#7fa0e0' : '#ffbb7a', 1100, 60);
  // Fish crates (stacked) by the noticeboard.
  for (const [x, y, w, h] of [[540, 470, 92, 60], [560, 420, 74, 52], [640, 488, 70, 46]]) {
    brushFill(ctx, rng, (c) => c.rect(x, y, w, h), night ? '#4b3a2c' : '#9a6b3f', { count: 60, size: 9, bounds: [x, y, w, h] });
    ctx.strokeStyle = 'rgba(40,20,10,0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.beginPath();
    ctx.moveTo(x, y + h / 2);
    ctx.lineTo(x + w, y + h / 2);
    ctx.stroke();
  }
  contactShadow(ctx, 600, 532, 90, 12, 0.4);
  // Noticeboard on a post.
  ctx.fillStyle = '#3e2a1c';
  ctx.fillRect(418, 400, 8, 120);
  brushFill(ctx, rng, (c) => c.rect(376, 360, 92, 64), '#c9a878', { count: 50, size: 7, bounds: [376, 360, 92, 64] });
  ctx.strokeStyle = '#4b3020';
  ctx.lineWidth = 4;
  ctx.strokeRect(376, 360, 92, 64);
  ctx.fillStyle = 'rgba(60,40,30,0.75)';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(386, 372 + i * 12, 60 - i * 9, 4);
  // Bram's bollard.
  ctx.fillStyle = night ? '#1d1d28' : '#2c2a35';
  ctx.beginPath();
  ctx.ellipse(780, 548, 30, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(752, 512, 56, 36);
  ctx.beginPath();
  ctx.ellipse(780, 512, 32, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Post at the pier's far corner, its rope running down into the water to the lobster pot.
  ctx.fillStyle = night ? '#1b1418' : '#4a2c1c';
  ctx.fillRect(1228, 440, 18, 62);
  ctx.fillStyle = night ? '#2a2026' : '#6a4028';
  ctx.fillRect(1226, 436, 22, 8);
  ctx.strokeStyle = '#e2cc9e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1232, 452);
  ctx.quadraticCurveTo(1206, 450, 1192, 470);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,190,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(1190, 472, 16, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(1190, 472, 28, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  vignette(ctx, 0, 0, W, H, night ? 0.6 : 0.45);
  grain(ctx, rng, 0.06);
  return canvas;
}

/** The keeper's room at the foot of the tower: stone walls, moon window, desk, stove, barrel, stair. */
export function paintStudy() {
  const { canvas, ctx } = makeLayer(W, H);
  const rng = seededRandom(1203);
  // Curved stone wall.
  vGradient(ctx, 0, 0, W, 500, [[0, '#1c1a2a'], [0.5, '#3a3040'], [1, '#4a3a3c']]);
  for (let row = 0; row < 12; row += 1) {
    const y = 40 + row * 38;
    for (let col = -1; col < 16; col += 1) {
      const x = col * 92 + (row % 2) * 46 + between(rng, -6, 6);
      const curve = Math.sin(((x + 46) / W) * Math.PI) * 22;
      brushFill(ctx, rng, (c) => { c.beginPath(); c.ellipse(x + 44, y + 16 + curve * 0.2, 44, 17, 0, 0, Math.PI * 2); }, jitter(rng, '#5a4a54', 0.1), { count: 14, size: 10, alpha: 0.3, bounds: [x, y, 92, 36] });
    }
  }
  // Warm light from the stove on the left, cold moonlight from the window.
  glow(ctx, 190, 420, 360, '#ff8a3d', 0.45);
  glow(ctx, 470, 230, 300, '#7fb6ff', 0.3);
  // Arched window with the moon.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(400, 330);
  ctx.lineTo(400, 180);
  ctx.arc(470, 180, 70, Math.PI, 0);
  ctx.lineTo(540, 330);
  ctx.closePath();
  ctx.clip();
  vGradient(ctx, 400, 100, 140, 230, [[0, '#0c1636'], [1, '#2f4a7d']]);
  ctx.fillStyle = '#f2f0dc';
  ctx.beginPath();
  ctx.arc(492, 168, 22, 0, Math.PI * 2);
  ctx.fill();
  waterGlints(ctx, rng, 400, 280, 140, 50, '#bcd2ff', 492, 30);
  ctx.restore();
  ctx.strokeStyle = '#2a1e22';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(400, 330);
  ctx.lineTo(400, 180);
  ctx.arc(470, 180, 70, Math.PI, 0);
  ctx.lineTo(540, 330);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(470, 110);
  ctx.lineTo(470, 330);
  ctx.moveTo(400, 230);
  ctx.lineTo(540, 230);
  ctx.stroke();
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(388, 330, 164, 14);
  // Floorboards.
  brushFill(ctx, rng, (c) => c.rect(0, 470, W, 250), '#5a3a2a', { count: 600, size: 22, amount: 0.12, angle: 0.04, bounds: [0, 470, W, 250] });
  ctx.strokeStyle = 'rgba(25,12,8,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const y = 482 + i * 30;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y + 4);
    ctx.stroke();
  }
  // Rag rug.
  brushFill(ctx, rng, (c) => { c.beginPath(); c.ellipse(660, 572, 210, 44, 0, 0, Math.PI * 2); }, '#7a3b3b', { count: 160, size: 12, amount: 0.2, bounds: [450, 528, 420, 90] });
  // Door back to the quay (far left).
  brushFill(ctx, rng, (c) => { c.beginPath(); c.moveTo(24, 500); c.lineTo(24, 290); c.quadraticCurveTo(80, 240, 136, 290); c.lineTo(136, 500); c.closePath(); }, '#3c2418', { count: 80, size: 10, angle: Math.PI / 2, bounds: [24, 240, 112, 260] });
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(120, 400, 5, 0, Math.PI * 2);
  ctx.fill();
  // Iron stove.
  ctx.fillStyle = '#1b1a20';
  ctx.fillRect(176, 160, 22, 230);
  brushFill(ctx, rng, (c) => { c.beginPath(); c.roundRect(140, 380, 110, 120, 12); }, '#25242c', { count: 70, size: 8, bounds: [140, 380, 110, 120] });
  ctx.fillStyle = '#ff7a2a';
  ctx.fillRect(166, 430, 58, 22);
  glow(ctx, 195, 441, 70, '#ff7a2a', 0.6);
  contactShadow(ctx, 195, 502, 80, 12, 0.5);
  // Oil barrel.
  brushFill(ctx, rng, (c) => { c.beginPath(); c.roundRect(286, 400, 92, 112, 14); }, '#4f5a3a', { count: 90, size: 9, angle: Math.PI / 2, bounds: [286, 400, 92, 112] });
  ctx.strokeStyle = '#2a2e1e';
  ctx.lineWidth = 5;
  for (const y of [420, 490]) {
    ctx.beginPath();
    ctx.moveTo(286, y);
    ctx.lineTo(378, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#b08a3a';
  ctx.fillRect(374, 470, 18, 8);
  contactShadow(ctx, 332, 514, 70, 10, 0.5);
  // Wall calendar.
  brushFill(ctx, rng, (c) => c.rect(612, 150, 92, 112), '#e9dcc0', { count: 40, size: 6, bounds: [612, 150, 92, 112] });
  ctx.fillStyle = '#9a2f2f';
  ctx.fillRect(612, 150, 92, 22);
  ctx.fillStyle = 'rgba(60,40,30,0.7)';
  for (let r = 0; r < 4; r += 1) for (let c = 0; c < 5; c += 1) ctx.fillRect(620 + c * 16, 184 + r * 18, 10, 9);
  // Portrait of Gran.
  ctx.fillStyle = '#6b4a22';
  ctx.fillRect(1004, 120, 120, 150);
  vGradient(ctx, 1014, 130, 100, 130, [[0, '#2f3d4a'], [1, '#1a2230']]);
  ctx.fillStyle = '#c9b8a0';
  ctx.beginPath();
  ctx.ellipse(1064, 176, 20, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.ellipse(1064, 156, 24, 14, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3b5a6a';
  ctx.beginPath();
  ctx.moveTo(1026, 262);
  ctx.quadraticCurveTo(1064, 190, 1102, 262);
  ctx.fill();
  // Desk with its drawer of three dials.
  brushFill(ctx, rng, (c) => c.rect(730, 380, 240, 22), '#6b3f24', { count: 50, size: 12, bounds: [730, 380, 240, 22] });
  brushFill(ctx, rng, (c) => c.rect(744, 402, 212, 98), '#5a321c', { count: 90, size: 12, bounds: [744, 402, 212, 98] });
  ctx.fillStyle = '#3a2014';
  ctx.fillRect(770, 420, 160, 50);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = '#c9a03a';
    ctx.beginPath();
    ctx.arc(810 + i * 40, 445, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a10';
    ctx.fillRect(808 + i * 40, 436, 4, 9);
  }
  contactShadow(ctx, 850, 506, 140, 12, 0.5);
  // Logbook and candle stub on the desk.
  ctx.fillStyle = '#2d4a5a';
  ctx.fillRect(760, 364, 76, 18);
  ctx.fillStyle = '#efe3c4';
  ctx.fillRect(764, 360, 68, 6);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(900, 350, 12, 32);
  // Spiral stair up (right edge).
  for (let i = 0; i < 9; i += 1) {
    const y = 500 - i * 52;
    const x = 1110 + Math.sin(i * 0.9) * 40;
    brushFill(ctx, rng, (c) => { c.beginPath(); c.moveTo(1280, y); c.lineTo(x, y - 6); c.lineTo(x + 10, y + 16); c.lineTo(1280, y + 20); c.closePath(); }, '#6e6470', { count: 18, size: 8, bounds: [x, y - 10, 1280 - x, 34] });
  }
  ctx.fillStyle = '#2b2430';
  ctx.fillRect(1250, 0, 30, 520);
  vignette(ctx, 0, 0, W, H, 0.55);
  grain(ctx, rng, 0.06);
  return canvas;
}

/** The lamp room at the top: glass all round, the night sea, and the great lens in the middle. */
export function paintLampRoom() {
  const { canvas, ctx } = makeLayer(W, H);
  const rng = seededRandom(909);
  vGradient(ctx, 0, 0, W, H, [[0, '#060b1e'], [0.55, '#142450'], [1, '#0b1226']]);
  for (let i = 0; i < 220; i += 1) {
    ctx.fillStyle = `rgba(255,255,240,${between(rng, 0.15, 0.85)})`;
    ctx.fillRect(between(rng, 0, W), between(rng, 40, 330), 1.5, 1.5);
  }
  // Horizon and sea seen through the glass.
  vGradient(ctx, 0, 330, W, 160, [[0, '#1c3260'], [1, '#08142c']]);
  waterGlints(ctx, rng, 0, 336, W, 140, '#9fb8ff', 1050, 180);
  // The ferry far out: a dark hull with two lit portholes.
  ctx.fillStyle = '#0a0d18';
  ctx.beginPath();
  ctx.moveTo(1000, 352);
  ctx.lineTo(1110, 352);
  ctx.lineTo(1096, 364);
  ctx.lineTo(1012, 364);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1030, 338, 44, 14);
  for (const x of [1040, 1060, 1082]) glow(ctx, x, 357, 10, '#ffd27a', 0.9);
  // Window mullions.
  ctx.fillStyle = '#1b1820';
  for (const x of [0, 210, 430, 850, 1070, 1270]) ctx.fillRect(x, 40, 14, 470);
  ctx.fillRect(0, 40, W, 16);
  ctx.fillRect(0, 300, W, 10);
  // Iron floor grate.
  brushFill(ctx, rng, (c) => c.rect(0, 500, W, 220), '#2c2a34', { count: 300, size: 18, amount: 0.12, bounds: [0, 500, W, 220] });
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  for (let x = -200; x < W + 200; x += 46) {
    ctx.beginPath();
    ctx.moveTo(640 + (x - 640) * 0.5, 500);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }
  for (let y = 520; y < 720; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Brass rail around the lens.
  ctx.strokeStyle = '#a07a34';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(640, 512, 300, 40, 0, Math.PI * 0.05, Math.PI * 0.95);
  ctx.stroke();
  // Pedestal.
  brushFill(ctx, rng, (c) => polyPath(c, [[560, 520], [580, 400], [700, 400], [720, 520]]), '#3b3646', { count: 90, size: 9, angle: Math.PI / 2, bounds: [560, 400, 160, 120] });
  contactShadow(ctx, 640, 524, 140, 16, 0.6);
  // Oil reservoir, left of the pedestal.
  brushFill(ctx, rng, (c) => { c.beginPath(); c.roundRect(420, 410, 96, 104, 18); }, '#7a6a3a', { count: 80, size: 8, angle: Math.PI / 2, bounds: [420, 410, 96, 104] });
  ctx.strokeStyle = '#3a301a';
  ctx.lineWidth = 3;
  ctx.strokeRect(436, 432, 64, 50);
  ctx.strokeStyle = '#9a8a5a';
  ctx.beginPath();
  ctx.moveTo(516, 460);
  ctx.quadraticCurveTo(548, 470, 574, 440);
  ctx.stroke();
  // Clockwork crank, right of the pedestal.
  brushFill(ctx, rng, (c) => c.rect(780, 420, 120, 90), '#3d3a48', { count: 60, size: 8, bounds: [780, 420, 120, 90] });
  ctx.strokeStyle = '#b8903a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(840, 452, 22, 0, Math.PI * 2);
  ctx.stroke();
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(840 + Math.cos(ang) * 22, 452 + Math.sin(ang) * 22);
    ctx.lineTo(840 + Math.cos(ang) * 30, 452 + Math.sin(ang) * 30);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a03a';
  ctx.fillRect(838, 410, 6, 44);
  ctx.beginPath();
  ctx.arc(841, 404, 8, 0, Math.PI * 2);
  ctx.fill();
  // Telescope on a tripod at the right-hand window.
  ctx.strokeStyle = '#4a3a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1130, 400);
  ctx.lineTo(1100, 510);
  ctx.moveTo(1130, 400);
  ctx.lineTo(1160, 510);
  ctx.moveTo(1130, 400);
  ctx.lineTo(1132, 512);
  ctx.stroke();
  ctx.save();
  ctx.translate(1130, 396);
  ctx.rotate(-0.32);
  ctx.fillStyle = '#b8903a';
  ctx.fillRect(-60, -9, 120, 18);
  ctx.fillStyle = '#7a5a22';
  ctx.fillRect(40, -12, 26, 24);
  ctx.restore();
  // Hatch down to the stair, bottom left.
  ctx.fillStyle = '#121016';
  ctx.beginPath();
  ctx.ellipse(130, 610, 96, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6a5a4a';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#5a4a40';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(80 + i * 34, 600 + i * 6, 40, 6);
  vignette(ctx, 0, 0, W, H, 0.5);
  grain(ctx, rng, 0.05);
  return canvas;
}

/** The great Fresnel lens drawn over the pedestal: dull with salt, or clean and shining. */
export function drawLens(ctx, clean, lit, time) {
  const cx = 640;
  const cy = 300;
  ctx.save();
  const shine = clean ? 0.6 : 0.2;
  // The glass beehive: a barrel of prism rings, widest at the middle.
  const half = (y) => 70 + 26 * Math.cos(((y - cy) / 130) * (Math.PI / 2));
  ctx.fillStyle = mix('#3a6a7a', '#7fd6e8', clean ? 0.6 : 0.15, 0.55);
  ctx.beginPath();
  for (let y = cy - 130; y <= cy + 110; y += 10) ctx.lineTo(cx - half(y), y);
  for (let y = cy + 110; y >= cy - 130; y -= 10) ctx.lineTo(cx + half(y), y);
  ctx.closePath();
  ctx.fill();
  for (let y = cy - 124; y <= cy + 104; y += 13) {
    const w = half(y);
    ctx.strokeStyle = mix('#bff4ff', '#ffffff', 0.3, shine * (lit ? 1.2 : 0.8));
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, y, w, 6, 0, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }
  // The bullseye panel at the centre, rings within rings.
  for (let k = 5; k >= 1; k -= 1) {
    ctx.strokeStyle = mix('#dffaff', '#ffffff', 0.5, shine * 1.2);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, k * 11, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Brass frame: crown, base ring and the vertical struts.
  ctx.strokeStyle = '#c9a03a';
  ctx.lineWidth = 4;
  for (const dx of [-1, -0.45, 0.45, 1]) {
    ctx.beginPath();
    for (let y = cy - 130; y <= cy + 110; y += 10) ctx.lineTo(cx + half(y) * dx, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#a07a34';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 132, 74, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 50, cy - 136);
  ctx.quadraticCurveTo(cx, cy - 176, cx + 50, cy - 136);
  ctx.fill();
  ctx.fillRect(cx - 80, cy + 106, 160, 12);
  if (!clean) {
    // Salt crust: pale blotches.
    const rng = seededRandom(5);
    for (let i = 0; i < 60; i += 1) {
      ctx.fillStyle = `rgba(230,225,200,${between(rng, 0.15, 0.4)})`;
      ctx.beginPath();
      ctx.arc(cx + between(rng, -86, 86), cy + between(rng, -126, 106), between(rng, 4, 14), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (lit) {
    const pulse = 0.85 + 0.15 * Math.sin(time * 3);
    glow(ctx, cx, cy, clean ? 260 : 120, '#ffd27a', (clean ? 0.95 : 0.5) * pulse);
    glow(ctx, cx, cy, 60, '#ffffff', 0.9);
  }
  ctx.restore();
}
