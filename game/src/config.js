// Rotor Over the Acacia — tuning constants and palette.
// An airship is flown with heat, not wings: the burner warms the
// envelope, the vent cools it, ballast is lift you can only spend
// once, and the wind changes direction with altitude, so choosing
// a height is choosing a course.

export const VIEW = { w: 1280, h: 720, panelH: 124, sx: 4.4, sy: 3.3 };
export const WORLD = { minX: 40, maxX: 3560, ceiling: 215 };

export const SHIP = {
  envelopeLen: 54,        // metres, nose to tail
  gondolaDrop: 10.5,      // gondola keel below envelope centre
  tempAmbient: 34,        // envelope drifts toward this
  tempNeutral: 52,        // lift zero here (before jump charges spent)
  burnerHeat: 26,         // degrees per second while burning
  ventCool: 34,           // degrees per second while venting
  coolRate: 0.055,        // passive drift toward ambient, per second
  liftPerDegree: 0.16,    // vertical accel per degree off neutral
  ballastLift: 0.55,      // permanent lift accel per bag dropped
  ballastKick: 2.6,       // instant climb impulse per bag
  verticalDrag: 0.55,
  thrustAccel: 3.4,       // propeller, metres per second squared
  horizontalDrag: 0.14,
  windGrip: 0.22,         // how fast the wind takes hold of the hull
  maxSpeed: 19,
  moorRadius: 17,         // capture ring around a mast head
  moorMaxVx: 2.4,
  moorMaxVy: 1.8,
};

export const PALETTE = {
  skyTop: '#5fb6d9', skyMid: '#cfe8c8', skyLow: '#f9df9e',
  sun: '#fff3c4', sunCore: '#ffe89a',
  duneFar: '#c9b458', duneMid: '#b3a04a', duneNear: '#9a8f3c',
  duneShade: '#6f7030', saltPan: '#e8ddba',
  oasis: '#1fa8a0', oasisDeep: '#147a7d', palm: '#4a7d2e',
  palmDark: '#33541f', tent: '#8a4b2d', rock: '#9c5a3c',
  rockDark: '#743f27', mast: '#5d4030',
  envelope: '#f4ead2', envelopeStripe: '#d94f2a', envelopeTrim: '#1f4d3a',
  gondola: '#6b4429', brass: '#c9973f',
  panel: '#17303a', panelEdge: '#c9973f', ink: '#f4ead2',
  lampOn: '#ffd75e', lampOff: '#3d5a66', warn: '#ff7a59',
  good: '#7ee2a0',
};

// Deterministic hash for scattered detail (palms, rocks, tents):
// same erg every run, no random source anywhere in the game.
export function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
