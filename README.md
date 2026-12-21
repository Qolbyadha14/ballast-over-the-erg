# Triplane Over the Terraces — Ring Course Flight

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/qolbyadha14/ballast-over-the-erg/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/qolbyadha14/ballast-over-the-erg/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

Entry for [make.fun](https://make.fun/c/best-flight-game-20261220-1200) —
a chase-view flight game: a scarlet triplane seen from behind,
banking through a ring course over flooded rice terraces at dawn,
then landing on the grass strip. **9 rings, 1 strip, 100 litres.**
The terraces are a deterministic heightfield quantised into steps;
flooded paddies mirror the sky, huts and trees scatter by hash,
and the valley wind drifts you off every ring you aim at.

## How to fly

Open `game/index.html` in a desktop browser. No build step, no network.

- **A / D** or **← →** bank (banking is how you turn).
  **W / S** or **↑ ↓** pitch — climb bleeds speed, diving buys it.
  **Shift / Ctrl** throttle. Hold the mouse to steer with it.
- **Stall below 68 km/h:** the nose drops until you dive for speed.
- **Fuel is a decision:** full throttle burns the tank; mission 3
  gives you 84 litres for 9 rings and a landing.
- **Rings** score 300 plus a centre bonus; a missed ring costs
  the bonus, not the sortie. The **strip** only forgives a gentle,
  aligned, slow arrival — anything else is a paddy or a cartwheel.
- **P** pause, **M** mute, **R** restart, **Esc** menu.

## Sorties

1. **First Light Circuit** — 5 rings, light wind, learn the valley.
2. **Crosswind Harvest** — 7 rings, a real crosswind, low gates.
3. **Nine Rings, One Strip** — 9 rings, gusting wind, 84 litres.

## Structure

`game/src/` splits one job per file: `config` (constants/palette),
`terrain` (terraced heightfield + strip), `wind` (gusts/thermals),
`missions` (ring courses), `physics` (flight model, stall, landing
judgement), `input`, `audio` (rotary hum + chimes), `render-world`
(perspective terraces/rings/strip), `render-ship` (the triplane),
`instruments` (lit gauges, compass tape, ALT/SPD/HDG HUD),
`shots` (screenshot presets flown by an autopilot), `main` (loop).

`main.ts` hands the game in: it copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the kit's
vendored `buildDossier`. Screenshots are real renders of the game
in Chrome (`?shot=cover|title|rings|landing`).

MIT licensed. Original art, names and code.
