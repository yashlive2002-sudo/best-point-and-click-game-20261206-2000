// The screenshot scenes behind ?shot=quay|study|lamp|ending. Each one plays the real story
// forward from a new game — the same clicks a player makes, through the same engine — and stops
// on a telling moment, so every screenshot is a true frame of the game.
import { SCENES } from './scenes.js';
import { readEcho } from './story.js';

/** Click hotspot `id` in the current scene (teleporting to it), optionally with an item. */
function perform(game, id, item = null, keepLine = false) {
  const hot = SCENES[game.state.scene].hotspots.find((h) => h.id === id);
  if (!hot) throw new Error(`no hotspot ${id} in ${game.state.scene}`);
  game.pending = { hotspot: hot, item, look: false };
  game.state.hero.tx = hot.stand[0];
  game.state.hero.ty = hot.stand[1];
  game.arrive();
  if (!keepLine) flush(game);
}

/** Read echo `id` of the current scene with the lantern, as resting the light on it does. */
function echo(game, id, keepLine = false) {
  const e = SCENES[game.state.scene].echoes.find((x) => x.id === id);
  game.play(readEcho(game.state, e));
  if (!keepLine) flush(game);
}

/** Skip every queued line (scene changes in the queue still happen). */
function flush(game) {
  let guard = 0;
  while (game.line && guard < 50) {
    game.skipLine();
    guard += 1;
  }
}

/** Leave the current line fully typed, as a player who has read it sees it. */
function settle(game, lineIndex = 0) {
  for (let i = 0; i < lineIndex; i += 1) game.skipLine();
  if (game.line) game.line.age = 30;
  game.events = [];
  game.fade = 0;
}

function playQuay(game) {
  perform(game, 'bram');
  perform(game, 'pipe');
  perform(game, 'rowboat');
  perform(game, 'crates');
}

function playToStudy(game) {
  playQuay(game);
  game.state.lantern = true;
  echo(game, 'pot');
  perform(game, 'pot_rope', 'boathook');
  perform(game, 'bram', 'pipe');
  perform(game, 'tower_door', 'key');
  perform(game, 'barrel', 'oilcan');
  perform(game, 'logbook');
}

function playToLamp(game) {
  playToStudy(game);
  echo(game, 'calendar');
  perform(game, 'desk');
  perform(game, 'stair');
  game.state.lantern = false;
}

/**
 * Stage scene `name` on `game` and return the view overrides for the frame: where the pointer
 * is, whether Tab's labels show, and the clock time to draw at.
 */
export function stageShot(name, game) {
  const s = game.state;
  s.started = true;
  if (name === 'study') {
    playToStudy(game);
    s.lantern = true;
    s.hero.x = 560;
    s.hero.y = 588;
    s.hero.facing = 1;
    echo(game, 'calendar', true);
    settle(game);
    return { pointer: { x: 690, y: 330, inside: true }, showAll: true, time: 2.4 };
  }
  if (name === 'lamp') {
    // The moment the flame takes: the lens blazes, and the crank waits to be wound.
    playToLamp(game);
    perform(game, 'reservoir', 'oilfull');
    perform(game, 'lens', 'cloth');
    perform(game, 'burner', 'wick');
    perform(game, 'burner', 'matches', true);
    settle(game);
    s.hero.x = 968;
    s.hero.y = 596;
    s.hero.facing = -1;
    return { pointer: { x: 846, y: 470, inside: true }, showAll: true, time: 3.1 };
  }
  if (name === 'ending') {
    playToLamp(game);
    perform(game, 'reservoir', 'oilfull');
    perform(game, 'lens', 'cloth');
    perform(game, 'burner', 'wick');
    perform(game, 'burner', 'matches');
    game.state.lantern = true;
    echo(game, 'crank');
    game.state.lantern = false;
    perform(game, 'crank', null, true);
    // Past Isla's count of forty turns: the ending opens on Bram's line.
    game.skipLine();
    s.hero.x = 610;
    s.hero.y = 586;
    s.hero.facing = 1;
    settle(game);
    return { pointer: { x: 0, y: 0, inside: false }, showAll: false, time: 4.2, endAge: 12 };
  }
  // The cover: the dusk quay, mid-puzzle, the lantern lit on the pot rope's echo.
  playQuay(game);
  s.lantern = true;
  echo(game, 'pot');
  s.hero.x = 1010;
  s.hero.y = 588;
  s.hero.facing = 1;
  perform(game, 'bram', null, true);
  s.hero.x = 906;
  s.hero.y = 594;
  s.hero.facing = 1;
  settle(game);
  s.held = 'boathook';
  return { pointer: { x: 1120, y: 506, inside: true }, showAll: true, time: 1.7 };
}
