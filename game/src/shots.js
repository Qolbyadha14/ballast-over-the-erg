// Staged screenshot scenes (?shot=cover|title|mooring|haboob):
// real game state posed at the tense moments, rendered by the
// game's own code — never edited or composited.

import { startMission } from './missions.js';

export function stageShot(state, name) {
  if (name === 'title') {
    startMission(state, 0);
    state.phase = 'title';
    state.ship.x = 1010; state.ship.alt = 118; state.ship.vx = 16;
    state.ship.vy = -4; state.ship.ventOn = true;
    state.score = 0;
  } else if (name === 'mooring') {
    // Easing into the Waterhole Strip ring over palms and pool.
    startMission(state, 0);
    state.score = 420;
    state.time = 12;
    Object.assign(state.ship, {
      x: 1108, alt: 70, vx: 7.2, vy: 1.1, temp: 30,
      gas: 68, ballast: 5, hull: 100, burnerOn: true, ventOn: false,
      windNow: 2.5,
    });
    state.events = ['Flare… flare… bleed the speed, let the net take her'];
    state.bannerT = 0;
  } else if (name === 'haboob') {
    // Mission 3: riding the High Road with the dust wall astern.
    startMission(state, 2);
    state.score = 3650;
    state.time = 7.5;
    Object.assign(state.ship, {
      x: 3240, alt: 118, vx: 21, vy: -8.5, temp: 90,
      gas: 29, ballast: 3, hull: 84, burnerOn: false, ventOn: true, heading: 90,
      windNow: 11.8,
    });
    state.events = ['STORM ASTERN — dive now, flare once for the Saltflat Net'];
    state.bannerT = 0;
  } else {
    // Cover: crate falling toward the caravan pad, low wind dragging
    // it west, ship big overhead with the burner lit.
    startMission(state, 1);
    state.score = 1850;
    state.time = 9;
    Object.assign(state.ship, {
      x: 2028, alt: 104, vx: 19, vy: -9, temp: 84,
      gas: 74, ballast: 6, crates: 1, hull: 100, burnerOn: false, ventOn: true,
      windNow: -2.0,
    });
    state.crates = [{ x: 2058, alt: 44, vx: -1.5, vy: -5.8, landed: false }];
    state.events = ['Seed pod away — the low wind is dragging her west'];
    state.bannerT = 0;
  }
  return state;
}
