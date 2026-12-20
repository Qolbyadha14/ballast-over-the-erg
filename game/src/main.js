// Rotor Over the Acacia — main loop. Fixed-step physics at 120 Hz,
// chase camera, title / moored / won / lost overlays, and the
// staged screenshot scenes the dossier is judged by.

import { VIEW, PALETTE, clamp } from './config.js';
import { createState, startMission, MISSIONS } from './missions.js';
import { stepShip, advanceAfterMooring } from './physics.js';
import { drawWorld, makeCamera } from './render-world.js';
import { drawShip } from './render-ship.js';
import { drawPanel, drawBanner } from './instruments.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

const state = createState();
startMission(state, 0);
state.phase = 'title';
state.ship.x = 880; state.ship.alt = 96; state.ship.vx = 6;
state.ship.temp = 64; state.ship.burnerOn = true;

const shotName = new URLSearchParams(location.search).get('shot');
const staged = Boolean(shotName);
if (staged) stageShot(state, shotName);

const input = makeInput(canvas);
const audio = makeAudio();
let paused = false;
let mooredTimer = 0;
let lastPhase = state.phase;
let lastCrates = 0;

function restart() {
  const hull = 100;
  state.score = state.phase === 'lost' ? state.score : 0;
  state.stats = { ballastUsed: 0, bestDrop: null, gentleMoorings: 0 };
  startMission(state, state.phase === 'lost' ? state.mission : 0);
  state.ship.hull = hull;
}

function frame(nowMs) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, frame.last ? (nowMs - frame.last) / 1000 : 0.016);
  frame.last = nowMs;

  if (!staged) {
    if (input.take('restart')) restart();
    if (input.take('pause')) paused = !paused;
    if (input.take('mute')) audio.toggleMute();
    const startPressed = input.take('start');
    if (state.phase === 'title' && (startPressed || input.poll().burner)) {
      audio.start();
      state.score = 0;
      startMission(state, 0);
    } else if ((state.phase === 'won' || state.phase === 'lost') && startPressed) {
      restart();
    }
    if (!paused && state.phase === 'flying') {
      const polled = input.poll();
      if (polled.burner || polled.thrust !== 0) audio.start();
      if (polled.dropCrate && state.ship.crates > 0) audio.crateAway();
      if (polled.dropBallast && state.ship.ballast > 0) audio.ballastAway();
      const steps = Math.max(1, Math.round(dt / (1 / 120)));
      const sub = dt / steps;
      for (let i = 0; i < steps; i += 1) {
        stepShip(state, i === 0 ? polled
          : { ...polled, dropBallast: false, dropCrate: false }, sub);
        if (state.phase !== 'flying') break;
      }
      if (state.cratesLanded > lastCrates) audio.crateAway();
      lastCrates = state.cratesLanded;
    }
    if (state.phase === 'moored') {
      mooredTimer += dt;
      if (mooredTimer > 2.8) { mooredTimer = 0; advanceAfterMooring(state); }
    }
    if (state.phase !== lastPhase) {
      if (state.phase === 'moored' || state.phase === 'won') audio.moored();
      if (state.phase === 'lost') audio.scrape();
      lastPhase = state.phase;
    }
    if (state.bannerT > 0) state.bannerT -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 1.8);
    audio.update(state);
  }

  render();
}

function render() {
  const cam = makeCamera(state);
  ctx.save();
  if (state.shake > 0) {
    const a = state.shake * 7;
    ctx.translate(Math.sin(state.time * 71) * a, Math.cos(state.time * 83) * a * 0.6);
  }
  drawWorld(ctx, state, cam);
  drawShip(ctx, state, cam);
  ctx.restore();
  drawPanel(ctx, state);
  if (state.phase !== 'title') drawBanner(ctx, state);
  if (state.phase === 'title') drawTitle(ctx);
  if (state.phase === 'moored') drawOverlay(ctx, 'LANDED',
    `${state.events[0]}  Next sortie launching…`);
  if (state.phase === 'won') drawOverlay(ctx, 'THE ACACIA IS CROSSED',
    `Final score ${state.score} · gentle landings ${state.stats.gentleMoorings}`
    + (state.stats.bestDrop !== null ? ` · best drop ${state.stats.bestDrop} m` : '')
    + ` · jump charges spent ${state.stats.ballastUsed}. ENTER to fly again.`);
  if (state.phase === 'lost') drawOverlay(ctx, 'DOWN IN THE SAVANNA',
    `${state.events[0]} Score ${state.score}.`);
  if (paused) drawOverlay(ctx, 'PAUSED', 'P to resume · M mute · R restart');
}

function drawTitle(ctx2) {
  ctx2.fillStyle = 'rgba(23,48,58,0.42)';
  ctx2.fillRect(0, 0, VIEW.w, VIEW.h - VIEW.panelH);
  ctx2.textAlign = 'center';
  ctx2.fillStyle = PALETTE.lampOn;
  ctx2.font = 'bold 74px Georgia, serif';
  ctx2.fillText('ROTOR OVER THE ACACIA', VIEW.w / 2, 128);
  ctx2.fillStyle = PALETTE.ink;
  ctx2.font = 'italic 26px Georgia, serif';
  ctx2.fillText('A gyrocopter vet run — the rotor only lifts while air moves through it', VIEW.w / 2, 170);
  ctx2.font = '21px Georgia, serif';
  const lines = [
    'W / ↑ prerotator — spin the rotor up (burns fuel)   S / ↓ flare — bleed speed, sink',
    'A / D or ← → propeller      SPACE drop a vet crate      B jump charge (stored rotor energy)',
    'Mouse hold burns; mouse position trims the prop.  P pause · M mute · R restart',
    '',
    'Mission 1: land through the Waterhole Strip gate.  Mission 2: drop 2 vet crates on the ranger pad,',
    'where the low wind blows west and the high road east.  Mission 3: outrun the dust devil wall',
    'on thin fuel and land at the Dry Pan Strip.  The gate only takes a gyro that arrives slow — but slow starves the rotor.',
  ];
  lines.forEach((line, i) => ctx2.fillText(line, VIEW.w / 2, 232 + i * 34));
  ctx2.fillStyle = PALETTE.lampOn;
  ctx2.font = 'bold 30px Georgia, serif';
  ctx2.fillText('PRESS ENTER OR CLICK TO CAST OFF', VIEW.w / 2, 530);
}

function drawOverlay(ctx2, title, body) {
  ctx2.fillStyle = 'rgba(23,48,58,0.62)';
  ctx2.fillRect(0, 0, VIEW.w, VIEW.h - VIEW.panelH);
  ctx2.textAlign = 'center';
  ctx2.fillStyle = PALETTE.lampOn;
  ctx2.font = 'bold 58px Georgia, serif';
  ctx2.fillText(title, VIEW.w / 2, 250);
  ctx2.fillStyle = PALETTE.ink;
  ctx2.font = '22px Georgia, serif';
  // Wrap by hand at ~78 chars so nothing clips the frame.
  const words = body.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 78) { lines.push(line.trim()); line = w; }
    else line += ' ' + w;
  }
  if (line.trim()) lines.push(line.trim());
  lines.forEach((l, i) => ctx2.fillText(l, VIEW.w / 2, 306 + i * 32));
}

requestAnimationFrame(frame);
