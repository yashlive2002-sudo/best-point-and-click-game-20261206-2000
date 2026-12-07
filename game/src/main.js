// Saltmere Lantern: start-up and the frame loop. Builds the state (a saved night, a new one, or a
// screenshot scene from ?shot=), wires input to the engine, and draws every frame.
import { VIEW } from './config.js';
import { createEngine } from './engine.js';
import { fitView, listen } from './input.js';
import { lanternButtonAt, slotAt } from './hud.js';
import { preloadBackdrops, renderFrame } from './render.js';
import { createSound } from './audio.js';
import { stageShot } from './shots.js';
import { clearSave, loadGame, newState } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const sound = createSound();

let game = createEngine(newState(), sound);
let title = !shot;
let showAll = false;
let endAge = 0;
const saved = loadGame();

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
}

/** Draw the virtual 1280x720 frame letterboxed into the canvas. */
function draw(view) {
  const dpr = window.devicePixelRatio || 1;
  const fit = fitView(canvas);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#05060c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(fit.scale * dpr, 0, 0, fit.scale * dpr, fit.ox * dpr, fit.oy * dpr);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VIEW.width, VIEW.height);
  ctx.clip();
  renderFrame(ctx, game, view);
  ctx.restore();
}

function begin(fresh) {
  sound.ensure();
  title = false;
  if (fresh) clearSave();
  const state = !fresh && saved ? saved : newState();
  game = createEngine(state, sound);
  sound.ambience(state.scene);
  if (!state.started) {
    state.started = true;
    game.play([
      ['say', 'isla', 'Gran’s lighthouse — dark. Sixty years, and it picks tonight.'],
      ['say', 'isla', 'Bram’s on his bollard. He’ll know what happened. (Space lights Gran’s Memory Lantern.)'],
    ]);
  }
}

const pointer = listen(canvas, {
  click(x, y, button, dbl) {
    if (title) {
      begin(false);
      return;
    }
    sound.ensure();
    if (lanternButtonAt(x, y)) {
      game.toggleLantern();
      return;
    }
    const slot = slotAt(x, y);
    if (slot >= 0) {
      const item = game.state.inventory[slot];
      if (item) game.hold(item);
      return;
    }
    game.click(x, y, button, dbl);
  },
  key(code, down) {
    if (code === 'Tab') showAll = down;
    if (!down) return;
    if (title) {
      begin(code === 'KeyN');
      return;
    }
    if (code === 'Space') game.toggleLantern();
    else if (code === 'KeyM') sound.toggleMute();
    else if (code === 'Escape') game.state.held = null;
    else if (code === 'Enter') game.skipLine();
    else if (code === 'KeyN' && game.state.ended) begin(true);
    else if (code.startsWith('Digit')) {
      const item = game.state.inventory[Number(code.slice(5)) - 1];
      if (item) game.hold(item);
    }
  },
});

window.addEventListener('resize', resize);
resize();
preloadBackdrops();

if (shot) {
  const view = stageShot(shot, game);
  draw({ hasSave: false, title: false, endAge: 0, ...view });
  status.textContent = `${shot}: ${game.line ? game.line.text : ''}`;
  window.__shotReady = true;
} else {
  canvas.style.cursor = 'none';
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const inStage = pointer.inside;
    if (!title) game.update(dt, inStage ? [pointer.x, pointer.y] : null);
    endAge = game.state.ended ? endAge + dt : 0;
    draw({ pointer, showAll, time: now / 1000, title, hasSave: !!saved, endAge });
    status.textContent = game.line ? game.line.text : '';
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
