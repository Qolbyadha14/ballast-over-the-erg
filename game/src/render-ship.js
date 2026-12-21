// Drawing the wingsuit pilot: one human body stretched inside a
// huge scarlet membrane, arms swept into wings, legs fused into a
// tail fin. No engine, no rotor — the screenshot is the body
// itself, pitched by dive and flare, speed lines trailing off the
// wingtips when the dive is feeding her.

import { PALETTE, clamp } from './config.js';
import { sx, sy } from './render-world.js';

export function drawShip(ctx, state, cam) {
  const s = state.ship;
  const x = sx(cam, s.x);
  const y = sy(cam, s.alt);
  const speed = Math.hypot(s.vx, s.vy);
  // Body pitch follows the flight path: nose-down in a dive,
  // nose-up in a flare. This is the mechanic, drawn.
  const pitch = clamp(Math.atan2(-s.vy, Math.max(4, Math.abs(s.vx))), -0.55, 0.62);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s.facing, 1);
  ctx.rotate(pitch);

  // Speed lines: only when the dive is paying out
  if (speed > 13) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i += 1) {
      const ly = -52 + i * 17 + Math.sin(state.time * 13 + i * 2.1) * 3;
      const len = 46 + (speed - 13) * 9 + (i % 3) * 22;
      ctx.lineWidth = 2.4 + (i % 2);
      ctx.beginPath();
      ctx.moveTo(-118 - (i % 3) * 26, ly);
      ctx.lineTo(-118 - (i % 3) * 26 - len, ly);
      ctx.stroke();
    }
  }

  // The membrane: one swept wing from wingtip to wingtip, belly
  // sagging with lift. Scarlet top, cream underside panels.
  const sag = clamp(speed * 0.9, 6, 22);
  const wing = ctx.createLinearGradient(0, -70, 0, 60);
  wing.addColorStop(0, '#e8442e');
  wing.addColorStop(0.55, '#c22e1f');
  wing.addColorStop(1, '#8f1d14');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(96, -6);                       // right wingtip (lead hand)
  ctx.quadraticCurveTo(58, -34, 18, -30);   // leading edge to shoulder
  ctx.quadraticCurveTo(-30, -38, -88, -44); // back arm swept up-back
  ctx.quadraticCurveTo(-128, -30, -138, 6); // tail fin tip
  ctx.quadraticCurveTo(-96, 26 + sag * 0.4, -52, 30 + sag * 0.6);
  ctx.quadraticCurveTo(0, 44 + sag, 44, 30 + sag * 0.5); // belly
  ctx.quadraticCurveTo(80, 16, 96, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,10,6,0.8)';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Membrane ribs + cream panels so the wing reads as fabric
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(244,234,210,0.92)';
  ctx.beginPath();
  ctx.moveTo(-138, 6);
  ctx.quadraticCurveTo(-70, 34 + sag * 0.5, 0, 44 + sag);
  ctx.quadraticCurveTo(60, 34, 96, -6);
  ctx.quadraticCurveTo(40, 8, -20, 10);
  ctx.quadraticCurveTo(-90, 12, -138, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,10,6,0.45)';
  ctx.lineWidth = 2;
  for (let i = -5; i <= 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 17, -34);
    ctx.quadraticCurveTo(i * 21, 4, i * 24, 40 + sag);
    ctx.stroke();
  }
  ctx.fillStyle = '#17303a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEED RUN', -6, 30 + sag * 0.55);
  ctx.restore();

  // Body core inside the suit: torso, harness, chest altimeter
  ctx.fillStyle = '#17303a';
  ctx.beginPath();
  ctx.ellipse(6, -2, 52, 17, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd75e';
  ctx.fillRect(-16, -14, 7, 26);
  ctx.fillRect(22, -15, 7, 26);
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath(); ctx.arc(38, -4, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#17303a'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(38, -4);
  ctx.lineTo(38 + Math.cos(-s.alt * 0.05) * 7, -4 + Math.sin(-s.alt * 0.05) * 7);
  ctx.stroke();

  // Legs fused into the tail, boots together at the fin
  ctx.strokeStyle = '#17303a';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-40, 2);
  ctx.quadraticCurveTo(-92, -2, -126, 2);
  ctx.stroke();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.ellipse(-134, 2, 13, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Arms: lead arm reaching into the dive, back arm swept
  ctx.strokeStyle = '#a82418';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(34, -12);
  ctx.quadraticCurveTo(70, -18, 94, -8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-6, -14);
  ctx.quadraticCurveTo(-52, -30, -86, -42);
  ctx.stroke();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(97, -7, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-89, -43, 7, 0, Math.PI * 2); ctx.fill();

  // Helmet + goggles + grin, scarf streaming in the slipstream
  ctx.fillStyle = '#ffd75e';
  ctx.beginPath(); ctx.arc(66, -18, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(72, -13, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17303a';
  ctx.fillRect(70, -21, 15, 7);
  ctx.strokeStyle = '#7a3a20';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(76, -7, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = '#1fa8a0';
  ctx.lineWidth = 6;
  const wave = Math.sin(state.time * 11) * 5;
  ctx.beginPath();
  ctx.moveTo(54, -12);
  ctx.quadraticCurveTo(18, -22 + wave, -26, -14 - wave);
  ctx.stroke();

  // Seed pods slung on the belly + thermal flares on the belt
  for (let i = 0; i < s.crates; i += 1) {
    const cx2 = 18 - i * 34;
    ctx.fillStyle = '#4a7d2e';
    ctx.beginPath();
    ctx.ellipse(cx2, 34 + sag * 0.7, 13, 17, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e5219'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx2 - 8, 24 + sag * 0.7);
    ctx.quadraticCurveTo(cx2, 34 + sag * 0.7, cx2 + 8, 46 + sag * 0.7);
    ctx.stroke();
    ctx.fillStyle = '#7ee2a0';
    ctx.beginPath();
    ctx.ellipse(cx2 + 6, 20 + sag * 0.7, 7, 4, -0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < s.ballast; i += 1) {
    ctx.fillStyle = '#ff9a3d';
    ctx.fillRect(-44 + i * 13, 12, 8, 15);
    ctx.strokeStyle = '#7a3a10'; ctx.lineWidth = 1.3;
    ctx.strokeRect(-44 + i * 13, 12, 8, 15);
  }

  // Flare wash: membrane biting the air
  if (s.burnerOn) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const t = (state.time * 1.9 + i / 3) % 1;
      ctx.beginPath();
      ctx.ellipse(-10, 52 + t * 30, 52 + t * 96, 8 + t * 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,214,110,0.98)';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FLARE!', 0, -66);
  }
  if (s.ventOn) {
    ctx.fillStyle = 'rgba(255,122,89,0.98)';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DIVE!', 0, -66);
  }

  ctx.restore();
}
