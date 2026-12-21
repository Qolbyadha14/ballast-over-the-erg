// The triplane from directly behind — three stacked scarlet
// wings, cream roundels, brass struts, a spinning prop disc and
// a pilot's helmet. Drawn big and low-centre so the aircraft is
// unmistakable in a thumbnail; it banks and pitches with physics.
import { W, H, PALETTE, clamp, deg2rad } from './config.js';

function wing(ctx, cx, cy, halfSpan, thick, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx - halfSpan, cy + thick * 0.4);
  ctx.quadraticCurveTo(cx - halfSpan, cy - thick, cx - halfSpan + thick * 2.2, cy - thick);
  ctx.lineTo(cx + halfSpan - thick * 2.2, cy - thick);
  ctx.quadraticCurveTo(cx + halfSpan, cy - thick, cx + halfSpan, cy + thick * 0.4);
  ctx.quadraticCurveTo(cx, cy + thick * 1.25, cx - halfSpan, cy + thick * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(28,39,51,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function roundel(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.scarlet;
  ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e5f8a';
  ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fill();
}

export function drawTriplane(ctx, f) {
  const cx = W / 2;
  const cy = H * 0.66 - f.pitch * 2.4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(deg2rad(f.bank * 0.92));
  const bob = Math.sin(f.t * 7) * 1.6;
  ctx.translate(0, bob);

  // Propeller disc, blurred ahead of the fuselage.
  ctx.fillStyle = 'rgba(60,48,36,0.20)';
  ctx.beginPath(); ctx.ellipse(0, -34, 96, 96, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,48,36,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -34, 96, 96, 0, 0, Math.PI * 2); ctx.stroke();
  const pa = f.t * (14 + f.throttle * 40);
  ctx.strokeStyle = 'rgba(90,64,40,0.75)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(Math.cos(pa) * -88, -34 + Math.sin(pa) * -88);
  ctx.lineTo(Math.cos(pa) * 88, -34 + Math.sin(pa) * 88);
  ctx.stroke();

  // Tailplane + fin (nearest the camera, drawn first).
  wing(ctx, 0, 58, 108, 13, PALETTE.scarlet);
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(-6, 62); ctx.lineTo(0, 6); ctx.lineTo(30, 30); ctx.lineTo(12, 62);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(28,39,51,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  roundel(ctx, 12, 44, 11);

  // Fuselage tapering away from the camera.
  const body = ctx.createLinearGradient(-34, 0, 34, 0);
  body.addColorStop(0, '#8f1d22');
  body.addColorStop(0.5, PALETTE.scarlet);
  body.addColorStop(1, '#8f1d22');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-30, 66);
  ctx.quadraticCurveTo(-40, -6, -20, -52);
  ctx.quadraticCurveTo(0, -66, 20, -52);
  ctx.quadraticCurveTo(40, -6, 30, 66);
  ctx.quadraticCurveTo(0, 78, -30, 66);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(28,39,51,0.55)'; ctx.stroke();
  // Cream cheatline + exhaust stubs.
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(-31, 30, 62, 9);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-42, -18, 10, 26);
  ctx.fillRect(32, -18, 10, 26);

  // Three stacked wings — the silhouette that names the aircraft.
  wing(ctx, 0, 26, 238, 17, PALETTE.scarlet);   // lower
  wing(ctx, 0, -22, 268, 18, '#d0342c');        // middle
  wing(ctx, 0, -72, 298, 19, PALETTE.scarlet);  // top
  roundel(ctx, -232, -78, 24);
  roundel(ctx, 232, -78, 24);
  roundel(ctx, -196, 20, 19);
  roundel(ctx, 196, 20, 19);
  // Wing ribs.
  ctx.strokeStyle = 'rgba(255,240,210,0.35)';
  ctx.lineWidth = 2;
  for (const [wy, span] of [[-72, 290], [-22, 260], [26, 230]]) {
    for (let x = -span + 34; x < span; x += 42) {
      ctx.beginPath(); ctx.moveTo(x, wy - 12); ctx.lineTo(x, wy + 8); ctx.stroke();
    }
  }
  // Interplane struts.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  for (const sx of [-196, -118, 118, 196]) {
    ctx.beginPath(); ctx.moveTo(sx, 24); ctx.lineTo(sx * 1.06, -70); ctx.stroke();
  }
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(28,39,51,0.6)';
  for (const sx of [-196, 118]) {
    ctx.beginPath(); ctx.moveTo(sx, 24); ctx.lineTo(sx * 1.06 + 78, -70); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + 78, 24); ctx.lineTo(sx * 1.06, -70); ctx.stroke();
  }

  // Cockpit, pilot helmet + scarf streaming in the slipstream.
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath(); ctx.ellipse(0, -8, 24, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -16, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath(); ctx.arc(0, -20, 15.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-15.5, -21, 31, 5);
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const flutter = Math.sin(f.t * 11) * 6;
  ctx.beginPath();
  ctx.moveTo(8, -8);
  ctx.quadraticCurveTo(30, 6 + flutter, 24, 34 + flutter);
  ctx.stroke();
  ctx.lineCap = 'butt';

  // Fixed undercarriage.
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-24, 52); ctx.lineTo(-58, 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, 52); ctx.lineTo(58, 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-58, 96); ctx.lineTo(58, 96); ctx.stroke();
  for (const wx of [-62, 62]) {
    ctx.fillStyle = '#22282e';
    ctx.beginPath(); ctx.ellipse(wx, 100, 13, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.beginPath(); ctx.ellipse(wx, 100, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Speed streaks at the frame edges when fast or diving.
  if (f.speed > 44 || f.pitch < -9) {
    ctx.strokeStyle = 'rgba(255,250,240,0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const y = 90 + ((i * 137 + Math.floor(f.t * 900)) % 520);
      const x = i % 2 ? W - 30 - (i * 23) % 90 : 30 + (i * 29) % 90;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 44); ctx.stroke();
    }
  }
  if (f.stall) {
    ctx.fillStyle = 'rgba(193,39,45,0.92)';
    ctx.font = '800 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STALL — NOSE DOWN, DIVE!', W / 2, 150);
  }
}
export const planeScreenY = () => H * 0.66;
export { clamp };
