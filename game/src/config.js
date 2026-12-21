// Membrane Over the Mangrove — tuning constants and palette.
// A wingsuit has no engine: altitude is fuel, speed is lift.
// Dive to buy speed with height, flare to buy height back with
// speed, stall if you get greedy. Wind layers still own the
// course, so choosing a height is choosing a direction.

export const VIEW = { w: 1280, h: 720, panelH: 124, sx: 4.4, sy: 3.3 };
export const WORLD = { minX: 40, maxX: 3560, ceiling: 215 };

export const SHIP = {
  envelopeLen: 54,        // metres, nose to tail
  gondolaDrop: 2.5,       // belly below body centre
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
  maxSpeed: 26,
  moorRadius: 27,         // capture net between mangrove poles
  moorMaxVx: 8.5,
  moorMaxVy: 4.4,
};

export const PALETTE = {
  skyTop: '#3d8fa8', skyMid: '#a8d8b8', skyLow: '#f2e3a0',
  sun: '#fff3c4', sunCore: '#ffe89a',
  duneFar: '#5d8a5a', duneMid: '#47784a', duneNear: '#35663c',
  duneShade: '#234d2c', saltPan: '#cfe0b8',
  oasis: '#1f9e8f', oasisDeep: '#116b63', palm: '#2e7d32',
  palmDark: '#1b4d24', tent: '#6b4a2d', rock: '#5d6b52',
  rockDark: '#3d4a38', mast: '#4a3520',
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
