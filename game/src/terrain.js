// Terraced rice-paddy heightfield. Deterministic: the same (x, z)
// always gives the same height, so physics, rendering and tests
// agree without storing a map. Hills are quantised into flat
// terrace steps — that stepping is what reads as "terraces" in
// perspective, with flooded steps catching the dawn light.
import { clamp } from './config.js';

export const STRIP = { x: 0, z0: 2480, z1: 2820, halfWidth: 16 };

function hillBase(x, z) {
  const side = Math.max(0, (Math.abs(x) - 260) / 420);
  return (
    26 * Math.sin(x * 0.004 + 1.7) * Math.cos(z * 0.0028) +
    18 * Math.sin(z * 0.005 + x * 0.0016) +
    side * side * 130
  );
}

export function terrainHeight(x, z) {
  const valley = clamp((Math.abs(x) - 120) / 260, 0, 1);
  let h = hillBase(x, z) * (0.25 + 0.75 * valley) + 14;
  const step = 4.5;
  h = Math.max(0, Math.floor(h / step) * step);
  if (Math.abs(x - STRIP.x) < 70 && z > STRIP.z0 - 160 && z < STRIP.z1 + 80) {
    const t = clamp((Math.abs(x - STRIP.x) - 26) / 44, 0, 1);
    h = h * t + 4.5 * (1 - t);
  }
  return h;
}

export function isFlooded(x, z) {
  const h = terrainHeight(x, z);
  return (((Math.round(h / 4.5) + Math.floor(z / 90)) % 3) + 3) % 3 === 0;
}

export function onStrip(x, z) {
  return Math.abs(x - STRIP.x) <= STRIP.halfWidth && z >= STRIP.z0 && z <= STRIP.z1;
}

// Deterministic scatter hash for trees and huts (never random).
export function scatterAt(gx, gz) {
  let n = (gx * 374761393 + gz * 668265263) | 0;
  n = (n ^ (n >> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >> 16)) >>> 0) / 4294967296;
}
