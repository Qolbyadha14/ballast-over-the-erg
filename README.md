# Ballast Over the Erg — Airship Mooring Run

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/qolbyadha14/ballast-over-the-erg/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/qolbyadha14/ballast-over-the-erg/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

Entry for [make.fun](https://make.fun/c/best-flight-game-20261220-1200) —
the airship *Erg Queen* working a midday dune sea: oasis pools and
palms, rock mesas, a camel caravan waiting for water, and mooring
masts whose capture rings only take a ship that arrives slow. An
airship has no wings, so heat is lift and altitude is steering —
the wind blows a different way in each of four altitude bands, and
climbing or sinking is how you choose a course.

## How to fly

Open `game/index.html` in a desktop browser. No build step, no network.

- **W / ↑** burner — heat the envelope and climb (burns gas).
  **S / ↓** vent — cool fast and sink. Mouse hold burns too;
  mouse position trims the propeller.
- **A / D** or **← →** propeller. The wind layer still owns most
  of your course — check the wind ladder before you fight it.
- **SPACE** drop a water crate (the low wind flies it once it
  leaves the gondola). **B** drop ballast — instant lift, gone
  for good. **P** pause, **M** mute, **R** restart.
- **Mission 1 — First Mooring:** moor at the Oasis Mast ring.
- **Mission 2 — Water for the Caravan:** low air blows west, the
  high road east. Drop 2 crates on the caravan pad rings, then
  moor at Far Mast.
- **Mission 3 — The Haboob Edge:** gusting layers and thin gas.
  Ride the High Road east, sink late, moor at the Salt Pan Mast.
- Scraping the keel on a dune or mesa tears the hull. Run out of
  gas and ballast on the sand and the erg keeps you.

The HUD is a lit brass instrument panel — altitude, speed, heading
and compass tape, envelope temperature, burner gas, hull, ballast
bags, and the four-band wind ladder with your own band lit — under
a chase view of dunes, oases, mesas and masts.

## Layout

- `game/` — the playable static game (`index.html`, `src/` split by
  job: `config.js` tuning and palette, `wind.js` altitude wind
  layers, `terrain.js` erg height and features, `physics.js`
  buoyancy, crates and mooring capture, `missions.js` the three
  sorties and scoring, `render-world.js` dunes, oases and masts,
  `render-ship.js` the *Erg Queen*, `instruments.js` the panel,
  `input.js` controls, `audio.js` synthesised burner and wind,
  `shots.js` staged screenshot scenes, `main.js` the loop).
- `screenshots/` — cover (crate falling to the caravan pad), title,
  oasis mooring, haboob edge.
- `main.ts` — hands the game in: copies `game/` + `screenshots/`
  to the output directory and writes `dossier.json`.
