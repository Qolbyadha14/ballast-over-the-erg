// Wind layers: the erg's sky is stacked in four bands and each band
// blows its own way. An airship captain steers by climbing or
// sinking into a kinder band — the wind ladder on the panel shows
// every band, with the ship's own band lit.

export const BANDS = [
  { name: 'SURFACE', lo: 0, hi: 48 },
  { name: 'PALM', lo: 48, hi: 96 },
  { name: 'KESTREL', lo: 96, hi: 150 },
  { name: 'HIGH ROAD', lo: 150, hi: 400 },
];

export function bandIndex(alt) {
  for (let i = 0; i < BANDS.length; i += 1) {
    if (alt < BANDS[i].hi) return i;
  }
  return BANDS.length - 1;
}

// Smooth blend across band edges so crossing a boundary is a shear
// you feel building, not a wall.
export function windAt(mission, alt, time) {
  const layers = mission.wind;
  let w = layers[bandIndex(alt)];
  for (let i = 0; i < BANDS.length - 1; i += 1) {
    const edge = BANDS[i].hi;
    const blend = 14;
    if (alt > edge - blend && alt < edge + blend) {
      const t = (alt - (edge - blend)) / (2 * blend);
      w = layers[i] * (1 - t) + layers[i + 1] * t;
    }
  }
  if (mission.gust) {
    // Haboob edge: deterministic gust fronts rolling through bands.
    w += mission.gust * Math.sin(time * 0.55 + alt * 0.035);
    w += mission.gust * 0.55 * Math.sin(time * 1.7 + alt * 0.011 + 2.1);
  }
  return w;
}

export function windWords(w) {
  const a = Math.abs(w);
  const dir = w >= 0 ? 'EAST' : 'WEST';
  if (a < 1.5) return 'near calm';
  if (a < 4) return `light ${dir}`;
  if (a < 8) return `fresh ${dir}`;
  if (a < 12) return `strong ${dir}`;
  return `HABOOB ${dir}`;
}
