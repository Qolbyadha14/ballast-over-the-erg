// Chase-view renderer: perspective projection of the terraced
// valley from just behind and above the triplane. Terrain is a
// projected grid of terrace quads (flooded steps mirror the sky),
// with the ring course and grass strip ahead — the three things
// a glance must read: terrain, target, aircraft.
import { W, H, HORIZON, FOCAL, CAM_BACK, CAM_UP, VIEW_DEPTH, PALETTE, clamp, deg2rad } from './config.js';
import { terrainHeight, isFlooded, scatterAt, STRIP } from './terrain.js';

export function makeCamera(f) {
  const hr = deg2rad(f.heading);
  const fwd = { x: Math.sin(hr), z: Math.cos(hr) };
  const right = { x: Math.cos(hr), z: -Math.sin(hr) };
  const cam = { x: f.x - fwd.x * CAM_BACK, y: f.y + CAM_UP, z: f.z - fwd.z * CAM_BACK };
  const roll = deg2rad(-f.bank * 0.32);
  const cosR = Math.cos(roll), sinR = Math.sin(roll);
  return {
    project(x, y, z) {
      const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
      const depth = dx * fwd.x + dz * fwd.z;
      if (depth < 4) return null;
      const side = dx * right.x + dz * right.z;
      let sx = W / 2 + (side / depth) * FOCAL;
      let sy = HORIZON - (dy / depth) * FOCAL;
      const ox = sx - W / 2, oy = sy - HORIZON;
      sx = W / 2 + ox * cosR - oy * sinR;
      sy = HORIZON + ox * sinR + oy * cosR;
      return { x: sx, y: sy, depth, scale: FOCAL / depth };
    },
  };
}

function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawSky(ctx, f) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 140);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Dawn sun, low ahead-right, with a halo.
  const sunX = W * 0.72 - f.bank * 2.2, sunY = HORIZON - 92;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,243,196,0.95)');
  halo.addColorStop(0.25, 'rgba(246,193,119,0.45)');
  halo.addColorStop(1, 'rgba(246,193,119,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  // Clouds: deterministic puffs drifting with distance flown.
  ctx.fillStyle = PALETTE.cloud;
  for (let i = 0; i < 14; i++) {
    const cx = ((i * 317 + 90 - f.z * 0.12) % (W + 320) + W + 320) % (W + 320) - 160;
    const cy = 42 + (i * 53) % 170;
    const s = 0.7 + (i % 4) * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44 * s, cy + 5, 52 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 48 * s, cy + 6, 46 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Far ridge silhouette.
  ctx.fillStyle = 'rgba(46,95,80,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON + 26);
  for (let x = 0; x <= W; x += 64) {
    ctx.lineTo(x, HORIZON - 34 - 46 * Math.abs(Math.sin(x * 0.004 + f.heading * 0.01)));
  }
  ctx.lineTo(W, HORIZON + 26);
  ctx.closePath();
  ctx.fill();
}

export function drawTerrain(ctx, f, cam) {
  const hr = deg2rad(f.heading);
  const fwd = { x: Math.sin(hr), z: Math.cos(hr) };
  const right = { x: Math.cos(hr), z: -Math.sin(hr) };
  const rows = [];
  for (let d = 24; d <= VIEW_DEPTH; d += d < 160 ? 22 : d < 420 ? 44 : 90) rows.push(d);
  const cols = [];
  for (let s = -620; s <= 620; s += 62) cols.push(s);
  const pt = (d, s) => {
    const x = f.x + fwd.x * d + right.x * s;
    const z = f.z + fwd.z * d + right.z * s;
    return { wx: x, wz: z, p: cam.project(x, terrainHeight(x, z), z) };
  };
  for (let ri = rows.length - 2; ri >= 0; ri--) {
    for (let ci = 0; ci < cols.length - 1; ci++) {
      const a = pt(rows[ri], cols[ci]), b = pt(rows[ri], cols[ci + 1]);
      const c = pt(rows[ri + 1], cols[ci + 1]), d2 = pt(rows[ri + 1], cols[ci]);
      if (!a.p || !b.p || !c.p || !d2.p) continue;
      const flooded = isFlooded(a.wx, a.wz);
      const checker = (Math.floor(a.wx / 62) + Math.floor(a.wz / 62)) % 2 === 0;
      const hgt = terrainHeight(a.wx, a.wz);
      let fill;
      if (flooded) fill = PALETTE.water;
      else if (hgt > 55) fill = PALETTE.hill;
      else fill = checker ? PALETTE.paddyA : (hgt > 26 ? PALETTE.paddyC : PALETTE.paddyB);
      poly(ctx, [a.p, b.p, c.p, d2.p], fill);
      ctx.strokeStyle = 'rgba(62,94,40,0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  drawStrip(ctx, cam);
  drawScatter(ctx, f, cam);
}

function drawStrip(ctx, cam) {
  const corners = [
    cam.project(STRIP.x - STRIP.halfWidth, 5.2, STRIP.z0),
    cam.project(STRIP.x + STRIP.halfWidth, 5.2, STRIP.z0),
    cam.project(STRIP.x + STRIP.halfWidth, 5.2, STRIP.z1),
    cam.project(STRIP.x - STRIP.halfWidth, 5.2, STRIP.z1),
  ];
  if (corners.some((p) => !p)) return;
  poly(ctx, corners, PALETTE.strip);
  ctx.strokeStyle = PALETTE.stripEdge;
  ctx.lineWidth = Math.max(2, corners[0].scale * 1.6);
  ctx.beginPath();
  ctx.moveTo(corners[0].x, corners[0].y); ctx.lineTo(corners[3].x, corners[3].y);
  ctx.moveTo(corners[1].x, corners[1].y); ctx.lineTo(corners[2].x, corners[2].y);
  ctx.stroke();
  // Threshold bars + centreline dashes.
  ctx.fillStyle = PALETTE.stripEdge;
  for (let i = 0; i < 6; i++) {
    const z = STRIP.z0 + 14 + i * 52;
    const p = cam.project(STRIP.x, 5.4, z);
    if (p) ctx.fillRect(p.x - p.scale * 1.1, p.y - p.scale * 0.5, p.scale * 2.2, Math.max(2, p.scale * 5));
  }
}

function drawScatter(ctx, f, cam) {
  const gx0 = Math.floor((f.x - 520) / 90), gx1 = Math.floor((f.x + 520) / 90);
  const gz0 = Math.floor((f.z - 60) / 90), gz1 = Math.floor((f.z + VIEW_DEPTH) / 90);
  const items = [];
  for (let gz = gz0; gz <= gz1; gz++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const r = scatterAt(gx, gz);
      if (r < 0.42) continue;
      const x = gx * 90 + (r * 977) % 70;
      const z = gz * 90 + (r * 613) % 70;
      if (Math.abs(x) < 34 && z > STRIP.z0 - 80 && z < STRIP.z1 + 40) continue;
      const p = cam.project(x, terrainHeight(x, z), z);
      if (p && p.x > -80 && p.x < W + 80) items.push({ p, hut: r > 0.86 });
    }
  }
  items.sort((a, b) => b.p.depth - a.p.depth);
  for (const { p, hut } of items) {
    const s = clamp(p.scale, 0.4, 26);
    if (hut) {
      ctx.fillStyle = '#8a6a45';
      ctx.fillRect(p.x - s * 2.4, p.y - s * 2.2, s * 4.8, s * 2.2);
      ctx.fillStyle = '#b5522f';
      ctx.beginPath();
      ctx.moveTo(p.x - s * 3, p.y - s * 2.2);
      ctx.lineTo(p.x, p.y - s * 4.4);
      ctx.lineTo(p.x + s * 3, p.y - s * 2.2);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#5d4630';
      ctx.fillRect(p.x - s * 0.22, p.y - s * 2.4, s * 0.44, s * 2.4);
      ctx.fillStyle = '#2f6b2f';
      ctx.beginPath();
      ctx.arc(p.x, p.y - s * 3.4, s * 1.7, 0, Math.PI * 2);
      ctx.arc(p.x - s * 1.2, p.y - s * 2.6, s * 1.15, 0, Math.PI * 2);
      ctx.arc(p.x + s * 1.2, p.y - s * 2.6, s * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawRings(ctx, f, cam, next) {
  const sorted = [...f.rings].sort((a, b) => b.z - a.z);
  for (const ring of sorted) {
    const p = cam.project(ring.x, ring.y, ring.z);
    if (!p || p.depth > VIEW_DEPTH + 260) continue;
    const r = Math.max(5, 17 * p.scale);
    const isNext = ring === next;
    ctx.strokeStyle = ring.passed ? PALETTE.ringDone
      : ring.missed ? 'rgba(120,120,120,0.5)'
      : isNext ? PALETTE.ringNext : PALETTE.ring;
    ctx.lineWidth = clamp(r * 0.14, 3, 15);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, r, r * 0.96, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,231,0.85)';
    ctx.lineWidth = clamp(r * 0.045, 1.5, 5);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, r * 0.9, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (isNext) {
      // Beacon pillar + distance label so the target always reads.
      const ground = cam.project(ring.x, terrainHeight(ring.x, ring.z), ring.z);
      if (ground) {
        ctx.strokeStyle = 'rgba(255,93,58,0.4)';
        ctx.lineWidth = clamp(r * 0.08, 2, 7);
        ctx.beginPath(); ctx.moveTo(p.x, p.y + r); ctx.lineTo(ground.x, ground.y); ctx.stroke();
      }
      ctx.fillStyle = '#fff8e7';
      ctx.font = `700 ${clamp(r * 0.42, 15, 34)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`▼ ${Math.round(p.depth)} m`, p.x, p.y - r - 12);
    }
  }
}
