// Triplane Over the Terraces — game loop and screens.
// Chase view over flooded rice terraces: fly the ring course,
// mind fuel, crosswind and the stall, then land on the grass
// strip. 9 rings, 1 strip, 100 litres — and the last ring is
// always the one the wind is saving for you.
import { W, H, PALETTE } from './config.js';
import { MISSIONS } from './missions.js';
import { newFlight, stepFlight, nextRing } from './physics.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { makeCamera, drawSky, drawTerrain, drawRings } from './render-world.js';
import { drawTriplane } from './render-ship.js';
import { drawInstruments } from './instruments.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = makeInput(canvas);
const audio = makeAudio();

let missionIndex = 0;
let mission = MISSIONS[0];
let flight = newFlight(mission);
let screen = 'title'; // title | play | done
let paused = false;
let lastChime = '';

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  const s = shotState(shot);
  mission = s.mission;
  flight = s.flight;
  screen = s.screen;
}

function startMission(i) {
  missionIndex = i;
  mission = MISSIONS[i];
  flight = newFlight(mission);
  screen = 'play';
  paused = false;
  audio.start();
}

addEventListener('keydown', (e) => {
  if (screen === 'title' && ['Digit1', 'Digit2', 'Digit3'].includes(e.code)) {
    startMission(Number(e.code.slice(-1)) - 1);
  } else if (screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
    startMission(0);
  } else if (e.code === 'KeyP' && screen === 'play') {
    paused = !paused;
  } else if (e.code === 'KeyM') {
    audio.toggleMute();
  } else if (e.code === 'KeyR' && screen !== 'title') {
    startMission(missionIndex);
  } else if (e.code === 'Enter' && screen === 'done' && flight.state === 'landed' && missionIndex < 2) {
    startMission(missionIndex + 1);
  } else if (e.code === 'Escape') {
    screen = 'title';
  }
});
canvas.addEventListener('mousedown', () => {
  audio.start();
  if (screen === 'title') startMission(0);
});

function drawTitle() {
  drawSky(ctx, flight);
  const cam = makeCamera(flight);
  drawTerrain(ctx, flight, cam);
  drawRings(ctx, flight, cam, nextRing(flight));
  drawTriplane(ctx, flight);
  ctx.fillStyle = 'rgba(18,28,38,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('DAWN PATROL OVER THE FLOODED TERRACES', W / 2, 118);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '900 84px Georgia, serif';
  ctx.fillText('TRIPLANE', W / 2, 205);
  ctx.font = '900 54px Georgia, serif';
  ctx.fillText('OVER THE TERRACES', W / 2, 268);
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('9 rings · 1 grass strip · 100 litres — land it or walk home', W / 2, 318);
  MISSIONS.forEach((m, i) => {
    const y = 372 + i * 74;
    ctx.fillStyle = 'rgba(20,30,40,0.82)';
    ctx.beginPath(); ctx.roundRect(W / 2 - 360, y - 34, 720, 62, 14); ctx.fill();
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff8e7';
    ctx.font = '800 25px system-ui, sans-serif';
    ctx.fillText(`${i + 1} — ${m.name}`, W / 2, y);
    ctx.font = '500 18px system-ui, sans-serif';
    ctx.fillStyle = '#cfe3f2';
    ctx.fillText(m.brief, W / 2, y + 24);
  });
  ctx.fillStyle = '#fff8e7';
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillText('Press 1–3 or click to fly · A/D bank · W/S pitch · Shift/Ctrl throttle · mouse steers held', W / 2, 632);
  ctx.font = '500 18px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3f2';
  ctx.fillText('Stall below 68 km/h. Crosswind drifts you off the rings. The strip only forgives a gentle, aligned arrival.', W / 2, 664);
}

function drawDone() {
  ctx.fillStyle = 'rgba(18,28,38,0.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  const won = flight.state === 'landed';
  ctx.fillStyle = won ? '#39d98a' : '#ff5d3a';
  ctx.font = '900 72px Georgia, serif';
  ctx.fillText(won ? 'DOWN IN ONE PIECE' : 'THE TERRACES WIN', W / 2, 240);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillText(flight.message, W / 2, 300);
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`SCORE ${flight.score}`, W / 2, 372);
  ctx.font = '600 23px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3f2';
  ctx.fillText(`Rings ${flight.ringsHit}/${flight.rings.length} · fuel left ${Math.round(flight.fuel)} L · time ${flight.t.toFixed(0)} s`, W / 2, 420);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText(won && missionIndex < 2 ? 'Enter — next sortie · R — fly it again · Esc — menu' : 'R — fly it again · Esc — menu', W / 2, 492);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (screen === 'play' && !paused && !shot) {
    // Fixed-substep physics: stable at any refresh rate.
    let remaining = dt;
    const controls = input.read();
    while (remaining > 0) {
      const h = Math.min(1 / 120, remaining);
      stepFlight(flight, mission, controls, h);
      remaining -= h;
    }
    audio.engine(flight.throttle, flight.speed);
    if (flight.message && flight.message !== lastChime) {
      lastChime = flight.message;
      if (flight.message.includes('RING') || flight.message.includes('CENTRE')) audio.chime(920);
      if (flight.state === 'landed') audio.chime(660, 0.4);
      if (flight.state === 'crashed') audio.chime(160, 0.5);
    }
    if (flight.state !== 'flying') screen = 'done';
  }
  if (screen === 'title') {
    drawTitle();
  } else {
    drawSky(ctx, flight);
    const cam = makeCamera(flight);
    drawTerrain(ctx, flight, cam);
    drawRings(ctx, flight, cam, nextRing(flight));
    drawTriplane(ctx, flight);
    drawInstruments(ctx, flight, mission);
    if (paused) {
      ctx.fillStyle = 'rgba(18,28,38,0.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff8e7';
      ctx.font = '900 64px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', W / 2, H / 2);
    }
    if (screen === 'done') drawDone();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
