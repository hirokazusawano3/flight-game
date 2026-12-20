[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) [![rank](https://make.fun/badge/best-flight-game-20261219-1200/hirokazusawano3/flight-game/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) [![reward](https://make.fun/badge/best-flight-game-20261219-1200/hirokazusawano3/flight-game/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

# LANTERN LINE — burn for the squall, or glide the thermals home

**Every second you choose: burn fuel and climb over the squall, or cut the throttle and glide the amber thermals for free — across 24 sorties, 18 island strips, 6 aircraft, 24 refits and 12 weather fronts, with heat, hull, cargo and a graded S–D landing riding on the choice.**

You fly the festival-season postal run over a dusk archipelago, lantern cargo swinging under the belly. The core verb carries its dilemma inside it:

- **BURN** — full throttle climbs over squall curtains and beats the dark, but the tank drains quadratically and engine heat past 100° starts cooking the hull.
- **GLIDE** — throttle cut, the amber thermals give free lift and glide time pays bonus points, but you are slow, sinking between thermals, and the wind owns your heading inside a cell.
- **DROP / LAND** — thread lantern rings (dead centre pays most), drop cargo at a ring for +200, then put her down low, slow and wings-level on the lit strip. Overshoot and the game asks the divert question: turn back, or ditch gentle in the lagoon.

Squalls sink and batter you below their dashed, lit top edge — the safe line is drawn on the sky, and reaching it is always a fuel decision. A near-miss readout tells you exactly how many metres the ring beat you by, and the debrief splits score into rings, fuel left, glide-vs-burn time and hull.

## The archipelago, counted from the data

- **24 sorties** over **18 named island airfields** (volcano rim to salt pans), 180 lantern rings and 2,568 route kilometres in the season
- **6 aircraft** — Moth trainer to Comet Night storm courier — each with its own speed, climb, tank, cargo and glide
- **24 refits** in 12 kinds × 2 tiers, **12 weather fronts** from First Squall to The Long Dark, **36 cargo kinds**, **30 feats**
- **4 modes**: Campaign, Daily Lantern (seeded), Storm Season (endless fronts), Free Flight
- A **Flight Ledger** screen that quotes every total live from the game's own data tables, plus your career

## Play it

Open `game/index.html` in a desktop browser — it plays offline from its own files, no build step, no network. Or serve it:

```
node serve.ts        # then http://localhost:8080
```

`W/S` pitch · `A/D` bank · `SHIFT/CTRL` throttle · `SPACE` drop cargo · `1–4` mode · `ENTER` fly · `P` pause · `?` How to Play · `L` Flight Ledger · `M` mute. Mouse drag also steers. Engine hum follows the throttle, wind follows speed — a WebAudio pocket synth, no audio files.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored library
- `game/` — the game itself: `index.html`, `style.css`, and `src/` modules — `data.js` holds the archipelago as data (airfields, aircraft, refits, fronts, sorties, feats), `flight-model.js` runs the burn-or-glide physics (fuel, heat, thermals, squall sink, graded landings), `render.js` paints the one dusk everywhere (sky, sea, islands, plane, lit instrument panel, title / how-to / ledger / debrief), `main.js` handles input and screens, `shots.js` stages the screenshots through the real model, `audio.js` is the synth
- `screenshots/` — four real renders of the game's own code: gliding a thermal toward a ring, the full How to Play, full burn at a squall's lit top edge, and the Flight Ledger
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed.
