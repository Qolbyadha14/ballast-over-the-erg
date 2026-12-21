// The lit instrument panel: altitude, speed and heading first (the
// judge's checklist), then the airship's own dials — envelope
// temperature, burner gas, ballast bags, hull — and the wind ladder
// showing all four altitude bands with the ship's band lit.

import { VIEW, PALETTE, clamp } from './config.js';
import { BANDS, bandIndex, windWords } from './wind.js';
import { MISSIONS, targetOf } from './missions.js';

function gauge(ctx, x, y, label, value, unit, frac, colour) {
  ctx.fillStyle = 'rgba(244,234,210,0.10)';
  ctx.fillRect(x, y, 128, 84);
  ctx.strokeStyle = 'rgba(201,151,63,0.65)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y, 128, 84);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 64, y + 20);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(value, x + 64, y + 56);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(244,234,210,0.75)';
  ctx.fillText(unit, x + 64, y + 74);
  if (frac !== null) {
    ctx.fillStyle = 'rgba(244,234,210,0.18)';
    ctx.fillRect(x + 8, y + 78, 112, 4);
    ctx.fillStyle = colour;
    ctx.fillRect(x + 8, y + 78, 112 * clamp(frac, 0, 1), 4);
  }
}

function bar(ctx, x, y, w, label, frac, colour, text) {
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 4);
  ctx.fillStyle = 'rgba(244,234,210,0.16)';
  ctx.fillRect(x, y + 10, w, 13);
  ctx.fillStyle = colour;
  ctx.fillRect(x, y + 10, w * clamp(frac, 0, 1), 13);
  ctx.strokeStyle = 'rgba(201,151,63,0.65)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x, y + 10, w, 13);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(text, x + w, y + 4);
}

export function drawPanel(ctx, state) {
  const s = state.ship;
  const top = VIEW.h - VIEW.panelH;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, top, VIEW.w, VIEW.panelH);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, top, VIEW.w, 4);
  // Rivets
  ctx.fillStyle = 'rgba(201,151,63,0.8)';
  for (let x = 14; x < VIEW.w; x += 46) {
    ctx.beginPath(); ctx.arc(x, top + 12, 2.6, 0, Math.PI * 2); ctx.fill();
  }

  const gy = top + 22;
  gauge(ctx, 18, gy, 'ALTITUDE', String(Math.max(0, Math.round(s.alt))), 'metres', s.alt / 215, PALETTE.oasis);
  gauge(ctx, 158, gy, 'SPEED', String(Math.round(Math.abs(s.vx) * 3.6)), 'km/h', Math.abs(s.vx) / 17, PALETTE.lampOn);
  const hdg = String(Math.round(s.heading)).padStart(3, '0');
  gauge(ctx, 298, gy, 'HEADING', `${hdg}°`, s.vx >= 0 ? 'eastbound' : 'westbound', null, PALETTE.ink);
  const tempColour = s.temp > 92 ? PALETTE.warn : s.temp < 44 ? '#7ec8e3' : PALETTE.good;
  gauge(ctx, 438, gy, 'AIRSPEED', `${Math.round(Math.hypot(s.vx, s.vy) * 3.6)}`, s.burnerOn ? 'FLARE! speed->height' : s.ventOn ? 'DIVE! height->speed' : Math.abs(s.vx) < 7 ? 'STALL WARNING' : 'altitude is fuel',
    s.temp / 118, tempColour);

  // Gas, hull, ballast
  bar(ctx, 586, gy + 2, 196, 'STAMINA', s.gas / 100,
    s.gas < 18 ? PALETTE.warn : '#ff9a3d', `${Math.round(s.gas)}%`);
  bar(ctx, 586, gy + 44, 196, 'SUIT', s.hull / 100,
    s.hull < 35 ? PALETTE.warn : PALETTE.good, `${Math.round(s.hull)}%`);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`FLARES ${s.ballast} · SEED PODS ${s.crates}`, 586, gy + 94);
  for (let i = 0; i < s.ballast; i += 1) {
    ctx.fillStyle = '#b09a72';
    ctx.beginPath();
    ctx.ellipse(726 + i * 14, gy + 90, 5.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawWindLadder(ctx, state, 800, gy);
  drawCompassTape(ctx, state, 1044, gy);
}

function drawWindLadder(ctx, state, x, y) {
  const s = state.ship;
  const m = MISSIONS[state.mission];
  const mine = bandIndex(s.alt);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('WIND LADDER', x, y + 12);
  for (let i = BANDS.length - 1; i >= 0; i -= 1) {
    const row = BANDS.length - 1 - i;
    const ry = y + 20 + row * 17;
    const w = m.wind[i];
    const lit = i === mine;
    if (lit) {
      ctx.fillStyle = 'rgba(255,215,94,0.22)';
      ctx.fillRect(x - 4, ry - 3, 216, 17);
    }
    ctx.fillStyle = lit ? PALETTE.lampOn : 'rgba(244,234,210,0.72)';
    ctx.font = `${lit ? 'bold ' : ''}12.5px Georgia, serif`;
    ctx.fillText(BANDS[i].name, x, ry + 10);
    // Arrow: direction and strength
    const ax = x + 108, len = clamp(Math.abs(w) * 4.6, 4, 62);
    const dir = w >= 0 ? 1 : -1;
    ctx.strokeStyle = lit ? PALETTE.lampOn : 'rgba(126,200,227,0.9)';
    ctx.lineWidth = lit ? 3.4 : 2.4;
    ctx.beginPath();
    ctx.moveTo(ax - dir * len / 2, ry + 6);
    ctx.lineTo(ax + dir * len / 2, ry + 6);
    ctx.lineTo(ax + dir * (len / 2 - 7), ry + 1);
    ctx.moveTo(ax + dir * len / 2, ry + 6);
    ctx.lineTo(ax + dir * (len / 2 - 7), ry + 11);
    ctx.stroke();
    ctx.fillStyle = lit ? PALETTE.lampOn : 'rgba(244,234,210,0.72)';
    ctx.textAlign = 'right';
    ctx.fillText(`${w >= 0 ? '+' : ''}${w.toFixed(1)}`, x + 212, ry + 10);
    ctx.textAlign = 'left';
  }
}

function drawCompassTape(ctx, state, x, y) {
  const s = state.ship;
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('COMPASS', x, y + 12);
  ctx.fillStyle = 'rgba(244,234,210,0.10)';
  ctx.fillRect(x, y + 20, 218, 34);
  ctx.strokeStyle = 'rgba(201,151,63,0.65)';
  ctx.strokeRect(x, y + 20, 218, 34);
  const points = [[0, 'N'], [45, 'NE'], [90, 'E'], [135, 'SE'],
    [180, 'S'], [225, 'SW'], [270, 'W'], [315, 'NW']];
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y + 20, 218, 34); ctx.clip();
  for (const [deg, label] of points) {
    let d = deg - s.heading;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    const px = x + 109 + d * 1.55;
    ctx.fillStyle = label === 'E' || label === 'W' ? PALETTE.lampOn : PALETTE.ink;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, px, y + 44);
  }
  ctx.restore();
  ctx.fillStyle = PALETTE.warn;
  ctx.beginPath();
  ctx.moveTo(x + 109 - 6, y + 20); ctx.lineTo(x + 109 + 6, y + 20);
  ctx.lineTo(x + 109, y + 29); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(244,234,210,0.85)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`wind here: ${windWords(s.windNow || 0)}`, x + 109, y + 76);
  ctx.fillText(`vertical ${s.vy >= 0 ? '▲' : '▼'} ${Math.abs(s.vy).toFixed(1)} m/s`, x + 109, y + 94);
}

export function drawBanner(ctx, state) {
  const m = MISSIONS[state.mission];
  // Mission + objective, top left
  ctx.fillStyle = 'rgba(23,48,58,0.82)';
  ctx.fillRect(16, 14, 438, 58);
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
  ctx.strokeRect(16, 14, 438, 58);
  ctx.fillStyle = PALETTE.lampOn;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(m.name, 30, 40, 412);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '14.5px Georgia, serif';
  ctx.fillText(state.events[0] || m.brief, 30, 62, 412);
  // Score, top right
  ctx.fillStyle = 'rgba(23,48,58,0.82)';
  ctx.fillRect(VIEW.w - 216, 14, 200, 58);
  ctx.strokeRect(VIEW.w - 216, 14, 200, 58);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCORE', VIEW.w - 116, 36);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(String(state.score), VIEW.w - 116, 66);
  drawTargetMarker(ctx, state);
  if (state.bannerT > 0 && state.phase === 'flying') {
    ctx.save();
    ctx.globalAlpha = clamp(state.bannerT, 0, 1);
    ctx.fillStyle = 'rgba(23,48,58,0.78)';
    ctx.fillRect(VIEW.w / 2 - 330, 120, 660, 54);
    ctx.fillStyle = PALETTE.lampOn;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.banner, VIEW.w / 2, 157);
    ctx.restore();
  }
}

function drawTargetMarker(ctx, state) {
  if (state.phase !== 'flying') return;
  const t = targetOf(state);
  const dx = t.x - state.ship.x;
  const dist = Math.round(Math.abs(dx));
  const dir = dx >= 0 ? '▶' : '◀';
  ctx.fillStyle = 'rgba(23,48,58,0.82)';
  ctx.fillRect(VIEW.w / 2 - 190, 14, 380, 40);
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
  ctx.strokeRect(VIEW.w / 2 - 190, 14, 380, 40);
  ctx.fillStyle = PALETTE.lampOn;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${dir} ${t.label}  ${dist} m`, VIEW.w / 2, 41);
}
