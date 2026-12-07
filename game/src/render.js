// Draws one frame in layers: the painted backdrop, the story props behind Isla, Isla herself,
// the Memory Lantern's pool, hotspot hints, dialogue, the HUD, then the cursor on top.
import { ECHO_READ_SECONDS, STAGE, VIEW } from './config.js';
import { paintLampRoom, paintQuay, paintStudy } from './backdrops.js';
import { drawIsla } from './characters.js';
import { SCENES, drawSceneProps, hotspotAt } from './scenes.js';
import { drawMemoryLantern } from './lantern.js';
import { drawBanner, drawCursor, drawDialogue, drawHotspotHints, drawStrip, drawToasts, slotAt } from './hud.js';
import { drawEndCard, drawTitle } from './screens.js';
import { flag } from './state.js';

const backdrops = {};

/** The painted layer of a place, painted the first time it is needed. */
function backdrop(scene) {
  if (!backdrops[scene]) {
    backdrops[scene] = scene === 'study' ? paintStudy() : scene === 'lamp' ? paintLampRoom() : paintQuay({ night: scene === 'ending' });
  }
  return backdrops[scene];
}

/** Paint every place up front so changing scene never stalls. */
export function preloadBackdrops() {
  for (const s of Object.keys(SCENES)) backdrop(s);
}

/**
 * view: { pointer: {x, y, inside}, showAll (Tab), time, title (bool), hasSave, endAge }.
 */
export function renderFrame(ctx, game, view) {
  const state = game.state;
  const { pointer, time } = view;
  ctx.drawImage(backdrop(state.scene), 0, 0);
  drawSceneProps(ctx, state, 'back', time);
  const hero = state.hero;
  if (!view.title) {
    const lanternLevel = flag(state, 'lanternSpent') ? 0 : state.lantern ? 1 : 0.45;
    // A soft dark rim so Isla reads by silhouette against any backdrop.
    ctx.shadowColor = 'rgba(6,4,12,0.75)';
    ctx.shadowBlur = 10;
    drawIsla(ctx, hero.x, hero.y, SCENES[state.scene].scale(hero.y) * 1.1, hero.facing, hero.moving ? hero.walk : 0, lanternLevel, time);
    ctx.shadowColor = 'rgba(0,0,0,0)';
    ctx.shadowBlur = 0;
  }
  const inStage = pointer.inside && pointer.y > STAGE.top && pointer.y < STAGE.bottom;
  const hovered = !view.title && inStage ? hotspotAt(state, pointer.x, pointer.y) : null;
  if (!view.title) {
    drawMemoryLantern(ctx, state, inStage ? [pointer.x, pointer.y] : null, game.echoGlow, ECHO_READ_SECONDS, time);
    drawHotspotHints(ctx, state, hovered, view.showAll, time);
  }
  drawBanner(ctx, state);
  drawStrip(ctx, state, pointer.inside ? slotAt(pointer.x, pointer.y) : -1);
  if (!view.title) {
    drawDialogue(ctx, game.line);
    drawToasts(ctx, state, game.events);
  }
  if (state.ended) drawEndCard(ctx, state, view.endAge);
  if (view.title) drawTitle(ctx, view.hasSave, time);
  if (game.fade > 0) {
    ctx.fillStyle = `rgba(0,0,0,${game.fade})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (pointer.inside) drawCursor(ctx, state, pointer.x, pointer.y, hovered);
}
