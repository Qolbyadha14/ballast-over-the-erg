// Airship physics: heat is lift, ballast is spent lift, the wind
// layer owns your course, and the mooring ring only takes a ship
// that arrives slow. Fixed-step, deterministic, no clock, no dice.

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

  // --- rotor: an unpowered rotor only lifts while air moves
  // through it. Airspeed feeds rpm; flying slow starves it, the
  // prerotator (W, burns fuel) spins it back up, flaring (S)
  // brakes the disc. temp carries rotor rpm x10 internally.
  s.burnerOn = Boolean(input.burner && s.gas > 0);
  s.ventOn = Boolean(input.vent);
  if (s.burnerOn) {
    s.temp += SHIP.burnerHeat * dt;
    s.gas = Math.max(0, s.gas - 3.4 * dt);
  }
  if (s.ventOn) s.temp -= SHIP.ventCool * dt;
  const rotorEq = clamp(30 + Math.abs(s.vx) * 2.6, 30, 80);
  s.temp += (rotorEq - s.temp) * 0.16 * dt;
  s.temp = clamp(s.temp, 8, 118);

  // --- ballast: one-way lift ---
  if (input.dropBallast && s.ballast > 0) {
    s.ballast -= 1;
    state.stats.ballastUsed += 1;
    s.vy += SHIP.ballastKick;
    state.events = [`Jump charge spent — ${s.ballast} charges left`];
    state.dropped.push({ x: s.x, alt: s.alt - SHIP.gondolaDrop, vx: s.vx, vy: -1, kind: 'ballast' });
  }

  // --- crate: once dropped, the wind flies it ---
  if (input.dropCrate && s.crates > 0) {
    s.crates -= 1;
    state.crates.push({ x: s.x, alt: s.alt - SHIP.gondolaDrop - 1, vx: s.vx, vy: s.vy - 0.5, landed: false });
    state.events = ['Crate away — watch the low wind take it'];
  }

  // --- vertical: buoyancy against drag ---
  const lift = (s.temp - SHIP.tempNeutral) * SHIP.liftPerDegree;
  s.vy += lift * dt;
  s.vy -= s.vy * SHIP.verticalDrag * dt;
  s.vy = clamp(s.vy, -9, 9);

  // --- horizontal: prop thrust, drag, wind grip ---
  s.vx += input.thrust * SHIP.thrustAccel * dt;
  s.vx -= s.vx * SHIP.horizontalDrag * dt;
  s.vx += (wind - s.vx) * SHIP.windGrip * dt;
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
    if (s.vy < -2.2 || Math.abs(s.vx) > 6) {
      const dmg = Math.round((impact - 2) * 6);
      if (dmg > 0) {
        s.hull -= dmg;
        state.shake = Math.min(1, dmg / 22);
        state.events = [`Skids scraped the savanna — hull ${Math.max(0, s.hull)}%`];
      }
    }
    s.vy = Math.max(0, s.vy);
    s.vx *= Math.max(0, 1 - 2.2 * dt);
    s.grounded = true;
    if (s.gas <= 0 && s.ballast === 0 && s.temp < SHIP.tempNeutral - 6) {
      state.phase = 'lost';
      state.events = ['Stranded in the grass — no fuel, no jump charge, rotor still. Press R.'];
    }
  }
  if (s.hull <= 0) {
    s.hull = 0;
    state.phase = 'lost';
    state.events = ['The rotor is bent beyond flying. Press R to refly the sortie.'];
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
    state.events = ['The rangers wave you off — crates first, pilot.'];
  } else if (dist < SHIP.moorRadius + 6
      && (Math.abs(s.vx) >= SHIP.moorMaxVx || Math.abs(s.vy) >= SHIP.moorMaxVy)) {
    state.events = ['Too hot for the gate — kill the way on her, then ease in.'];
  }
}

export function advanceAfterMooring(state) {
  startMission(state, state.mission + 1);
  return state;
}
