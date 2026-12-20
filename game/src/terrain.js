// The erg: dune sea, two oases, rock mesas, mooring masts and the
// caravan pad. One height function drives both the drawing and the
// collision, so what the pilot sees is exactly what the keel meets.

export const MASTS = [
  { id: 'home', name: 'Home Strip', x: 190, headAlt: 62 },
  { id: 'oasis', name: 'Waterhole Strip', x: 1180, headAlt: 66 },
  { id: 'far', name: 'Far Strip', x: 2680, headAlt: 72 },
  { id: 'salt', name: 'Dry Pan Strip', x: 3380, headAlt: 60 },
];

export const OASES = [
  { x: 1120, halfWidth: 130 },
  { x: 2620, halfWidth: 105 },
];

export const CARAVAN_PAD = { x: 2080, radius: 55 };

export const MESAS = [
  { x: 720, halfWidth: 55, top: 58 },
  { x: 1760, halfWidth: 62, top: 74 },
  { x: 3030, halfWidth: 58, top: 64 },
];

function duneHeight(x) {
  let h = 14
    + 9 * Math.sin(x * 0.0042 + 1.3)
    + 6 * Math.sin(x * 0.011 + 4.0)
    + 3 * Math.sin(x * 0.031 + 0.7);
  // Oasis basins sit low and flat; the salt pan is a white table.
  for (const o of OASES) {
    const d = Math.abs(x - o.x);
    if (d < o.halfWidth + 90) {
      const t = Math.max(0, (d - o.halfWidth) / 90);
      h = 5 * (1 - t) + h * t;
    }
  }
  if (x > 3220) {
    const t = Math.min(1, (x - 3220) / 160);
    h = h * (1 - t) + 4 * t;
  }
  return h;
}

export function groundHeight(x) {
  let h = duneHeight(x);
  for (const m of MESAS) {
    const d = Math.abs(x - m.x);
    if (d < m.halfWidth) {
      // Flat-topped mesa with steep flanks.
      const flank = Math.min(1, (m.halfWidth - d) / 16);
      h = Math.max(h, m.top * flank + h * (1 - flank));
    }
  }
  return h;
}

export function mastById(id) {
  return MASTS.find((m) => m.id === id);
}
