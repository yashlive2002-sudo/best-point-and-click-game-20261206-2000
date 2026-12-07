# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yashlive2002-sudo/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yashlive2002-sudo/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Saltmere Lantern** — an original point and click night on a lighthouse quay.

> **The one trick:** Gran's **Memory Lantern** shows what a place remembers. Press Space and rest its pool of light on a glimmer: Gran's echo appears and says what she did there — and that is how every puzzle is solved, from the story, never by trying everything on everything.
>
> **Volume:** 3 hand-painted places + an ending · 24 hotspots · 8 items · 8 echoes · 11 tasks · 1 ferryman (Bram) who remembers what you did · 2 ways to light the lamp.

The lighthouse of Saltmere has gone dark for the first time in sixty years, and the Merrow ferry is due at midnight. Isla has Gran's lantern, Gran's spare key is somewhere "safe", and Bram the ferryman has opinions — about the light, about Gran, and about whoever pocketed his clay pipe.

- **Painted scenes** drawn in code with a brush of thousands of small off-colour strokes: the dusk quay, the keeper's room, the lamp room at the top of the tower, and the quay at midnight.
- **Puzzles from the story:** the lantern shows Gran dropping her key into the lobster pot; the drawer opens on the night the *Corrie* went down (the calendar remembers which); Gran's echo says the lens must be clean before the flame.
- **An NPC who remembers:** Bram notices the pipe in your pocket, that you borrowed his boathook without asking, what the lantern showed you on his bollard, and how many times you've asked him the same thing — and the ending card says what he'll remember of tonight.
- **A real choice:** give Bram his pipe back for his storm matches, or keep it and give the lighthouse your lantern's own flame (and lose the lantern's memories).
- **Feel:** Isla walks at once and fast, double-click dashes, the cursor changes to say what a click will do (walk, take, talk, go, look, or the item you hold), hold Tab to label every hotspot, right-click to look closely; lines type fast and a click skips them. Sound is synthesised live with WebAudio (sea, stove, wind, effects). Progress saves to localStorage.

## Controls

| Input | Does |
| --- | --- |
| Left-click | walk, or use / talk / take / open on a hotspot |
| Right-click | look closely |
| Click an inventory slot (or 1–8) | hold that item; click a hotspot to use it there; Esc drops it |
| Space | Memory Lantern on / off |
| Tab (hold) | show every hotspot |
| Double-click | dash straight there |
| Enter | skip a line · M mutes · N starts a new night |

## Code

`game/` is static files with no build step and no network request. `game/src/`: `main.js` (start-up and loop), `engine.js` (clicks → walking → actions, dialogue queue, echo reading), `story.js` (every puzzle rule and Bram's memory), `scenes.js` (hotspots, echoes, walkable floor, props), `backdrops.js` (the painted places), `paint.js` (the brush), `characters.js` (Isla, Bram, Gran's echo), `lantern.js` (the Memory Lantern), `hud.js` (banner, dialogue, labels, inventory, cursor), `items.js`, `state.js` (state and saving), `audio.js`, `input.js`, `render.js`, `screens.js`, `shots.js` (screenshot scenes played through the real engine). `tools/capture.mjs` takes the screenshots in headless Edge/Chrome and can play the whole game through with real mouse and key input (`--play`).

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the hand-in and its dossier
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=7vgp79bp&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
