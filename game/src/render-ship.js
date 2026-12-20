// Drawing the gyrocopter herself: a huge unpowered rotor disc
// over an open tandem cockpit, pusher propeller astern, tail
// feathers, skids, vet crates slung below. The rotor is the
// screenshot — its blur disc tilts with lift and its blade tips
// carry red stripes so the spin reads at contact-sheet size.

import { PALETTE, clamp } from './config.js';
import { sx, sy } from './render-world.js';

export function drawShip(ctx, state, cam) {
  const s = state.ship;
  const x = sx(cam, s.x);
  const y = sy(cam, s.alt);
  const tilt = clamp(s.vy * 0.02 + (s.temp - 52) * 0.0016, -0.18, 0.18) * s.facing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s.facing, 1);
  ctx.rotate(-tilt);

  const bodyY = 34;
  const hubY = -46;
  const discR = 172;

  // Rotor disc: translucent blur ellipse tilted by lift
  const discTilt = clamp((s.temp - 52) * 0.0022, -0.07, 0.09);
  ctx.save();
  ctx.translate(0, hubY);
  ctx.rotate(-discTilt);
  const blur = ctx.createLinearGradient(-discR, 0, discR, 0);
  blur.addColorStop(0, 'rgba(40,40,40,0.05)');
  blur.addColorStop(0.5, 'rgba(40,40,40,0.30)');
  blur.addColorStop(1, 'rgba(40,40,40,0.05)');
  ctx.fillStyle = blur;
  ctx.beginPath();
  ctx.ellipse(0, 0, discR, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  const bladeA = state.time * (2 + s.temp * 0.14);
  ctx.lineCap = 'round';
  for (const off of [0, Math.PI]) {
    const bx = Math.cos(bladeA + off) * discR;
    const by = Math.sin(bladeA + off) * 13;
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-bx * 0.12, -by * 0.12);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.envelopeStripe;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(bx * 0.86, by * 0.86);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(0, hubY, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath(); ctx.arc(0, hubY, 3.4, 0, Math.PI * 2); ctx.fill();

  // Mast struts cockpit -> hub
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 6;
  for (const mx of [-16, 14]) {
    ctx.beginPath();
    ctx.moveTo(mx, bodyY - 18);
    ctx.lineTo(0, hubY + 4);
    ctx.stroke();
  }
  if (s.burnerOn) {
    ctx.strokeStyle = 'rgba(255,190,60,0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, bodyY - 18);
    ctx.lineTo(0, hubY + 4);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,214,110,0.98)';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PREROTATOR', 0, hubY - 28);
  }

  // Tail boom + feathers
  ctx.strokeStyle = PALETTE.envelopeTrim;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-38, bodyY - 6);
  ctx.lineTo(-118, bodyY - 26);
  ctx.stroke();
  ctx.fillStyle = PALETTE.envelopeStripe;
  ctx.beginPath();
  ctx.moveTo(-118, bodyY - 26);
  ctx.lineTo(-132, bodyY - 74);
  ctx.lineTo(-104, bodyY - 70);
  ctx.lineTo(-100, bodyY - 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('VET', -114, bodyY - 44);
  ctx.fillStyle = PALETTE.envelopeTrim;
  ctx.beginPath();
  ctx.ellipse(-112, bodyY - 22, 30, 6, -0.12, 0, Math.PI * 2);
  ctx.fill();

  // Pusher propeller
  const px = -52, py = bodyY - 4;
  ctx.fillStyle = 'rgba(50,50,50,0.28)';
  ctx.beginPath(); ctx.ellipse(px, py, 6, 46, 0, 0, Math.PI * 2); ctx.fill();
  const propA = state.time * (8 + Math.abs(s.vx) * 2.2);
  ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 5;
  for (const off of [0, Math.PI]) {
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + Math.sin(propA + off) * 44);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();

  // Fuselage pod
  const pod = ctx.createLinearGradient(0, bodyY - 30, 0, bodyY + 34);
  pod.addColorStop(0, '#fff8e6');
  pod.addColorStop(0.55, PALETTE.envelope);
  pod.addColorStop(1, '#d9c49a');
  ctx.fillStyle = pod;
  ctx.beginPath();
  ctx.moveTo(-46, bodyY + 6);
  ctx.quadraticCurveTo(-40, bodyY - 28, 6, bodyY - 30);
  ctx.quadraticCurveTo(66, bodyY - 26, 84, bodyY + 2);
  ctx.quadraticCurveTo(70, bodyY + 30, 10, bodyY + 32);
  ctx.quadraticCurveTo(-34, bodyY + 32, -46, bodyY + 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,36,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = PALETTE.envelopeStripe;
  ctx.fillRect(-48, bodyY + 8, 136, 9);
  ctx.fillStyle = PALETTE.envelopeTrim;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ACACIA VET', 18, bodyY + 4);
  ctx.restore();

  // Open tandem cockpit: windscreen, two crew, scarves
  ctx.fillStyle = 'rgba(160,220,235,0.75)';
  ctx.beginPath();
  ctx.moveTo(38, bodyY - 28);
  ctx.quadraticCurveTo(58, bodyY - 52, 66, bodyY - 24);
  ctx.lineTo(44, bodyY - 20);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2.4; ctx.stroke();
  for (const [cx2, scarf] of [[24, '#d94f2a'], [-8, '#1fa8a0']]) {
    ctx.fillStyle = '#5d4030';
    ctx.beginPath(); ctx.ellipse(cx2, bodyY - 18, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath(); ctx.arc(cx2 + 2, bodyY - 38, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a28';
    ctx.beginPath(); ctx.arc(cx2 + 2, bodyY - 41, 9.4, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.fillRect(cx2 + 4, bodyY - 40, 8, 4);
    ctx.strokeStyle = scarf; ctx.lineWidth = 5; ctx.lineCap = 'round';
    const wave = Math.sin(state.time * 9 + cx2) * 4;
    ctx.beginPath();
    ctx.moveTo(cx2 - 6, bodyY - 34);
    ctx.quadraticCurveTo(cx2 - 26, bodyY - 36 + wave, cx2 - 44, bodyY - 30 - wave);
    ctx.stroke();
  }

  // Skids
  ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 4;
  for (const lx of [-24, 34]) {
    ctx.beginPath();
    ctx.moveTo(lx, bodyY + 28);
    ctx.lineTo(lx - 4, bodyY + 52);
    ctx.stroke();
  }
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-52, bodyY + 54);
  ctx.quadraticCurveTo(8, bodyY + 60, 66, bodyY + 50);
  ctx.stroke();

  // Jump-charge canisters + vet crates
  for (let i = 0; i < s.ballast; i += 1) {
    const bx = -40 + i * 15;
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(bx, bodyY + 34, 9, 16);
    ctx.strokeStyle = '#7a5a20'; ctx.lineWidth = 1.4;
    ctx.strokeRect(bx, bodyY + 34, 9, 16);
  }
  for (let i = 0; i < s.crates; i += 1) {
    const cx2 = 44 - i * 32;
    ctx.strokeStyle = 'rgba(60,44,24,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx2, bodyY + 30); ctx.lineTo(cx2, bodyY + 44);
    ctx.stroke();
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(cx2 - 13, bodyY + 44, 26, 21);
    ctx.strokeStyle = '#5d3820'; ctx.strokeRect(cx2 - 13, bodyY + 44, 26, 21);
    ctx.fillStyle = '#c8402e';
    ctx.fillRect(cx2 - 3, bodyY + 47, 6, 15);
    ctx.fillRect(cx2 - 8, bodyY + 51, 16, 6);
  }

  // Flare rotor wash
  if (s.ventOn) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const t = (state.time * 1.8 + i / 3) % 1;
      ctx.beginPath();
      ctx.ellipse(0, bodyY + 58 + t * 26, 40 + t * 90, 7 + t * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}
