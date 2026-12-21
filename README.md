# Membrane Over the Mangrove — Wingsuit Seed Run

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/qolbyadha14/ballast-over-the-erg/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/qolbyadha14/ballast-over-the-erg/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

Entry for [make.fun](https://make.fun/c/best-flight-game-20261220-1200) —
a wingsuit seed run over a mangrove swamp: lagoons, canopy, and
capture nets strung between poles that only take a pilot who
arrives flared. A wingsuit has no engine — altitude is fuel and
speed is lift. Dive to buy speed with height, flare to buy height
back with speed, and stall if you get greedy. The wind blows a
different way in each of four altitude bands, so climbing or
sinking is how you choose a course.

## How to fly

Open `game/index.html` in a desktop browser. No build step, no network.

- **S / ↓** dive — trade height for speed. **W / ↑** flare —
  trade speed back for height (burns stamina; arms recover).
  Mouse hold flares; mouse position carves.
- **A / D** or **← →** carve. Too slow and the membrane stalls:
  sink rate explodes until you dive again.
- **SPACE** drop a seed pod (the low wind flies it once it leaves
  your belly). **B** thermal flare — one free climb, gone for
  good. **P** pause, **M** mute, **R** restart.
- **Mission 1 — First Glide:** take the Lagoon Net, flared not hot.
- **Mission 2 — Seed the Mangrove:** low air blows west, the high
  road east. Drop 2 seed pods on the planting pad, then the Far Net.
- **Mission 3 — Storm Drain:** gusting layers and tired arms.
  Dive late, flare once, take the Saltflat Net.
- Scraping the canopy tears the suit. Run out of speed in the
  swamp and the mangrove keeps you.

The HUD is a lit instrument panel — altitude, speed, heading and
compass tape, airspeed with dive/flare/stall state, stamina, suit,
thermal flares, seed pods, and the four-band wind ladder with
your own band lit — under a chase view of mangroves, lagoons,
planting pads and capture nets.

## Layout

- `game/` — the playable static game (`index.html`, `src/` split by
  job: `config.js` tuning and palette, `wind.js` altitude wind
  layers, `terrain.js` swamp height and features, `physics.js`
  wingsuit energy model, seed pods and net capture, `missions.js`
  the three sorties and scoring, `render-world.js` mangrove,
  lagoons and nets, `render-ship.js` the wingsuit pilot,
  `instruments.js` the panel, `input.js` controls, `audio.js`
  synthesised wind, `shots.js` staged screenshot scenes,
  `main.js` the loop).
- `screenshots/` — cover (full dive, seed pod falling to the
  planting pad), title, lagoon-net flare, storm-drain dive.
- `main.ts` — hands the game in: copies `game/` + `screenshots/`
  to the output directory and writes `dossier.json`.
