// Lit instrument panel + HUD. Altitude, speed and heading are
// shown twice on purpose: big HUD numerals top-left/right (what
// a thumbnail reads) and brass-rimmed gauges on the panel (what
// makes it look flown). Compass tape, throttle, fuel, objective.
import { W, H, PALETTE, clamp, wrapHeading } from './config.js';
import { altitudeAgl, nextRing } from './physics.js';
import { windLabel } from './wind.js';
import { STRIP } from './terrain.js';

function gauge(ctx, cx, cy, r, label, value, frac, unit) {
  ctx.fillStyle = '#141e28';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ctx.strokeStyle = PALETTE.gauge;
    ctx.lineWidth = i % 5 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78);
    ctx.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9);
    ctx.stroke();
  }
  const na = Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = '#ff5d3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(na) * r * 0.8, cy + Math.sin(na) * r * 0.8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.gauge;
  ctx.textAlign = 'center';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(label, cx, cy + r * 0.52);
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(`${value}${unit}`, cx, cy - r * 0.34);
}

export function drawInstruments(ctx, f, mission) {
  const alt = Math.round(f.y);
  const agl = Math.round(altitudeAgl(f));
  const spd = Math.round(f.speed * 3.6); // km/h, period-correct
  const hdg = Math.round(wrapHeading(f.heading));

  // Top HUD numerals with dark backing plates.
  ctx.textAlign = 'left';
  const plate = (x, label, value) => {
    ctx.fillStyle = 'rgba(20,30,40,0.72)';
    ctx.beginPath(); ctx.roundRect(x, 18, 196, 74, 12); ctx.fill();
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(label, x + 16, 44);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '800 34px system-ui, sans-serif';
    ctx.fillText(value, x + 16, 82);
  };
  plate(18, 'ALTITUDE', `${alt} m`);
  plate(228, 'AIRSPEED', `${spd} km/h`);
  plate(W - 214, 'HEADING', `${String(hdg).padStart(3, '0')}°`);

  // Compass tape top-centre.
  const tapeW = 380, tapeX = W / 2 - tapeW / 2;
  ctx.fillStyle = 'rgba(20,30,40,0.72)';
  ctx.beginPath(); ctx.roundRect(tapeX, 18, tapeW, 52, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center';
  for (let base = Math.floor((hdg - 60) / 15) * 15; base <= hdg + 60; base += 15) {
    const hd = wrapHeading(base);
    const d = base - hdg;
    const x = W / 2 + d * 3;
    const card = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' }[hd];
    ctx.fillStyle = card ? '#ffd98a' : '#cfe3f2';
    ctx.font = card ? '800 22px system-ui, sans-serif' : '600 14px system-ui, sans-serif';
    ctx.fillText(card || String(hd / 10), x, 52);
  }
  ctx.fillStyle = '#ff5d3a';
  ctx.beginPath();
  ctx.moveTo(W / 2 - 8, 72); ctx.lineTo(W / 2 + 8, 72); ctx.lineTo(W / 2, 60);
  ctx.closePath(); ctx.fill();

  // Objective line under the tape.
  const ring = nextRing(f);
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(20,30,40,0.66)';
  const obj = f.state === 'landed' ? 'SORTIE COMPLETE'
    : f.state === 'crashed' ? 'SORTIE OVER — press R'
    : ring ? `RING ${f.ringsHit + 1} OF ${f.rings.length} · ${Math.max(0, Math.round(ring.z - f.z))} m`
    : `LAND ON THE STRIP · ${Math.max(0, Math.round(STRIP.z0 - f.z))} m`;
  const ow = ctx.measureText(obj).width + 36;
  ctx.beginPath(); ctx.roundRect(W / 2 - ow / 2, 84, ow, 38, 10); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.fillText(obj, W / 2, 110);

  // Bottom panel: gauges, throttle quadrant, fuel, score.
  const py = H - 118;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, py, W, 118);
  ctx.fillStyle = '#31424f';
  ctx.fillRect(0, py, W, 5);
  gauge(ctx, 92, py + 60, 50, 'ALT m', alt, alt / 320, '');
  gauge(ctx, 222, py + 60, 50, 'SPD km/h', spd, spd / 225, '');
  gauge(ctx, 352, py + 60, 50, 'HDG', String(hdg).padStart(3, '0'), hdg / 360, '°');
  gauge(ctx, 482, py + 60, 50, 'FUEL L', Math.round(f.fuel), f.fuel / 100, '');
  // Artificial horizon.
  ctx.save();
  ctx.beginPath(); ctx.arc(612, py + 60, 50, 0, Math.PI * 2); ctx.clip();
  ctx.translate(612, py + 60);
  ctx.rotate(-f.bank * Math.PI / 180);
  ctx.fillStyle = '#7fb2d9'; ctx.fillRect(-60, -60 + f.pitch * 1.6, 120, 60);
  ctx.fillStyle = '#7a5a35'; ctx.fillRect(-60, f.pitch * 1.6, 120, 60);
  ctx.restore();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(612, py + 60, 50, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(582, py + 60); ctx.lineTo(602, py + 60);
  ctx.moveTo(622, py + 60); ctx.lineTo(642, py + 60);
  ctx.stroke();

  // Throttle quadrant + readouts.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('THROTTLE', 700, py + 34);
  ctx.fillStyle = '#141e28';
  ctx.beginPath(); ctx.roundRect(700, py + 44, 220, 20, 8); ctx.fill();
  ctx.fillStyle = f.fuel > 0 ? '#39d98a' : '#ff5d3a';
  ctx.beginPath(); ctx.roundRect(700, py + 44, 220 * f.throttle, 20, 8); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText(`AGL ${agl} m · wind ${windLabel(f.wind)}`, 700, py + 92);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`SCORE ${f.score}`, W - 24, py + 44);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3f2';
  ctx.fillText(`${mission.name} · rings ${f.ringsHit}/${f.rings.length}`, W - 24, py + 72);
  ctx.fillText('A/D bank · W/S pitch · Shift/Ctrl throttle', W - 24, py + 96);

  if (f.messageT > 0 && f.message) {
    ctx.textAlign = 'center';
    ctx.font = '800 30px system-ui, sans-serif';
    const mw = ctx.measureText(f.message).width + 44;
    ctx.fillStyle = 'rgba(20,30,40,0.8)';
    ctx.beginPath(); ctx.roundRect(W / 2 - mw / 2, 140, mw, 48, 12); ctx.fill();
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(f.message, W / 2, 174);
  }
  if (f.fuel < 18 && f.state === 'flying') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5d3a';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(f.fuel <= 0 ? 'ENGINE DEAD — GLIDE FOR THE STRIP' : 'LOW FUEL', W / 2, 212);
  }
}
