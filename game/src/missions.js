// Three sorties over the same terraced valley. Each is a ring
// course flown north, ending in a landing on the grass strip.
// Rings sit 55-120 m up: low enough that the terraces fill the
// frame, high enough to dive through for speed.
function ring(x, y, z) { return { x, y, z, passed: false, missed: false }; }

export const MISSIONS = [
  {
    name: 'First Light Circuit',
    brief: '5 rings over the flooded terraces, then land on the strip.',
    wind: 1.5, thermal: 0.6, fuel: 100,
    rings: [ring(0, 78, 420), ring(-70, 92, 760), ring(60, 70, 1100),
            ring(-40, 105, 1500), ring(0, 82, 1950)],
  },
  {
    name: 'Crosswind Harvest',
    brief: '7 rings, a real crosswind, two low gates between the huts.',
    wind: 5.5, thermal: 1.0, fuel: 92,
    rings: [ring(40, 70, 380), ring(-80, 92, 700), ring(70, 68, 1020),
            ring(-50, 104, 1340), ring(85, 78, 1660), ring(-65, 88, 1940),
            ring(0, 72, 2180)],
  },
  {
    name: 'Nine Rings, One Strip',
    brief: '9 rings, gusting valley wind, 84 litres. Land it or walk.',
    wind: -5.5, thermal: 1.6, fuel: 84,
    rings: [ring(-45, 84, 340), ring(65, 66, 620), ring(-95, 98, 900),
            ring(50, 114, 1180), ring(-65, 74, 1460), ring(95, 92, 1720),
            ring(-85, 80, 1960), ring(40, 104, 2180), ring(0, 76, 2360)],
  },
];
export const START = { x: 0, y: 95, z: 0, heading: 0, speed: 38 };
