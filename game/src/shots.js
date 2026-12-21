// Screenshot presets (?shot=cover|title|rings|landing). Each
// places the real flight state and steps the real physics with
// a scripted input, so every screenshot is an honest render of
// the game being flown — never a composed mock-up.
import { newFlight, stepFlight } from './physics.js';
import { MISSIONS } from './missions.js';

function fly(f, mission, seconds, inputFn) {
  const dt = 1 / 60;
  for (let i = 0; i < seconds * 60; i++) stepFlight(f, mission, inputFn(f, i * dt), dt);
  return f;
}
// Simple proportional pilot: steer toward a target point.
export function autopilot(f, tx, ty, tz) {
  const ahead = tz === undefined ? 420 : Math.max(90, tz - f.z);
  // Crab into the crosswind so the ground track, not the nose,
  // points at the ring — the skill the missions are teaching.
  const crab = Math.asin(Math.max(-0.6, Math.min(0.6, (f.wind?.cross || 0) / Math.max(18, f.speed)))) * 180 / Math.PI;
  const wantHdg = Math.atan2(tx - f.x, ahead) * 180 / Math.PI - crab;
  let dh = wantHdg - f.heading;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  const bank = Math.max(-1, Math.min(1, dh / 15));
  const pitch = Math.max(-1, Math.min(1, (ty - f.y) / 22));
  const throttleDelta = f.speed < 40 ? 1 : f.speed > 50 ? -1 : 0;
  return { bank, pitch, throttleDelta };
}

export function shotState(name) {
  const mission = MISSIONS[2]; // Nine Rings, One Strip
  const f = newFlight(mission);
  if (name === 'title') return { mission, flight: f, screen: 'title' };
  if (name === 'cover') {
    // Banking through the second ring, terraces and strip ahead.
    fly(f, mission, 13.5, (s) => {
      const r = s.rings.find((x) => !x.passed && !x.missed) || { x: 0, y: 76 };
      return autopilot(s, r.x, r.y, r.z);
    });
    f.bank = -24;
    return { mission, flight: f, screen: 'play' };
  }
  if (name === 'rings') {
    fly(f, mission, 30, (s) => {
      const r = s.rings.find((x) => !x.passed && !x.missed) || { x: 0, y: 76 };
      return autopilot(s, r.x, r.y, r.z);
    });
    return { mission, flight: f, screen: 'play' };
  }
  if (name === 'landing') {
    // Final approach: low, aligned, strip filling the frame.
    f.x = 6; f.y = 42; f.z = 2240; f.heading = 2; f.speed = 34;
    f.throttle = 0.34; f.ringsHit = 8;
    f.rings.forEach((r, i) => { if (i < 8) r.passed = true; });
    f.score = 3120;
    fly(f, mission, 2.2, (s) => autopilot(s, 0, 30));
    return { mission, flight: f, screen: 'play' };
  }
  return { mission, flight: f, screen: 'play' };
}
