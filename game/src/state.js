// The whole game's state in one plain object, so it saves to localStorage as JSON and the
// screenshot scenes can build it by playing real actions.

export const SAVE_KEY = 'saltmere-lantern-save-v1';

/** The eleven tasks the night asks of Isla, in the order a player usually meets them. */
export const TASKS = [
  ['boathook', 'Borrow a boathook'],
  ['key', "Fish up Gran's key"],
  ['pipe', 'Give Bram back his pipe'],
  ['door', 'Open the tower'],
  ['oil', 'Fill the oil can'],
  ['drawer', 'Open the dial drawer'],
  ['lens', 'Clean the great lens'],
  ['reservoir', 'Fill the lamp'],
  ['wick', 'Fit a new wick'],
  ['lit', 'Light the lamp'],
  ['wound', 'Wind the clockwork'],
];

export const START_CLOCK = 22 * 60 + 40; // 10:40 PM

export function newState() {
  return {
    scene: 'quay',
    hero: { x: 300, y: 580, tx: 300, ty: 580, facing: 1, walk: 0, moving: false },
    inventory: [],
    held: null,
    flags: {},
    echoes: [],
    tasks: [],
    clock: START_CLOCK,
    bramTalks: 0,
    lantern: false,
    started: false,
    ended: false,
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function flag(state, name) {
  return state.flags[name] === true;
}

/** "10:52 PM" from minutes since midnight. */
export function clockText(minutes) {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

/** The first task not yet done, as the banner's goal. */
export function nextGoal(state) {
  for (const [id, text] of TASKS) if (!state.tasks.includes(id)) return text;
  return 'Watch the Merrow come home';
}

export function saveGame(state) {
  try {
    const copy = { ...state, hero: { ...state.hero, moving: false } };
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
  } catch {
    // Private windows may refuse storage; the game simply does not save there.
  }
}

export function loadGame() {
  try {
    const text = localStorage.getItem(SAVE_KEY);
    if (!text) return null;
    return { ...newState(), ...JSON.parse(text) };
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Nothing to clear.
  }
}
