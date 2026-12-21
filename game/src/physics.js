// Flight model: throttle, bank-to-turn, pitch trades speed for
// height, stall below 19 m/s, crosswind drift, fuel burn, ring
// capture, terrain collision and a judged landing on the strip.
// Pure step function — the test harness flies it headlessly.
import { clamp, deg2rad, wrapHeading, headingDelta, STALL_SPEED, MAX_SPEED, RING_RADIUS } from './config.js';
import { terrainHeight, onStrip, STRIP } from './terrain.js';
import { windAt } from './wind.js';
import { START } from './missions.js';

export function newFlight(mission) {
  return {
    x: START.x, y: START.y, z: START.z, heading: START.heading,
    speed: START.speed, bank: 0, pitch: 0, vy: 0,
    throttle: 0.62, fuel: mission.fuel, hull: 100,
    t: 0, score: 0, ringsHit: 0, state: 'flying', // flying|landed|crashed
    message: '', messageT: 0, stall: false, wind: { cross: 0, lift: 0 },
    rings: mission.rings.map((r) => ({ ...r })),
  };
}

export function nextRing(f) {
  return f.rings.find((r) => !r.passed && !r.missed) || null;
}

// input: {bank:-1..1, pitch:-1..1, throttleDelta:-1..1}
export function stepFlight(f, mission, input, dt) {
  if (f.state !== 'flying') return f;
  f.t += dt;
  f.wind = windAt(f.t, mission);
  f.throttle = clamp(f.throttle + input.throttleDelta * dt * 0.55, 0, 1);
  if (f.fuel <= 0) f.throttle = 0;
  f.fuel = Math.max(0, f.fuel - dt * (0.18 + f.throttle * 0.78));

  const bankTarget = input.bank * 52; // degrees
  f.bank += clamp(bankTarget - f.bank, -140 * dt, 140 * dt);
  const pitchTarget = input.pitch * 20;
  f.pitch += clamp(pitchTarget - f.pitch, -60 * dt, 60 * dt);

  // Coordinated turn: bank angle sets turn rate, speed dilutes it.
  const turnRate = (Math.tan(deg2rad(f.bank)) * 9.8) / Math.max(14, f.speed);
  f.heading = wrapHeading(f.heading + (turnRate * 180 / Math.PI) * dt);

  // Energy: engine pushes, drag and climb bleed, dive pays back.
  const thrust = f.throttle * 13.5;
  const drag = 0.0042 * f.speed * f.speed + Math.abs(f.bank) * 0.012;
  const climbCost = Math.sin(deg2rad(f.pitch)) * 9.8;
  f.speed = clamp(f.speed + (thrust - drag - climbCost) * dt, 6, MAX_SPEED);

  f.stall = f.speed < STALL_SPEED;
  const liftVy = Math.sin(deg2rad(f.pitch)) * f.speed * 0.82;
  const sink = f.stall ? (STALL_SPEED - f.speed) * 1.15 + 3.5 : 1.1;
  f.vy = liftVy - sink + f.wind.lift;
  if (f.stall) f.pitch = Math.max(-22, f.pitch - 26 * dt); // nose drops

  const hr = deg2rad(f.heading);
  const vx = Math.sin(hr) * f.speed + f.wind.cross;
  const vz = Math.cos(hr) * f.speed;
  const prevZ = f.z, prevX = f.x, prevY = f.y;
  f.x += vx * dt;
  f.z += vz * dt;
  f.y += f.vy * dt;
  f.y = Math.min(f.y, 320);

  // Ring capture: crossing the ring plane within its radius.
  const ring = nextRing(f);
  if (ring && prevZ < ring.z && f.z >= ring.z) {
    const t = (ring.z - prevZ) / Math.max(0.001, f.z - prevZ);
    const cx = prevX + (f.x - prevX) * t;
    const cy = prevY + (f.y - prevY) * t;
    const dist = Math.hypot(cx - ring.x, cy - ring.y);
    if (dist <= RING_RADIUS) {
      ring.passed = true;
      f.ringsHit += 1;
      const centreBonus = Math.round(120 * (1 - dist / RING_RADIUS));
      f.score += 300 + centreBonus;
      f.message = dist < 5 ? `DEAD CENTRE +${300 + centreBonus}` : `RING ${f.ringsHit} +${300 + centreBonus}`;
    } else {
      ring.missed = true;
      f.message = 'RING MISSED — the strip still counts';
    }
    f.messageT = 2.4;
  }

  // Ground contact: a landing is judged, anything else is a crash.
  const ground = terrainHeight(f.x, f.z);
  if (f.y <= ground + 1.6) {
    const gentle = f.vy > -4.2 && Math.abs(f.bank) < 14;
    const aligned = Math.abs(headingDelta(f.heading, 0)) < 24;
    if (onStrip(f.x, f.z) && gentle && aligned && f.speed < 46) {
      f.state = 'landed';
      f.y = ground + 1.6;
      const ringBonus = f.ringsHit * 150;
      const fuelBonus = Math.round(f.fuel * 4);
      f.score += 800 + ringBonus + fuelBonus;
      f.message = `LANDED — strip +800, rings +${ringBonus}, fuel +${fuelBonus}`;
    } else if (gentle && f.speed < 30 && !onStrip(f.x, f.z)) {
      f.state = 'crashed';
      f.hull = 45;
      f.message = 'PUT IT IN A PADDY — bent, not broken. R to retry';
    } else {
      f.state = 'crashed';
      f.hull = 0;
      f.message = f.vy <= -4.2 ? 'CAME DOWN TOO HARD' : 'CARTWHEELED OFF THE STRIP';
    }
    f.messageT = 99;
  }
  if (f.z > STRIP.z1 + 500 && f.state === 'flying') {
    f.message = 'PAST THE STRIP — turn back, fuel permitting';
    f.messageT = Math.max(f.messageT, 1.2);
  }
  if (f.messageT > 0 && f.messageT < 90) f.messageT -= dt;
  return f;
}

export function altitudeAgl(f) {
  return Math.max(0, f.y - terrainHeight(f.x, f.z));
}
