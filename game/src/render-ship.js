// Drawing the airship herself: striped envelope with fins and
// rigging, a gondola with lit windows and a visible crew, burner
// flame when heating, vent plume when cooling, ballast bags along
// the keel and the mooring nose cone. Big in frame, always — she
// is the screenshot.

import { VIEW, PALETTE, clamp } from './config.js';
import { sx, sy } from './render-world.js';

export function drawShip(ctx, state, cam) {
  const s = state.ship;
  const x = sx(cam, s.x);
  const y = sy(cam, s.alt);
  const tilt = clamp(s.vy * 0.016 + (s.temp - 52) * 0.0012, -0.14, 0.14)
    * s.facing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s.facing, 1);
  ctx.rotate(-tilt);

  const L = 54 * VIEW.sx * 0.98;        // envelope length px (~233)
  const R = L * 0.27;                   // envelope radius px
  const gondolaY = R + 42;

  // Shadow of intent: rigging first, behind envelope
  ctx.strokeStyle = 'rgba(70,48,28,0.75)';
  ctx.lineWidth = 1.8;
  for (const fx of [-0.34, -0.14, 0.08, 0.3]) {
    ctx.beginPath();
    ctx.moveTo(fx * L, R * 0.82);
    ctx.lineTo(fx * L * 0.55, gondolaY - 8);
    ctx.stroke();
  }

  // Fins (tail, left when facing east)
  ctx.fillStyle = PALETTE.envelopeStripe;
  ctx.beginPath();
  ctx.moveTo(-L * 0.40, -R * 0.25);
  ctx.lineTo(-L * 0.62, -R * 1.25);
  ctx.lineTo(-L * 0.50, -R * 0.1);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-L * 0.40, R * 0.3);
  ctx.lineTo(-L * 0.62, R * 1.3);
  ctx.lineTo(-L * 0.50, R * 0.12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.envelopeTrim;
  ctx.beginPath();
  ctx.moveTo(-L * 0.44, 0);
  ctx.lineTo(-L * 0.66, R * 0.55);
  ctx.lineTo(-L * 0.66, -R * 0.55);
  ctx.closePath(); ctx.fill();

  // Envelope body
  const body = ctx.createLinearGradient(0, -R, 0, R);
  body.addColorStop(0, '#fff8e6');
  body.addColorStop(0.45, PALETTE.envelope);
  body.addColorStop(1, '#d9c49a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, L / 2, R, 0, 0, Math.PI * 2);
  ctx.fill();
  // Longitudinal stripes, clipped to the hull
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, L / 2, R, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = PALETTE.envelopeStripe;
  ctx.fillRect(-L / 2, -R * 0.34, L, R * 0.30);
  ctx.fillRect(-L / 2, R * 0.42, L, R * 0.22);
  ctx.fillStyle = PALETTE.envelopeTrim;
  ctx.fillRect(-L / 2, -R * 0.04, L, R * 0.10);
  // Panel seams
  ctx.strokeStyle = 'rgba(120,90,55,0.35)';
  ctx.lineWidth = 1.4;
  for (let i = -4; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(i * L * 0.11, 0, L * 0.055, R, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Name on the hull
  ctx.fillStyle = PALETTE.envelopeTrim;
  ctx.font = `bold ${Math.round(R * 0.42)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('ERG QUEEN', L * 0.02, -R * 0.52);
  ctx.restore();
  ctx.strokeStyle = 'rgba(90,64,36,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, L / 2, R, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Nose mooring cone + rope to the ring when close
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(L / 2 - 4, -7); ctx.lineTo(L / 2 + 16, 0); ctx.lineTo(L / 2 - 4, 7);
  ctx.closePath(); ctx.fill();

  // Vent plume from the top valve
  if (s.ventOn) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 5; i += 1) {
      const t = (state.time * 2.2 + i * 0.2) % 1;
      ctx.beginPath();
      ctx.arc(L * 0.1 + t * -26, -R - 6 - t * 44, 5 + t * 13, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Gondola
  const gw = L * 0.52, gh = 30;
  const gy = gondolaY;
  ctx.fillStyle = PALETTE.gondola;
  ctx.beginPath();
  ctx.moveTo(-gw / 2, gy - gh / 2);
  ctx.lineTo(gw / 2, gy - gh / 2);
  ctx.lineTo(gw / 2 - 12, gy + gh / 2);
  ctx.lineTo(-gw / 2 + 12, gy + gh / 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a2f1a'; ctx.lineWidth = 2; ctx.stroke();
  // Lit windows with crew silhouettes
  for (let i = 0; i < 4; i += 1) {
    const wx = -gw / 2 + 14 + i * (gw - 24) / 4;
    ctx.fillStyle = PALETTE.lampOn;
    ctx.fillRect(wx, gy - gh / 2 + 6, (gw - 24) / 4 - 7, 15);
    if (i === 1 || i === 3) {
      ctx.fillStyle = '#4a2f1a';
      ctx.beginPath();
      ctx.arc(wx + 8, gy - 2, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(wx + 3.5, gy + 2, 9, 8);
    }
  }
  // Propeller at the stern, blurred disc + blades
  const px = -gw / 2 - 10;
  ctx.fillStyle = 'rgba(90,64,36,0.30)';
  ctx.beginPath(); ctx.ellipse(px, gy, 5, 30, 0, 0, Math.PI * 2); ctx.fill();
  const bladeA = state.time * (6 + Math.abs(s.vx) * 2.4);
  ctx.strokeStyle = '#4a2f1a'; ctx.lineWidth = 4;
  for (const off of [0, Math.PI]) {
    ctx.beginPath();
    ctx.moveTo(px, gy);
    ctx.lineTo(px, gy + Math.sin(bladeA + off) * 29);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(px, gy, 4.5, 0, Math.PI * 2); ctx.fill();

  // Burner flame between gondola and envelope
  if (s.burnerOn) {
    const flick = 1 + Math.sin(state.time * 31) * 0.16;
    const flame = ctx.createRadialGradient(0, gy - gh / 2 - 8, 2, 0, gy - gh / 2 - 8, 30 * flick);
    flame.addColorStop(0, 'rgba(255,240,180,0.98)');
    flame.addColorStop(0.45, 'rgba(255,150,50,0.9)');
    flame.addColorStop(1, 'rgba(255,80,30,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-11, gy - gh / 2);
    ctx.quadraticCurveTo(0, gy - gh / 2 - 46 * flick, 11, gy - gh / 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(-7, gy - gh / 2 - 4, 14, 7);
  }

  // Ballast bags along the keel + crates slung below
  for (let i = 0; i < s.ballast; i += 1) {
    const bx = -gw / 2 + 16 + i * 15;
    ctx.fillStyle = '#b09a72';
    ctx.beginPath();
    ctx.ellipse(bx, gy + gh / 2 + 8, 6.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a6547'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  for (let i = 0; i < s.crates; i += 1) {
    const cx2 = gw / 2 - 26 - i * 30;
    ctx.strokeStyle = 'rgba(70,48,28,0.8)'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx2, gy + gh / 2); ctx.lineTo(cx2, gy + gh / 2 + 12);
    ctx.stroke();
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(cx2 - 11, gy + gh / 2 + 12, 22, 18);
    ctx.strokeStyle = '#5d3820'; ctx.strokeRect(cx2 - 11, gy + gh / 2 + 12, 22, 18);
    ctx.fillStyle = PALETTE.oasis;
    ctx.fillRect(cx2 - 4, gy + gh / 2 + 16, 8, 10);
  }

  ctx.restore();
}
