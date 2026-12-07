// The two full-screen cards: the title over the dusk quay, and the closing card once the light
// turns, which says what the night remembers of how it was played.
import { FONT, INK, VIEW } from './config.js';
import { ECHO_COUNT, HOTSPOT_COUNT } from './scenes.js';
import { ITEM_COUNT } from './items.js';
import { TASKS, clockText, flag } from './state.js';
import { roundRect } from './paint.js';

export function drawTitle(ctx, hasSave, time) {
  ctx.fillStyle = 'rgba(8,6,16,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK.amber;
  ctx.font = '700 72px Georgia, "Times New Roman", serif';
  ctx.fillText('Saltmere Lantern', VIEW.width / 2 + 120, 250);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = INK.text;
  ctx.fillText('The lighthouse went dark tonight. The Merrow ferry is due at midnight.', VIEW.width / 2 + 120, 300);
  ctx.fillText('Gran left you her lantern. It shows what a place remembers.', VIEW.width / 2 + 120, 334);
  ctx.font = FONT.label;
  ctx.fillStyle = INK.ghost;
  ctx.fillText(`3 painted places  ·  ${HOTSPOT_COUNT} hotspots  ·  ${ITEM_COUNT} items  ·  ${ECHO_COUNT} echoes  ·  ${TASKS.length} tasks  ·  a ferryman who remembers`, VIEW.width / 2 + 120, 380);
  const pulse = 0.6 + 0.4 * Math.sin(time * 3);
  ctx.fillStyle = `rgba(255,214,120,${pulse})`;
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText(hasSave ? 'Click to continue  ·  N for a new night' : 'Click to begin', VIEW.width / 2 + 120, 450);
  ctx.textAlign = 'left';
}

export function drawEndCard(ctx, state, age) {
  if (age < 9) return;
  const a = Math.min(1, (age - 9) / 1.5);
  ctx.globalAlpha = a;
  const w = 560;
  const h = 200;
  const x = VIEW.width - w - 24;
  const y = 152;
  ctx.fillStyle = 'rgba(10,8,18,0.9)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = INK.amber;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK.amber;
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText('The Merrow comes home', x + w / 2, y + 44);
  ctx.font = FONT.body;
  ctx.fillStyle = INK.text;
  ctx.fillText(`Light turning at ${clockText(state.clock)}  ·  Echoes ${state.echoes.length}/${ECHO_COUNT}  ·  Tasks ${state.tasks.length}/${TASKS.length}`, x + w / 2, y + 82);
  ctx.fillStyle = flag(state, 'pipeReturned') ? '#9be59b' : '#e5a09b';
  ctx.fillText(flag(state, 'pipeReturned') ? 'Bram remembers: you gave his pipe back.' : 'Bram remembers: you kept his pipe.', x + w / 2, y + 112);
  ctx.fillStyle = flag(state, 'hookMentioned') ? '#e5c99b' : '#9be59b';
  ctx.fillText(flag(state, 'hookMentioned') ? '…and that you borrowed his boathook unasked.' : '…and never once caught you in his boat.', x + w / 2, y + 140);
  ctx.fillStyle = flag(state, 'lanternSpent') ? '#e5c99b' : '#9be59b';
  ctx.fillText(flag(state, 'lanternSpent') ? 'Gran’s lantern gave its flame to the light.' : 'Gran’s lantern still burns, and still remembers.', x + w / 2, y + 168);
  ctx.font = FONT.small;
  ctx.fillStyle = INK.dim;
  ctx.fillText('Press N for a new night', x + w / 2, y + 190);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}
