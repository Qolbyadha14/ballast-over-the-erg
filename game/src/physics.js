// Wingsuit physics: altitude is fuel, speed is lift. Dive (S)
// trades height for speed, flare (W) trades speed back for
// height and burns stamina, carve (A/D) rolls the membrane.
// Too slow and the wing stalls — sink rate explodes. The capture
// net takes a pilot who arrives flared, not one who arrives hot.
// Fixed-step, deterministic, no clock, no dice.

import { SHIP, WORLD, clamp } from './config.js';
import { windAt } from './wind.js';
import { groundHeight, mastById, CARAVAN_PAD } from './terrain.js';
import { MISSIONS, scoreMooring, scoreCrate, finishRun, startMission } from './missions.js';

export function stepShip(state, input, dt) {
  const s = state.ship;
  const m = MISSIONS[state.mission];
  state.time += dt;
  state.missionTime += dt;
  const wind = windAt(m, s.alt, state.time);
  s.windNow = wind;

  // --- membrane: temp carries airspeed energy x4 internally.
  // W = flare (needs stamina), S = dive.
  s.burnerOn = Boolean(input.burner && s.gas > 0);
  s.ventOn = Boolean(input.vent);
  if (s.burnerOn) s.gas = Math.max(0, s.gas - 5.5 * dt);
  else s.gas = Math.min(100, s.gas + 1.6 * dt); // arms recover
  const speed0 = Math.hypot(s.vx, s.vy);
  s.temp = clamp(speed0 * 4, 8, 118);

  // --- ballast: one-way lift ---
  if (input.dropBallast && s.ballast > 0) {
    s.ballast -= 1;
    state.stats.ballastUsed += 1;
    s.vy += SHIP.ballastKick + 1.4;
    state.events = [`Thermal flare popped — ${s.ballast} flares left`];
    state.dropped.push({ x: s.x, alt: s.alt - SHIP.gondolaDrop, vx: s.vx, vy: -1, kind: 'ballast' });
  }

  // --- crate: once dropped, the wind flies it ---
  if (input.dropCrate && s.crates > 0) {
    s.crates -= 1;
    state.crates.push({ x: s.x, alt: s.alt - SHIP.gondolaDrop - 1, vx: s.vx, vy: s.vy - 0.5, landed: false });
    state.events = ['Seed pod away — watch the low wind take it'];
  }

  // --- glide: sink rate is set by airspeed. Fast wing, shallow
  // sink; slow wing stalls and drops. Dive steepens and
  // accelerates; flare converts speed into a climb, briefly.
  const airspeed = Math.abs(s.vx);
  const sink = clamp(6.8 - airspeed * 0.44, 0.4, 6.8);
  let targetVy = -sink;
  if (s.ventOn) targetVy = -sink - 7.5;              // dive
  if (s.burnerOn) targetVy = clamp(airspeed * 0.38 - 2.0, -6, 6.5); // flare
  s.vy += (targetVy - s.vy) * Math.min(1, 1.5 * dt);
  s.vy = clamp(s.vy, -16, 9);

  // --- horizontal: carve, energy exchange, wind grip ---
  const dir = s.vx >= 0 ? 1 : -1;
  if (s.ventOn) s.vx += dir * 6.5 * dt;              // height -> speed
  if (s.burnerOn) s.vx -= dir * Math.min(airspeed, 4.2) * dt; // speed -> height
  s.vx += input.thrust * 3.6 * dt;                   // carve
  s.vx += (dir * 13.5 - s.vx) * 0.10 * dt;          // membrane cruise pull
  s.vx += (wind - s.vx) * 0.10 * dt;
  s.vx = clamp(s.vx, -SHIP.maxSpeed, SHIP.maxSpeed);
  if (Math.abs(input.thrust) > 0.05) s.facing = input.thrust > 0 ? 1 : -1;
  else if (Math.abs(s.vx) > 1.2) s.facing = s.vx > 0 ? 1 : -1;

  s.x += s.vx * dt;
  s.alt += s.vy * dt;
  s.x = clamp(s.x, WORLD.minX, WORLD.maxX);
  if (s.alt > WORLD.ceiling) { s.alt = WORLD.ceiling; s.vy = Math.min(s.vy, 0); }

  // Heading for the compass tape: east 090, west 270, eased between.
  const targetHeading = s.vx >= 0 ? 90 : 270;
  let dh = targetHeading - s.heading;
  if (dh > 180) dh -= 360; if (dh < -180) dh += 360;
  s.heading = (s.heading + dh * Math.min(1, dt * 1.6) + 360) % 360;

  // --- ground: the keel meets the erg ---
  const keel = s.alt - SHIP.gondolaDrop;
  const ground = groundHeight(s.x);
  s.grounded = false;
  if (keel <= ground) {
    const impact = Math.abs(s.vy) + Math.abs(s.vx) * 0.35;
    s.alt = ground + SHIP.gondolaDrop;
    if (s.vy < -3.6 || Math.abs(s.vx) > 15) {
      const dmg = Math.round((impact - 2) * 6);
      if (dmg > 0) {
        s.hull -= dmg;
        state.shake = Math.min(1, dmg / 22);
        state.events = [`Membrane scraped the mangrove — hull ${Math.max(0, s.hull)}%`];
      }
    }
    s.vy = Math.max(0, s.vy);
    s.vx *= Math.max(0, 1 - 2.2 * dt);
    s.grounded = true;
    if (Math.abs(s.vx) < 3.2 && s.ballast === 0) {
      state.phase = 'lost';
      state.events = ['Down in the swamp — no stamina, no flare left. Press R.'];
    }
  }
  if (s.hull <= 0) {
    s.hull = 0;
    state.phase = 'lost';
    state.events = ['The membrane is torn beyond flying. Press R to refly.'];
  }

  stepCrates(state, dt);
  stepDropped(state, dt);
  checkMooring(state);
  return state;
}

function stepCrates(state, dt) {
  const m = MISSIONS[state.mission];
  for (const c of state.crates) {
    if (c.landed) continue;
    const wind = windAt(m, c.alt, state.time);
    c.vy -= 7.5 * dt;                       // parachute, not free fall
    c.vy = Math.max(c.vy, -6.5);
    c.vx += (wind - c.vx) * 0.5 * dt;
    c.x += c.vx * dt;
    c.alt += c.vy * dt;
    const ground = groundHeight(c.x);
    if (c.alt <= ground + 1) {
      c.alt = ground + 1;
      c.landed = true;
      state.cratesLanded += 1;
      scoreCrate(state, Math.abs(c.x - CARAVAN_PAD.x));
    }
  }
}

function stepDropped(state, dt) {
  for (const d of state.dropped) {
    d.vy -= 12 * dt;
    d.x += d.vx * dt;
    d.alt += d.vy * dt;
    const ground = groundHeight(d.x);
    if (d.alt < ground) { d.alt = ground; d.vy = 0; d.vx = 0; }
  }
  // Landed ballast stays visible on the sand as a spent-lift marker.
  if (state.dropped.length > 24) state.dropped.splice(0, state.dropped.length - 24);
}

function checkMooring(state) {
  if (state.phase !== 'flying') return;
  const s = state.ship;
  const m = MISSIONS[state.mission];
  const mast = mastById(m.targetMast);
  const dx = s.x - mast.x;
  const dy = (s.alt - 4) - mast.headAlt; // nose ring rides below centre
  const dist = Math.hypot(dx, dy);
  s.moorDist = dist;
  const cratesDone = state.cratesLanded >= m.needCrates;
  if (dist < SHIP.moorRadius && Math.abs(s.vx) < SHIP.moorMaxVx
      && Math.abs(s.vy) < SHIP.moorMaxVy && cratesDone) {
    const gentleness = clamp(1 - (Math.abs(s.vx) / SHIP.moorMaxVx
      + Math.abs(s.vy) / SHIP.moorMaxVy) / 2, 0, 1);
    scoreMooring(state, gentleness);
    if (state.mission >= MISSIONS.length - 1) {
      finishRun(state);
    } else {
      state.phase = 'moored';
      state.bannerT = 2.6;
    }
  } else if (dist < SHIP.moorRadius && !cratesDone) {
    state.events = ['The planters wave you off — seed pods first, pilot.'];
  } else if (dist < SHIP.moorRadius + 6
      && (Math.abs(s.vx) >= SHIP.moorMaxVx || Math.abs(s.vy) >= SHIP.moorMaxVy)) {
    state.events = ['Too hot for the net — flare, bleed speed, then ease in.'];
  }
}

export function advanceAfterMooring(state) {
  startMission(state, state.mission + 1);
  return state;
}
