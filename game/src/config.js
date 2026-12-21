// Triplane Over the Terraces — shared constants.
// A chase-view flight game: a scarlet triplane seen from behind,
// flying a ring course over flooded rice terraces at dawn, then
// landing on the grass strip. One concrete number anchors it:
// 9 rings, 1 strip, 100 litres of fuel.
export const W = 1280;
export const H = 720;
export const HORIZON = 300;
export const FOCAL = 620;
export const CAM_BACK = 26;
export const CAM_UP = 7;
export const VIEW_DEPTH = 900;
export const STALL_SPEED = 19;
export const MAX_SPEED = 62;
export const RING_RADIUS = 20;
export const GRAVITY = 9.8;

export const PALETTE = {
  skyTop: '#2e5f8a', skyMid: '#7fb2d9', skyLow: '#f6c177',
  sun: '#fff3c4', cloud: 'rgba(255,250,240,0.92)',
  paddyA: '#7ec850', paddyB: '#4da33a', paddyC: '#a8d94e',
  water: '#8fd0e8', bund: '#5d7a35', hill: '#3e7a3c',
  scarlet: '#c1272d', cream: '#f7ead1', brass: '#c9973f',
  ink: '#1c2733', panel: '#24313d', gauge: '#f4ecd8',
  ring: '#ffb703', ringNext: '#ff5d3a', ringDone: '#39d98a',
  strip: '#b8a888', stripEdge: '#fff8e7',
};
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const deg2rad = (d) => (d * Math.PI) / 180;
export function wrapHeading(h) {
  let x = h % 360;
  if (x < 0) x += 360;
  return x;
}
export function headingDelta(a, b) {
  let d = wrapHeading(a - b);
  if (d > 180) d -= 360;
  return d;
}
