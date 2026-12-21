// Drawing the erg: midday sky, three dune seas in parallax, oasis
// pools with palms, rock mesas, tents, the caravan pad rings and
// the mooring masts with their capture rings. Camera is a chase
// view locked to the ship; world metres map through VIEW scales.

import { VIEW, PALETTE, hash01 } from './config.js';
import { groundHeight, MASTS, OASES, MESAS, CARAVAN_PAD } from './terrain.js';
import { MISSIONS } from './missions.js';

export function makeCamera(state) {
  const s = state.ship;
  return {
    x: s.x - 118,                       // ship sits left of centre
    alt: Math.max(38, Math.min(150, s.alt - 12)),
  };
}
export const sx = (cam, x) => (x - cam.x) * VIEW.sx;
export const sy = (cam, alt) => (VIEW.h - VIEW.panelH)
  - (alt - (cam.alt - 88)) * VIEW.sy;

function duneLayer(ctx, cam, baseAlt, amp, freq, phase, colour, parallax) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h - VIEW.panelH);
  for (let px = 0; px <= VIEW.w; px += 16) {
    const wx = cam.x * parallax + px / VIEW.sx;
    const h = baseAlt + amp * Math.sin(wx * freq + phase)
      + amp * 0.45 * Math.sin(wx * freq * 2.7 + phase * 2);
    ctx.lineTo(px, sy(cam, h + (cam.alt - 88) * (1 - parallax) * 0.35));
  }
  ctx.lineTo(VIEW.w, VIEW.h - VIEW.panelH);
  ctx.closePath();
  ctx.fill();
}

function palm(ctx, x, y, scale, lean) {
  // Flat-top acacia: forked trunk, wide umbrella canopy.
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 4.4 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 6 * scale, y - 24 * scale, x + lean * 10 * scale, y - 40 * scale);
  ctx.stroke();
  ctx.lineWidth = 2.8 * scale;
  for (const dx of [-26, -8, 14, 30]) {
    ctx.beginPath();
    ctx.moveTo(x + lean * 10 * scale, y - 40 * scale);
    ctx.lineTo(x + (lean * 10 + dx) * scale, y - 54 * scale);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.palm;
  ctx.beginPath();
  ctx.ellipse(x + lean * 10 * scale, y - 58 * scale, 46 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.palmDark;
  ctx.beginPath();
  ctx.ellipse(x + lean * 10 * scale, y - 52 * scale, 38 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function tent(ctx, x, y, scale, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - 26 * scale, y);
  ctx.lineTo(x, y - 22 * scale);
  ctx.lineTo(x + 26 * scale, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.moveTo(x - 6 * scale, y);
  ctx.lineTo(x, y - 13 * scale);
  ctx.lineTo(x + 6 * scale, y);
  ctx.closePath(); ctx.fill();
}

function camel(ctx, x, y, scale, flip) {
  // Giraffe waiting by the ranger pad.
  ctx.save();
  ctx.translate(x, y); ctx.scale(flip * scale, scale);
  ctx.fillStyle = '#d9a84e';
  ctx.beginPath(); ctx.ellipse(0, -26, 19, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d9a84e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -30); ctx.lineTo(28, -62); ctx.stroke(); // long neck
  ctx.fillStyle = '#d9a84e';
  ctx.beginPath(); ctx.ellipse(32, -64, 8, 5, 0.4, 0, Math.PI * 2); ctx.fill(); // head
  ctx.strokeStyle = '#8a5a20'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(28, -68); ctx.lineTo(26, -76); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(33, -68); ctx.lineTo(33, -76); ctx.stroke();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3.4;
  for (const lx of [-13, -7, 9, 15]) {
    ctx.beginPath(); ctx.moveTo(lx, -18); ctx.lineTo(lx, 0); ctx.stroke();
  }
  ctx.fillStyle = '#a86f2a';
  for (const [sx2, sy2] of [[-8,-30],[2,-24],[10,-32],[20,-44],[24,-54]]) {
    ctx.beginPath(); ctx.ellipse(sx2, sy2, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#8a5a20'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-18, -30); ctx.lineTo(-23, -12); ctx.stroke(); // tail
  ctx.restore();
}

export function drawWorld(ctx, state, cam) {
  const horizon = VIEW.h - VIEW.panelH;
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, horizon);
  // Sun with halo, high midday
  const sunX = 950 - (cam.x % 900) * 0.04, sunY = 92;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
  halo.addColorStop(0, 'rgba(255,243,196,0.95)');
  halo.addColorStop(1, 'rgba(255,243,196,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  // Heat shimmer bands / high wisps
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 6; i += 1) {
    const cx = ((i * 317 - cam.x * 1.4) % 1500 + 1500) % 1500 - 110;
    const cy = 60 + hash01(i * 7) * 130;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 90 + hash01(i) * 70, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Haboob dust wall on mission 3, rolling in from the west
  if (state.mission === 2 && state.phase !== 'title') {
    // Dust wall astern: a brown murk eating the western sky, with
    // wind streaks racing past the envelope.
    const dust = ctx.createLinearGradient(0, 0, 470, 0);
    dust.addColorStop(0, 'rgba(178,108,52,0.72)');
    dust.addColorStop(0.7, 'rgba(190,120,60,0.34)');
    dust.addColorStop(1, 'rgba(190,120,60,0)');
    ctx.fillStyle = dust;
    ctx.fillRect(0, 30, 470, horizon - 30);
    ctx.strokeStyle = 'rgba(255,230,190,0.55)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 16; i += 1) {
      const yy = 70 + hash01(i * 19) * (horizon - 170);
      const xx = ((hash01(i * 7) * 1400 + state.time * 260) % 1400) - 60;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx + 46 + hash01(i) * 60, yy);
      ctx.stroke();
    }
  }

  duneLayer(ctx, cam, 44, 20, 0.004, 2.0, PALETTE.duneFar, 0.35);
  duneLayer(ctx, cam, 26, 15, 0.006, 5.1, PALETTE.duneMid, 0.6);

  // Near ground: the true collision surface
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (let px = 0; px <= VIEW.w; px += 8) {
    const wx = cam.x + px / VIEW.sx;
    ctx.lineTo(px, sy(cam, groundHeight(wx)));
  }
  ctx.lineTo(VIEW.w, horizon);
  ctx.closePath();
  const sand = ctx.createLinearGradient(0, horizon - 260, 0, horizon);
  sand.addColorStop(0, PALETTE.duneNear);
  sand.addColorStop(1, PALETTE.duneShade);
  ctx.fillStyle = sand;
  ctx.fill();
  // Crest highlight along the true surface
  ctx.strokeStyle = 'rgba(255,220,160,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let px = 0; px <= VIEW.w; px += 8) {
    const wx = cam.x + px / VIEW.sx;
    const y = sy(cam, groundHeight(wx));
    if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
  }
  ctx.stroke();

  drawSaltPan(ctx, cam);
  drawMesas(ctx, cam);
  for (const o of OASES) drawOasis(ctx, cam, o);
  drawCaravan(ctx, cam, state);
  for (const mast of MASTS) drawMast(ctx, cam, mast, state);
  drawCrates(ctx, cam, state);
}

function drawSaltPan(ctx, cam) {
  const x0 = sx(cam, 3220), x1 = sx(cam, 3600);
  if (x1 < 0 || x0 > VIEW.w) return;
  const y = sy(cam, 4.6);
  ctx.fillStyle = PALETTE.saltPan;
  ctx.fillRect(Math.max(0, x0), y, Math.min(VIEW.w, x1) - Math.max(0, x0), VIEW.h - VIEW.panelH - y);
  ctx.strokeStyle = 'rgba(160,140,110,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i += 1) {
    const px = x0 + hash01(i * 13) * (x1 - x0);
    ctx.beginPath();
    ctx.moveTo(px, y + 8 + hash01(i) * 40);
    ctx.lineTo(px + 40 + hash01(i * 3) * 70, y + 10 + hash01(i * 5) * 44);
    ctx.stroke();
  }
}

function drawMesas(ctx, cam) {
  for (const m of MESAS) {
    const cx = sx(cam, m.x);
    if (cx < -320 || cx > VIEW.w + 320) continue;
    const topY = sy(cam, m.top), baseY = sy(cam, 2);
    const half = m.halfWidth * VIEW.sx;
    ctx.fillStyle = PALETTE.rock;
    ctx.beginPath();
    ctx.moveTo(cx - half, baseY);
    ctx.lineTo(cx - half * 0.72, topY);
    ctx.lineTo(cx + half * 0.72, topY);
    ctx.lineTo(cx + half, baseY);
    ctx.closePath(); ctx.fill();
    // Strata bands
    ctx.save(); ctx.clip();
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.14)' : 'rgba(255,220,180,0.16)';
      const yy = topY + (baseY - topY) * (i / 6);
      ctx.fillRect(cx - half, yy, half * 2, (baseY - topY) / 12);
    }
    ctx.restore();
    ctx.fillStyle = '#b06a42';
    ctx.fillRect(cx - half * 0.72, topY - 5, half * 1.44, 6);
  }
}

function drawOasis(ctx, cam, o) {
  const cx = sx(cam, o.x);
  if (cx < -700 || cx > VIEW.w + 700) return;
  const gy = sy(cam, 5);
  // Pool
  const poolW = o.halfWidth * VIEW.sx * 0.92;
  const water = ctx.createLinearGradient(0, gy - 6, 0, gy + 26);
  water.addColorStop(0, PALETTE.oasis);
  water.addColorStop(1, PALETTE.oasisDeep);
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(cx, gy + 8, poolW, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(cx - poolW * 0.3, gy + 3, poolW * 0.42, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Palms around the shore
  for (let i = 0; i < 11; i += 1) {
    const px = cx + (hash01(o.x + i * 31) - 0.5) * poolW * 2.25;
    const sc = 0.8 + hash01(i * 17 + o.x) * 0.55;
    palm(ctx, px, gy + 4 + hash01(i * 7) * 10, sc, hash01(i * 3) > 0.5 ? 1 : -1);
  }
  tent(ctx, cx - poolW * 0.95, gy + 12, 1.15, PALETTE.tent);
  tent(ctx, cx + poolW * 1.02, gy + 14, 0.95, '#a05a34');
}

function drawCaravan(ctx, cam, state) {
  const cx = sx(cam, CARAVAN_PAD.x);
  if (cx < -500 || cx > VIEW.w + 500) return;
  const gy = sy(cam, groundHeight(CARAVAN_PAD.x));
  // Drop-pad rings, bullseye readable from the air
  const rings = [[55, '#c8402e'], [38, '#f4ead2'], [22, '#c8402e'], [9, '#ffd75e']];
  for (const [r, colour] of rings) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(cx, gy + 6, r * VIEW.sx * 0.8, r * 0.26 * VIEW.sy + 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(23,48,58,0.85)';
  ctx.fillRect(cx - 168, gy - 92, 336, 26);
  ctx.fillStyle = PALETTE.lampOn;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLANTING PAD — DROP SEED PODS HERE', cx, gy - 74);
  // Camels and tents waiting for the water
  camel(ctx, cx - 300, gy + 16, 1.25, 1);
  camel(ctx, cx - 248, gy + 22, 1.05, 1);
  camel(ctx, cx + 285, gy + 18, 1.2, -1);
  tent(ctx, cx + 350, gy + 20, 1.3, PALETTE.tent);
  tent(ctx, cx - 370, gy + 22, 1.05, '#a05a34');
  if (state.mission === 1) {
    ctx.fillStyle = 'rgba(23,48,58,0.75)';
    ctx.fillRect(cx - 108, gy - 62, 216, 24);
    ctx.fillStyle = PALETTE.lampOn;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`SEED PODS LANDED ${state.cratesLanded} / 2`, cx, gy - 45);
  }
}

function drawMast(ctx, cam, mast, state) {
  const cx = sx(cam, mast.x);
  if (cx < -260 || cx > VIEW.w + 260) return;
  const groundY = sy(cam, groundHeight(mast.x));
  const headY = sy(cam, mast.headAlt);
  const isTarget = MISSIONS[state.mission].targetMast === mast.id
    && state.phase !== 'title';
  // Lattice tower
  ctx.strokeStyle = PALETTE.mast;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 26, groundY); ctx.lineTo(cx - 6, headY);
  ctx.moveTo(cx + 26, groundY); ctx.lineTo(cx + 6, headY);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  const rungs = 7;
  for (let i = 1; i < rungs; i += 1) {
    const t = i / rungs;
    const y = groundY + (headY - groundY) * t;
    const half = 26 - 20 * t;
    ctx.beginPath();
    ctx.moveTo(cx - half, y); ctx.lineTo(cx + half, y - 14);
    ctx.moveTo(cx + half, y); ctx.lineTo(cx - half, y - 14);
    ctx.stroke();
  }
  // Mast house + windsock
  ctx.fillStyle = '#7a4a28';
  ctx.fillRect(cx - 34, groundY - 26, 68, 26);
  ctx.fillStyle = '#5d3820';
  ctx.beginPath();
  ctx.moveTo(cx - 40, groundY - 26); ctx.lineTo(cx, groundY - 44);
  ctx.lineTo(cx + 40, groundY - 26); ctx.closePath(); ctx.fill();
  const wind = state.ship ? state.ship.windNow || 0 : 0;
  const sockDir = wind >= 0 ? 1 : -1;
  const sockLen = 16 + Math.min(30, Math.abs(wind) * 3);
  ctx.fillStyle = PALETTE.envelopeStripe;
  ctx.beginPath();
  ctx.moveTo(cx, headY - 16);
  ctx.lineTo(cx + sockDir * sockLen, headY - 12 + Math.sin(state.time * 6) * 2);
  ctx.lineTo(cx, headY - 6);
  ctx.closePath(); ctx.fill();
  // Capture ring: the target, dashed and pulsing on the live mast
  const ringR = 17 * VIEW.sx * 0.62;
  ctx.save();
  ctx.strokeStyle = isTarget ? PALETTE.lampOn : 'rgba(244,234,210,0.55)';
  ctx.lineWidth = isTarget ? 5 : 3;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -state.time * 26;
  ctx.beginPath();
  ctx.arc(cx, headY, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx, headY, 7, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(23,48,58,0.8)';
  const label = mast.name.toUpperCase() + (isTarget ? ' — LAND HERE' : '');
  const w = ctx.measureText(label).width + 18;
  ctx.fillRect(cx - w / 2, headY - ringR - 34, w, 24);
  ctx.fillStyle = isTarget ? PALETTE.lampOn : PALETTE.ink;
  ctx.fillText(label, cx, headY - ringR - 17);
}

function drawCrates(ctx, cam, state) {
  for (const c of state.crates) {
    const x = sx(cam, c.x), y = sy(cam, c.alt);
    if (!c.landed) {
      // Parachute canopy + lines
      ctx.fillStyle = PALETTE.envelopeStripe;
      ctx.beginPath();
      ctx.arc(x, y - 30, 24, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = PALETTE.envelope;
      ctx.beginPath();
      ctx.arc(x, y - 30, 24, Math.PI * 1.18, Math.PI * 1.42);
      ctx.lineTo(x, y - 30); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,20,0.8)';
      ctx.lineWidth = 1.6;
      for (const dx of [-22, -8, 8, 22]) {
        ctx.beginPath(); ctx.moveTo(x + dx, y - 30); ctx.lineTo(x, y - 8); ctx.stroke();
      }
    }
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(x - 11, y - 9, 22, 18);
    ctx.strokeStyle = '#5d3820'; ctx.lineWidth = 2;
    ctx.strokeRect(x - 11, y - 9, 22, 18);
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 9); ctx.lineTo(x + 11, y + 9);
    ctx.moveTo(x + 11, y - 9); ctx.lineTo(x - 11, y + 9);
    ctx.stroke();
    ctx.fillStyle = PALETTE.oasis;
    ctx.fillRect(x - 4, y - 5, 8, 10); // water mark
  }
  for (const d of state.dropped) {
    const x = sx(cam, d.x), y = sy(cam, d.alt);
    ctx.fillStyle = '#b09a72';
    ctx.beginPath(); ctx.ellipse(x, y, 8, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a6547'; ctx.lineWidth = 2; ctx.stroke();
  }
}
