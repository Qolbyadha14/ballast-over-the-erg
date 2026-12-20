// Staged screenshot scenes (?shot=cover|title|mooring|haboob):
// real game state posed at the tense moments, rendered by the
// game's own code — never edited or composited.

import { startMission } from './missions.js';

export function stageShot(state, name) {
  if (name === 'title') {
    startMission(state, 0);
    state.phase = 'title';
    state.ship.x = 1010; state.ship.alt = 84; state.ship.vx = 6;
    state.ship.temp = 64; state.ship.burnerOn = true;
    state.score = 0;
  } else if (name === 'mooring') {
    // Easing into the Waterhole Strip ring over palms and pool.
    startMission(state, 0);
    state.score = 420;
    state.time = 12;
    Object.assign(state.ship, {
      x: 1108, alt: 72, vx: 1.6, vy: -0.4, temp: 54,
      gas: 68, ballast: 5, hull: 100, burnerOn: false, ventOn: true,
      windNow: 2.5,
    });
    state.events = ['Slow… slow… keep the rotor fed, let the gate take her'];
    state.bannerT = 0;
  } else if (name === 'haboob') {
    // Mission 3: riding the High Road with the dust wall astern.
    startMission(state, 2);
    state.score = 3650;
    state.time = 7.5;
    Object.assign(state.ship, {
      x: 3240, alt: 116, vx: 13.5, vy: 1.2, temp: 71,
      gas: 29, ballast: 3, hull: 84, burnerOn: true, heading: 90,
      windNow: 11.8,
    });
    state.events = ['DUST WALL ASTERN — ride the High Road, sink late for Dry Pan'];
    state.bannerT = 0;
  } else {
    // Cover: crate falling toward the caravan pad, low wind dragging
    // it west, ship big overhead with the burner lit.
    startMission(state, 1);
    state.score = 1850;
    state.time = 9;
    Object.assign(state.ship, {
      x: 2028, alt: 92, vx: 5.5, vy: 0.8, temp: 66,
      gas: 74, ballast: 6, crates: 1, hull: 100, burnerOn: true,
      windNow: -2.0,
    });
    state.crates = [{ x: 2058, alt: 44, vx: -1.5, vy: -5.8, landed: false }];
    state.events = ['Crate away — the low wind is dragging her west'];
    state.bannerT = 0;
  }
  return state;
}
