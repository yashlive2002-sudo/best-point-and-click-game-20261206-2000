// Mouse and keyboard, mapped from the window into the 1280x720 virtual screen. The handlers
// passed in decide what each input means; this file only listens and converts coordinates.
import { VIEW } from './config.js';

/** The letterbox fit of the virtual screen inside the canvas element. */
export function fitView(canvas) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const scale = Math.min(w / VIEW.width, h / VIEW.height);
  return { scale, ox: (w - VIEW.width * scale) / 2, oy: (h - VIEW.height * scale) / 2 };
}

export function listen(canvas, handlers) {
  const pointer = { x: VIEW.width / 2, y: VIEW.height / 2, inside: false };
  let lastClick = { t: 0, x: 0, y: 0 };

  function toVirtual(ev) {
    const rect = canvas.getBoundingClientRect();
    const fit = fitView(canvas);
    return [(ev.clientX - rect.left - fit.ox) / fit.scale, (ev.clientY - rect.top - fit.oy) / fit.scale];
  }

  canvas.addEventListener('pointermove', (ev) => {
    [pointer.x, pointer.y] = toVirtual(ev);
    pointer.inside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  canvas.addEventListener('pointerdown', (ev) => {
    const [x, y] = toVirtual(ev);
    pointer.x = x;
    pointer.y = y;
    const now = performance.now();
    const dbl = ev.button === 0 && now - lastClick.t < 320 && Math.hypot(x - lastClick.x, y - lastClick.y) < 24;
    lastClick = { t: now, x, y };
    handlers.click(x, y, ev.button === 2 ? 2 : 0, dbl);
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.code === 'Tab' || ev.code === 'Space') ev.preventDefault();
    if (ev.repeat) return;
    handlers.key(ev.code, true);
  });
  window.addEventListener('keyup', (ev) => handlers.key(ev.code, false));
  return pointer;
}
