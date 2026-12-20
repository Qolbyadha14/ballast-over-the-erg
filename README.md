# Rotor Over the Acacia — Gyrocopter Vet Run

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/qolbyadha14/ballast-over-the-erg/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/qolbyadha14/ballast-over-the-erg/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)


Entry for [make.fun](https://make.fun/c/best-flight-game-20261220-1200) —
a gyrocopter vet run over a flat-top acacia savanna: waterholes,
giraffes by the ranger pad, kopje rocks, and strip gates that only
take a gyro arriving slow. A gyrocopter's rotor is unpowered — it
only lifts while air moves through it, so flying slow starves the
rotor and the prerotator burns fuel to spin it back up. The wind
blows a different way in each of four altitude bands, and climbing
or sinking is how you choose a course.

## How to fly

Open `game/index.html` in a desktop browser. No build step, no network.

- **W / ↑** prerotator — spin the rotor up (burns fuel).
  **S / ↓** flare — brake the disc and sink. Mouse hold prerotates
  too; mouse position trims the propeller.
- **A / D** or **← →** propeller. Airspeed feeds the rotor: keep
  moving or watch the RPM gauge starve.
- **SPACE** drop a vet crate (the low wind flies it once it leaves
  the skids). **B** jump charge — stored rotor energy, gone for
  good. **P** pause, **M** mute, **R** restart.
- **Mission 1 — First Landing:** land through the Waterhole Strip gate.
- **Mission 2 — Medicine for the Rangers:** low air blows west, the
  high road east. Drop 2 vet crates on the ranger pad rings, then
  land at Far Strip.
- **Mission 3 — Dust Devil Wall:** gusting layers and thin fuel.
  Ride the High Road east, sink late, land at the Dry Pan Strip.
- Scraping the skids on a kopje tears the hull. Run out of fuel
  and jump charges in the grass and the savanna keeps you.

The HUD is a lit brass instrument panel — altitude, speed, heading
and compass tape, rotor RPM with a starving warning, fuel, hull,
jump charges, and the four-band wind ladder with your own band
lit — under a chase view of acacias, waterholes, kopjes and gates.

## Layout

- `game/` — the playable static game (`index.html`, `src/` split by
  job: `config.js` tuning and palette, `wind.js` altitude wind
  layers, `terrain.js` savanna height and features, `physics.js`
  rotor model, crates and gate capture, `missions.js` the three
  sorties and scoring, `render-world.js` savanna, waterholes and
  gates, `render-ship.js` the gyrocopter, `instruments.js` the
  panel, `input.js` controls, `audio.js` synthesised rotor and
  wind, `shots.js` staged screenshot scenes, `main.js` the loop).
- `screenshots/` — cover (vet crate falling to the ranger pad),
  title, waterhole landing, dust devil wall.
- `main.ts` — hands the game in: copies `game/` + `screenshots/`
  to the output directory and writes `dossier.json`.
