// What happens when Isla looks at, uses or talks to something, or uses an item on it. Every
// answer is a list of beats the engine plays in order:
//   ['say', who, text]   a dialogue line (who: isla, bram, gran)
//   ['give', item] / ['drop', item]   the inventory changes
//   ['flag', name]       the story remembers something
//   ['task', id]         one of the night's eleven tasks is done
//   ['goto', scene, x, y]  walk through to another place
//   ['sfx', name]        a sound
//   ['end']              the lighthouse turns: the ending
// Puzzles answer the story, never brute force: the lantern's echoes and Bram's memory say what to do.
import { ITEMS } from './items.js';
import { flag, has } from './state.js';

const say = (who, text) => ['say', who, text];

/** Bram's lines depend on everything he has seen Isla do tonight. */
function talkToBram(state) {
  const beats = [['flag', 'metBram']];
  const n = state.bramTalks;
  if (flag(state, 'lit')) {
    beats.push(say('bram', flag(state, 'pipeReturned') ? 'Sixty years she burned, and tonight a Hale lit her. Your Gran would stand you a pint.' : 'Light’s back. Pipe isn’t. I’ll not forget either, lass.'));
    return beats;
  }
  if (n === 0) {
    beats.push(say('bram', 'Evening, Isla. The light’s dark — first time in sixty years. Your Gran’d be spinning.'));
    beats.push(say('bram', 'Merrow ferry’s due at midnight. Without the light she’ll stand off the rocks till dawn.'));
    beats.push(say('isla', 'Then I’ll light it. Gran left me her lantern — she said it remembers things.'));
    return beats;
  }
  if (has(state, 'pipe')) {
    beats.push(say('bram', 'That’s my clay pipe poking out of your pocket. Hand it back and I’ll make it worth your while.'));
    return beats;
  }
  if (flag(state, 'hookTaken') && !flag(state, 'hookMentioned')) {
    beats.push(['flag', 'hookMentioned']);
    beats.push(say('bram', 'Saw you lift my boathook, by the way. Didn’t ask. I’ll remember that.'));
    return beats;
  }
  if (flag(state, 'echo:bollard') && !flag(state, 'bollardMentioned')) {
    beats.push(['flag', 'bollardMentioned']);
    beats.push(say('bram', '“The light’s for the ones still out there.” She said it every night on that bollard. How d’you know that?'));
    beats.push(say('isla', 'The lantern showed me. I think it shows what a place remembers.'));
    return beats;
  }
  if (has(state, 'key') && !flag(state, 'door')) {
    beats.push(say('bram', 'Her key, out of the pot? Ha! “Safe from Bram’s pockets.” She never let me forget it.'));
    return beats;
  }
  if (!has(state, 'matches') && !flag(state, 'pipeReturned')) {
    beats.push(say('bram', 'Matches? Find my pipe first. Some gull had it off the crates this afternoon.'));
    return beats;
  }
  if (n >= 4) {
    beats.push(say('bram', `That's ${n} times you've asked me, lass. The answer’s still up those stairs.`));
    return beats;
  }
  beats.push(say('bram', 'Up you go. Oil, wick, clean glass, flame — and wind her, or she’s just a candle.'));
  return beats;
}

/** Left-click (the hotspot's own verb) on each hotspot. */
const USE = {
  lamp_dark: () => [say('isla', 'Sixty years that lamp never once went out. Tonight it’s just glass and dark.')],
  tower_door: (s) => {
    if (flag(s, 'door')) return [['sfx', 'door'], ['goto', 'study', 150, 570]];
    return [say('isla', 'Locked. Gran kept a spare somewhere “safe” — she never said where.')];
  },
  noticeboard: () => [say('isla', 'FERRY MERROW — LAST SAILING, DUE SALTMERE 12:00 MIDNIGHT. Someone has underlined “midnight” three times.')],
  crates: (s) => {
    if (!flag(s, 'oilTaken')) return [['flag', 'oilTaken'], ['give', 'oilcan'], ['sfx', 'pickup'], say('isla', 'An empty oil can, wedged between the crates. The lamp will want feeding.')];
    return [say('isla', 'Herring crates. They smell exactly like Bram.')];
  },
  pipe: () => [['flag', 'pipeTaken'], ['give', 'pipe'], ['sfx', 'pickup'], say('isla', 'A clay pipe, dropped on the boards. B.H. — Bram Hale.')],
  bram: (s) => [...talkToBram(s), ['talked']],
  rowboat: (s) => {
    if (flag(s, 'hookTaken')) return [say('isla', 'Bram’s rowboat, the Patience. Leaking politely.')];
    const beats = [['flag', 'hookTaken'], ['give', 'boathook'], ['task', 'boathook'], ['sfx', 'pickup'], say('isla', 'A boathook lying across the thwarts. Just borrowing it.')];
    if (!flag(s, 'metBram')) beats.push(say('bram', 'Oi! That’s my boat you’re rummaging in.'));
    return beats;
  },
  pot_rope: (s) => {
    if (flag(s, 'keyFound')) return [say('isla', 'The pot’s back down with the crabs.')];
    if (!flag(s, 'echo:pot')) return [say('isla', 'A rope running out to a lobster pot, far below the pier. Nothing to do with me… probably.')];
    return [say('isla', 'The rope’s snagged on a post, out of reach. I need something long with a hook.')];
  },
  study_door: () => [['sfx', 'door'], ['goto', 'quay', 250, 566]],
  stove: () => [say('isla', 'Cold. Gran’s kettle is still on it, and her fingerless gloves on the rail.')],
  barrel: (s) => [say('isla', has(s, 'oilfull') ? 'I’ve got all the oil I can carry.' : 'Paraffin for the lamp, with a brass tap. I need something to carry it in.')],
  window: () => [say('isla', 'The moon’s up over Gullstone Reef. Somewhere past it, the Merrow is steaming in blind.')],
  calendar: (s) => [say('isla', flag(s, 'echo:calendar') ? 'The fourteenth of March, circled so hard the pen went through: 3·14.' : 'A calendar from the year the Corrie sank. One date is circled so hard the pen went through. I can’t read which.')],
  logbook: () => [['flag', 'readLog'], say('isla', '“Spares in the drawer. The drawer opens on the night we lost the Corrie. If you’ve forgotten that night, you’ve no business with the light.”')],
  desk: (s) => {
    if (flag(s, 'drawerOpen')) return [say('isla', 'Empty now, except a pressed sea-pink.')];
    if (!flag(s, 'echo:calendar')) return [say('isla', 'Three brass dials. I could guess for an hour, and Gran never guessed anything.')];
    return [['flag', 'drawerOpen'], ['task', 'drawer'], ['sfx', 'click'], say('isla', 'Three… one… four. The Corrie’s night. The drawer slides open.'), ['give', 'wick'], ['give', 'cloth'], say('isla', 'A spare wick and Gran’s chamois cloth.')];
  },
  portrait: (s) => [say('isla', flag(s, 'lit') ? 'There, Gran. She’s burning.' : 'Gran, in her keeper’s coat. She looks like she’s about to tell me off for dawdling.')],
  stair: () => [['sfx', 'steps'], ['goto', 'lamp', 190, 590]],
  hatch: () => [['sfx', 'steps'], ['goto', 'study', 1170, 566]],
  reservoir: (s) => [say('isla', flag(s, 'reservoirFull') ? 'Full. It smells like every winter I spent here.' : 'The oil reservoir. Bone dry — that’s why she went out.')],
  lens: (s) => [say('isla', flag(s, 'lensClean') ? 'Clean as the day it came from France. Every ring of glass throws the light back.' : 'The great lens, crusted white with salt. Light would just sit inside it.')],
  burner: (s) => {
    if (flag(s, 'lit')) return [say('isla', 'Burning steady. Don’t touch.')];
    const need = [];
    if (!flag(s, 'reservoirFull')) need.push('oil');
    if (!flag(s, 'wickIn')) need.push('a wick');
    if (need.length) return [say('isla', `The burner wants ${need.join(' and ')} before it will take a flame.`)];
    if (has(s, 'matches')) return [say('isla', 'Oil in, wick fitted. It only wants a flame — Bram’s matches.')];
    if (!flag(s, 'lensClean')) return [say('isla', 'Not behind salted glass. Lens first.')];
    if (!flag(s, 'lanternOffered')) return [['flag', 'lanternOffered'], say('isla', 'No matches… I could tip Gran’s lantern flame onto the wick. But then the lantern goes out, and its memories with it.'), say('isla', '(Click the burner again to give up the lantern’s flame — or fetch Bram’s matches.)')];
    return [['flag', 'lit'], ['flag', 'lanternSpent'], ['task', 'lit'], ['sfx', 'whoosh'], say('isla', 'I tip the lantern. Its flame slides onto the wick… and the lens blazes gold. The lantern is just brass now.'), say('isla', 'Now she has to turn.')];
  },
  crank: (s) => {
    if (!flag(s, 'lit')) return [say('isla', 'The clockwork that turns the lens. No point turning a dark lamp.')];
    if (flag(s, 'wound')) return [say('isla', 'Ticking away, steady as a heart.')];
    return [['flag', 'wound'], ['task', 'wound'], ['sfx', 'crank'], say('isla', '…thirty-nine… forty. The lens begins to turn.'), ['end']];
  },
  telescope: () => [say('isla', 'Through the glass: the Merrow, two miles out, her portholes lit. She’s slowing, waiting for a light.')],
  ferry: () => [say('isla', 'The Merrow. If the light doesn’t turn by midnight she’ll anchor off the reef till dawn.')],
};

/** Using item `item` on hotspot `id`: the answers that move the story. */
const ITEM_ON = {
  'boathook>pot_rope': (s) => {
    if (flag(s, 'keyFound')) return [say('isla', 'I’ve already got what was in it.')];
    return [['flag', 'keyFound'], ['give', 'key'], ['task', 'key'], ['sfx', 'splash'], say('isla', 'Hooked it… heave… a lobster pot, a very cross crab, and — a brass key!')];
  },
  'key>tower_door': () => [['flag', 'door'], ['drop', 'key'], ['task', 'door'], ['sfx', 'door'], say('isla', 'It turns. The tower smells of paraffin and peppermints. Gran.'), ['goto', 'study', 150, 570]],
  'pipe>bram': () => [['flag', 'pipeReturned'], ['drop', 'pipe'], ['task', 'pipe'], ['give', 'matches'], ['sfx', 'pickup'], say('bram', 'My pipe! Here — storm matches, dry as a sermon. Your Gran always paid her debts too.')],
  'oilcan>barrel': () => [['drop', 'oilcan'], ['give', 'oilfull'], ['task', 'oil'], ['sfx', 'pour'], say('isla', 'Glug… glug… The can’s full of lamp oil.')],
  'oilfull>reservoir': () => [['flag', 'reservoirFull'], ['drop', 'oilfull'], ['task', 'reservoir'], ['sfx', 'pour'], say('isla', 'Into the reservoir. Feed her well, Gran always said.')],
  'cloth>lens': () => [['flag', 'lensClean'], ['drop', 'cloth'], ['task', 'lens'], ['sfx', 'polish'], say('isla', 'Ring by ring, the salt comes away. The glass starts to catch the starlight.')],
  'wick>burner': () => [['flag', 'wickIn'], ['drop', 'wick'], ['task', 'wick'], ['sfx', 'click'], say('isla', 'Old wick out, new wick in, trimmed square.')],
  'matches>burner': (s) => {
    if (flag(s, 'lit')) return [say('isla', 'She’s already burning. Save the matches.')];
    if (!flag(s, 'reservoirFull') || !flag(s, 'wickIn')) return [say('isla', 'A flame now would just scorch a dry burner. Oil and wick first.')];
    if (!flag(s, 'lensClean')) return [say('isla', 'If I light it behind salted glass, the Merrow will see a smudge, not a light. Lens first.')];
    return [['flag', 'lit'], ['task', 'lit'], ['sfx', 'whoosh'], say('isla', 'Strike… The flame catches and the whole lens blazes gold!'), say('isla', 'Two matches left. Now she has to turn — the clockwork.')];
  },
  'pipe>tower_door': () => [say('isla', 'It’s a pipe, not a lockpick.')],
  'boathook>bram': () => [say('bram', 'Don’t you wave my own boathook at me.')],
  'matches>stove': () => [say('isla', 'No time for tea. Not tonight.')],
  'cloth>window': () => [say('isla', 'Wrong glass. The lens is the one that matters.')],
};

/** Left-click: the hotspot's own verb. */
export function useHotspot(state, hotspot) {
  const rule = USE[hotspot.id];
  return rule ? rule(state) : [say('isla', 'Nothing to do there.')];
}

/** Right-click: Isla looks closely. Echo-aware: she mentions when the lantern might help. */
export function lookAt(state, hotspot) {
  if (hotspot.verb === 'look' || hotspot.id === 'bram') {
    if (hotspot.id === 'bram') return [say('isla', flag(state, 'pipeReturned') ? 'Bram Hale, puffing happily. He rowed Gran out to the reef every Sunday.' : 'Bram Hale, ferryman, scowling at the dark tower and patting his pockets.')];
    return useHotspot(state, hotspot);
  }
  return [say('isla', `${hotspot.name}. ${LOOK_EXTRA[hotspot.id] ?? 'Gran would know what to do with it.'}`)];
}

const LOOK_EXTRA = {
  tower_door: 'Oak and iron, painted the red of the bands.',
  crates: 'Stacked by the board. Something tin is wedged between them.',
  pipe: 'A clay pipe on the boards.',
  rowboat: 'The Patience. A boathook across her seats.',
  pot_rope: 'It vanishes into the black water.',
  barrel: 'Paraffin, with a brass tap.',
  desk: 'Three brass dials, each from 0 to 9.',
  stair: 'One hundred and twelve steps. Gran climbed them twice a night.',
  study_door: 'Back out to the quay.',
  hatch: 'Back down the stair.',
  reservoir: 'Brass, dented, empty.',
  lens: 'Hundreds of prisms. Gran called it the beehive.',
  burner: 'The heart of the light.',
  crank: 'Weights and gears, like a grandfather clock lying down.',
};

/** Using a held item on a hotspot. */
export function useItemOn(state, item, hotspot) {
  const rule = ITEM_ON[`${item}>${hotspot.id}`];
  if (rule) return rule(state);
  return [say('isla', `The ${ITEMS[item].name.toLowerCase()} won’t do anything for the ${hotspot.name.toLowerCase()}.`)];
}

/** What reading an echo with the lantern does. */
export function readEcho(state, echo) {
  return [['flag', `echo:${echo.id}`], ['echo', echo.id], ['sfx', 'echo'], say('gran', echo.text), say('isla', echo.reply)];
}
