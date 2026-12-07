// The rules engine: turns clicks into walking and actions, plays the beats story.js returns,
// runs the dialogue queue, and lets the Memory Lantern read echoes. It never draws.
import { ECHO_READ_SECONDS, HERO } from './config.js';
import { SCENES, clampWalk, hotspotAt } from './scenes.js';
import { lookAt, readEcho, useHotspot, useItemOn } from './story.js';
import { flag, saveGame } from './state.js';

const ECHO_REACH = 100;

export function createEngine(state, sound) {
  const game = {
    state,
    line: null, // { who, text, age }
    queue: [],
    pending: null, // { hotspot, item, look }
    fade: 0, // 0..1 black while changing scene
    echoGlow: {}, // echo id -> seconds the lantern has rested on it
    endingAt: -1,
    events: [], // short-lived toasts: { text, age }
  };

  function toast(text) {
    game.events.push({ text, age: 0 });
  }

  /** Play a list of beats from story.js. */
  function play(beats) {
    for (const beat of beats) {
      const [kind, a, b, c] = beat;
      if (kind === 'say') game.queue.push({ who: a, text: b });
      else if (kind === 'give') {
        if (!state.inventory.includes(a)) state.inventory.push(a);
        toast(`+ ${a}`);
      } else if (kind === 'drop') {
        state.inventory = state.inventory.filter((i) => i !== a);
        if (state.held === a) state.held = null;
      } else if (kind === 'flag') state.flags[a] = true;
      else if (kind === 'task') {
        if (!state.tasks.includes(a)) {
          state.tasks.push(a);
          state.clock += 6;
          toast('task');
        }
      } else if (kind === 'echo') {
        if (!state.echoes.includes(a)) state.echoes.push(a);
      } else if (kind === 'goto') {
        game.queue.push({ goto: [a, b, c] });
      } else if (kind === 'sfx') sound.play(a);
      else if (kind === 'end') game.queue.push({ end: true });
      else if (kind === 'talked') state.bramTalks += 1;
    }
    if (!game.line) nextLine();
    saveGame(state);
  }

  function nextLine() {
    while (game.queue.length > 0) {
      const item = game.queue.shift();
      if (item.goto) {
        changeScene(...item.goto);
        continue;
      }
      if (item.end) {
        startEnding();
        return;
      }
      game.line = { ...item, age: 0 };
      return;
    }
    game.line = null;
  }

  function changeScene(scene, x, y) {
    state.scene = scene;
    state.hero.x = state.hero.tx = x;
    state.hero.y = state.hero.ty = y;
    state.hero.moving = false;
    state.clock += 2;
    game.fade = 1;
    game.pending = null;
    sound.ambience(scene);
  }

  function startEnding() {
    state.ended = true;
    state.lantern = false;
    state.clock = Math.max(state.clock, 23 * 60 + 52);
    changeScene('ending', 640, 580);
    const kept = !flag(state, 'pipeReturned');
    game.queue.push({ who: 'bram', text: kept ? 'There she turns. And there’s the Merrow. You still owe me a pipe, mind.' : 'There she turns — and there’s the Merrow, coming home on your light. Gran’s light.' });
    game.queue.push({ who: 'isla', text: 'The light’s for the ones still out there. I think she’d have liked that I listened.' });
    nextLine();
  }

  /** Line length decides how long it stays: quick to read, never a wait. */
  function lineSeconds(line) {
    return Math.max(2.2, Math.min(7, line.text.length * 0.05));
  }

  /** The player clicked at (x, y) in the stage. button: 0 left, 2 right. dbl: double-click. */
  function click(x, y, button, dbl) {
    if (game.fade > 0.5) return;
    if (game.line) {
      // A click skips the line; a click on something else also acts on it at once.
      game.line = null;
      nextLine();
      if (game.line) return;
    }
    if (state.ended) return;
    const hot = hotspotAt(state, x, y);
    if (hot) {
      game.pending = { hotspot: hot, item: button === 0 ? state.held : null, look: button === 2 };
      walkTo(hot.stand[0], hot.stand[1]);
      if (dbl) arrive();
    } else {
      if (button === 2) {
        state.held = null;
        return;
      }
      game.pending = null;
      const [tx, ty] = clampWalk(state.scene, x, y);
      walkTo(tx, ty);
      if (dbl) arrive();
    }
  }

  function walkTo(x, y) {
    const [tx, ty] = clampWalk(state.scene, x, y);
    state.hero.tx = tx;
    state.hero.ty = ty;
    state.hero.moving = Math.hypot(tx - state.hero.x, ty - state.hero.y) > 2;
    if (!state.hero.moving) act();
  }

  /** Jump straight to the walk target (double-click), then act. */
  function arrive() {
    state.hero.x = state.hero.tx;
    state.hero.y = state.hero.ty;
    state.hero.moving = false;
    act();
  }

  function act() {
    const p = game.pending;
    game.pending = null;
    if (!p) return;
    const h = p.hotspot;
    const cx = h.area[0] + h.area[2] / 2;
    if (Math.abs(cx - state.hero.x) > 6) state.hero.facing = cx > state.hero.x ? 1 : -1;
    if (p.look) play(lookAt(state, h));
    else if (p.item) {
      const beats = useItemOn(state, p.item, h);
      state.held = null;
      play(beats);
    } else play(useHotspot(state, h));
  }

  /** Advance the world by dt seconds; `lanternAt` is where the lantern points (the mouse). */
  function update(dt, lanternAt) {
    game.fade = Math.max(0, game.fade - dt * 3);
    for (const e of game.events) e.age += dt;
    game.events = game.events.filter((e) => e.age < 2.2);
    const hero = state.hero;
    if (hero.moving) {
      const dx = hero.tx - hero.x;
      const dy = hero.ty - hero.y;
      const dist = Math.hypot(dx, dy);
      const step = HERO.speed * dt;
      if (dx !== 0) hero.facing = dx > 0 ? 1 : -1;
      if (dist <= step) {
        hero.x = hero.tx;
        hero.y = hero.ty;
        hero.moving = false;
        hero.walk = 0;
        act();
      } else {
        hero.x += (dx / dist) * step;
        hero.y += (dy / dist) * step;
        hero.walk += dt * 11;
      }
    }
    if (game.line) {
      game.line.age += dt;
      if (game.line.age > lineSeconds(game.line)) nextLine();
    }
    if (state.lantern && lanternAt && !state.ended) readEchoesNear(lanternAt, dt);
  }

  function readEchoesNear([lx, ly], dt) {
    for (const echo of SCENES[state.scene].echoes) {
      if (state.echoes.includes(echo.id)) continue;
      const near = Math.hypot(lx - echo.at[0], ly - (echo.at[1] - 70)) < ECHO_REACH;
      game.echoGlow[echo.id] = near ? (game.echoGlow[echo.id] ?? 0) + dt : 0;
      if (game.echoGlow[echo.id] >= ECHO_READ_SECONDS) {
        game.echoGlow[echo.id] = 0;
        play(readEcho(state, echo));
      }
    }
  }

  function toggleLantern() {
    if (state.ended) return;
    if (flag(state, 'lanternSpent')) {
      state.lantern = false;
      game.queue.push({ who: 'isla', text: 'The lantern’s flame is in the lighthouse now. It remembers nothing anymore.' });
      nextLine();
      return;
    }
    state.lantern = !state.lantern;
    sound.play(state.lantern ? 'lanternOn' : 'lanternOff');
  }

  function hold(item) {
    state.held = state.held === item ? null : item;
  }

  Object.assign(game, { click, update, play, toggleLantern, hold, changeScene, arrive, skipLine: () => { game.line = null; nextLine(); } });
  return game;
}
