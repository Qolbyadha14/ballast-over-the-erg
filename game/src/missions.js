// Three sorties over the erg, each asking a different question of
// the same ship: moor gently, drop water where the caravan waits
// (the wind owns the crate once it leaves the gondola), then run
// the haboob edge home on fumes.

import { mastById, CARAVAN_PAD } from './terrain.js';

export const MISSIONS = [
  {
    name: 'Mission 1 — First Landing',
    brief: 'Prerotator W, flare S, prop A/D. Land through the Waterhole Strip gate, slow and level.',
    wind: [1.5, 2.5, 3.5, 4.5], gust: 0,
    start: { x: 330, alt: 78 }, gas: 100, ballast: 6, crates: 0,
    targetMast: 'oasis', needCrates: 0,
  },
  {
    name: 'Mission 2 — Medicine for the Rangers',
    brief: 'Low air blows WEST, high air EAST. Drop 2 vet crates on the ranger pad (SPACE), then land at Far Strip.',
    wind: [-6.5, -2, 3.5, 7.5], gust: 0.8,
    start: { x: 1290, alt: 92 }, gas: 92, ballast: 6, crates: 2,
    targetMast: 'far', needCrates: 2,
  },
  {
    name: 'Mission 3 — Dust Devil Wall',
    brief: 'Gusting layers, thin gas. Ride the High Road east, sink late, land at Dry Pan Strip.',
    wind: [-4, 2, 8, 12.5], gust: 4.6,
    start: { x: 2790, alt: 118 }, gas: 56, ballast: 4, crates: 0,
    targetMast: 'salt', needCrates: 0,
  },
];

export function createState() {
  return {
    phase: 'title', // title | flying | moored | won | lost
    mission: 0, score: 0, time: 0, missionTime: 0,
    ship: null, crates: [], dropped: [], events: [],
    cratesLanded: 0, shake: 0, banner: '', bannerT: 0,
    stats: { ballastUsed: 0, bestDrop: null, gentleMoorings: 0 },
  };
}

export function startMission(state, index) {
  const m = MISSIONS[index];
  state.mission = index;
  state.missionTime = 0;
  state.crates = [];
  state.dropped = [];
  state.cratesLanded = 0;
  state.ship = {
    x: m.start.x, alt: m.start.alt, vx: 2, vy: 0,
    temp: 56, gas: m.gas, ballast: m.ballast, crates: m.crates,
    hull: state.ship ? state.ship.hull : 100,
    facing: 1, burnerOn: false, ventOn: false, grounded: false,
    heading: 90,
  };
  state.phase = 'flying';
  state.banner = m.name;
  state.bannerT = 3.2;
  state.events = [m.brief];
  return state;
}

export function targetOf(state) {
  const m = MISSIONS[state.mission];
  if (m.needCrates > 0 && state.cratesLanded + state.crates.length < m.needCrates
      && state.ship.crates > 0) {
    return { x: CARAVAN_PAD.x, alt: 8, label: 'RANGER PAD' };
  }
  const mast = mastById(m.targetMast);
  return { x: mast.x, alt: mast.headAlt, label: mast.name.toUpperCase() + ' RING' };
}

export function scoreMooring(state, gentleness) {
  const m = MISSIONS[state.mission];
  let pts = 800 + Math.round(300 * gentleness);
  pts += Math.round(state.ship.gas * 2);
  if (gentleness > 0.75) state.stats.gentleMoorings += 1;
  state.score += pts;
  state.events = [`Landed at ${mastById(m.targetMast).name} — +${pts}`];
  return pts;
}

export function scoreCrate(state, distFromPad) {
  const pts = Math.max(40, Math.round(520 - distFromPad * 7));
  state.score += pts;
  if (state.stats.bestDrop === null || distFromPad < state.stats.bestDrop) {
    state.stats.bestDrop = Math.round(distFromPad);
  }
  const words = distFromPad < 10 ? 'BULLSEYE — the rangers cheer'
    : distFromPad < 28 ? 'On the pad — water delivered'
    : distFromPad < 55 ? 'In the rings — close enough to haul'
    : 'Long haul over hot sand';
  state.events = [`${words} (+${pts})`];
  return pts;
}

export function finishRun(state) {
  const bonus = Math.round(state.ship.hull * 4)
    + state.ship.ballast * 60
    + Math.round(state.ship.gas * 3);
  state.score += bonus;
  state.phase = 'won';
  state.events = [`All three sorties flown. Hull, jump charge and fuel bonus +${bonus}.`];
}
