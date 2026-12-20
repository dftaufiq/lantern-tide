// Night harbour art: indigo sky, moon path on dark water, warehouse and crane
// silhouettes, glowing lantern posts, creeping fog banks and the floatplane itself.

export const INK = '#0a1230';
export const AMBER = '#ffb347';
export const LANTERN = '#ffd98a';
export const TEAL = '#37d6c4';
export const PAPER = '#f6ecd8';
export const RED = '#ff6b5e';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function nightSky(ctx, W, H, horizon, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#060b26');
  sky.addColorStop(0.55, '#13245c');
  sky.addColorStop(0.85, '#2c3f7e');
  sky.addColorStop(1, '#7a5a7e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon + 2);
  // stars
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  for (let i = 0; i < 130; i++) {
    const x = (i * 173.3) % W;
    const y = (i * 97.7) % (horizon * 0.82);
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
    ctx.globalAlpha = 0.25 + tw * 0.6;
    ctx.fillRect(x, y, i % 7 === 0 ? 2.4 : 1.4, i % 7 === 0 ? 2.4 : 1.4);
  }
  ctx.globalAlpha = 1;
  // moon with halo, upper right of the channel vanishing point
  const mx = W * 0.72, my = horizon * 0.34;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 150);
  halo.addColorStop(0, 'rgba(255,230,170,0.5)');
  halo.addColorStop(1, 'rgba(255,230,170,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 160, my - 160, 320, 320);
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(214,180,120,0.55)';
  ctx.beginPath(); ctx.arc(mx - 11, my + 6, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 13, my - 10, 5, 0, Math.PI * 2); ctx.fill();
  // far headland + lighthouse
  ctx.fillStyle = '#0d1a3f';
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(W * 0.18, horizon - 46); ctx.lineTo(W * 0.34, horizon - 20);
  ctx.lineTo(W * 0.62, horizon - 58); ctx.lineTo(W * 0.8, horizon - 26);
  ctx.lineTo(W, horizon - 52); ctx.lineTo(W, horizon);
  ctx.closePath(); ctx.fill();
  harbourSilhouette(ctx, W, horizon, t);
}

function harbourSilhouette(ctx, W, horizon, t) {
  ctx.fillStyle = '#08122e';
  // warehouse roofs left, cranes right, masts between
  const base = horizon + 2;
  for (let i = 0; i < 5; i++) {
    const x = i * W * 0.075 - 10, w = W * 0.085, h = 34 + (i % 3) * 16;
    ctx.fillRect(x, base - h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 4, base - h); ctx.lineTo(x + w / 2, base - h - 18); ctx.lineTo(x + w + 4, base - h);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    const x = W * (0.8 + i * 0.07);
    ctx.fillRect(x, base - 92 - i * 10, 7, 92 + i * 10);
    ctx.fillRect(x - 44, base - 92 - i * 10, 96, 6);
    ctx.fillRect(x + 40, base - 86 - i * 10, 3, 34 + Math.sin(t + i) * 3);
  }
  // lit windows + dock lamps
  for (let i = 0; i < 46; i++) {
    const x = (i * 61.7) % (W * 0.4);
    const y = base - 10 - ((i * 29.3) % 44);
    ctx.fillStyle = i % 4 === 0 ? 'rgba(55,214,196,0.9)' : 'rgba(255,201,110,0.95)';
    ctx.fillRect(x, y, 4, 5);
  }
  ctx.fillStyle = 'rgba(255,217,138,0.95)';
  for (let i = 0; i < 9; i++) {
    const x = W * 0.44 + i * W * 0.065;
    ctx.beginPath(); ctx.arc(x, base - 14 - (i % 2) * 8, 3.2, 0, Math.PI * 2); ctx.fill();
  }
}

export function harbourWater(ctx, W, H, horizon, t, curve) {
  const sea = ctx.createLinearGradient(0, horizon, 0, H);
  sea.addColorStop(0, '#1b2f63');
  sea.addColorStop(0.35, '#10224e');
  sea.addColorStop(1, '#060f2c');
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, W, H - horizon);
  // perspective channel lane, lighter water converging to the vanishing point
  const lane = ctx.createLinearGradient(0, horizon, 0, H);
  lane.addColorStop(0, 'rgba(55,214,196,0.05)');
  lane.addColorStop(1, 'rgba(55,214,196,0.13)');
  ctx.fillStyle = lane;
  ctx.beginPath();
  ctx.moveTo(W / 2 + curve * 190 - 52, horizon);
  ctx.lineTo(W / 2 + curve * 190 + 52, horizon);
  ctx.lineTo(W * 0.9, H);
  ctx.lineTo(W * 0.1, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(55,214,196,0.28)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(W / 2 + curve * 190 - 52, horizon); ctx.lineTo(W * 0.1, H);
  ctx.moveTo(W / 2 + curve * 190 + 52, horizon); ctx.lineTo(W * 0.9, H);
  ctx.stroke();
  // moon path glitter
  for (let i = 0; i < 90; i++) {
    const p = i / 90;
    const y = horizon + 6 + p * p * (H - horizon - 10);
    const spread = 14 + p * 190;
    const x = W * 0.72 + Math.sin(i * 12.9898) * spread + Math.sin(t * 2.2 + i) * 6;
    ctx.fillStyle = `rgba(255,224,160,${0.1 + p * 0.4})`;
    ctx.fillRect(x, y, 8 + p * 42, 2.2);
  }
  // channel edges: two converging lines of small buoys
  for (const side of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const p = i / 13;
      const y = horizon + 8 + Math.pow(p, 1.7) * (H - horizon - 30);
      const cx = W / 2 + curve * (1 - p) * 190;
      const x = cx + side * (36 + Math.pow(p, 1.6) * W * 0.46);
      const r = 1.6 + p * 6;
      ctx.fillStyle = side < 0 ? RED : TEAL;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.12 + p * 0.2})`;
      ctx.fillRect(x - r * 1.6, y + r + 2, r * 3.2, 2);
    }
  }
  // wave strokes
  ctx.strokeStyle = 'rgba(120,180,255,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = horizon + 14 + ((i * 47.3 + t * 26) % (H - horizon - 20));
    const x = (i * 211.7) % W;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26 + (i % 4) * 14, y); ctx.stroke();
  }
}

export function lanternPost(ctx, x, y, scale, lit, t, label) {
  const h = 92 * scale;
  // reflection
  if (lit) {
    const g = ctx.createLinearGradient(0, y, 0, y + 90 * scale);
    g.addColorStop(0, 'rgba(255,179,71,0.55)');
    g.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 7 * scale, y, 14 * scale, 90 * scale);
  }
  ctx.strokeStyle = '#0a1230';
  ctx.lineWidth = Math.max(2, 7 * scale);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
  ctx.lineWidth = Math.max(1.5, 4 * scale);
  ctx.beginPath();
  ctx.moveTo(x - 20 * scale, y); ctx.lineTo(x, y - h * 0.55);
  ctx.moveTo(x + 20 * scale, y); ctx.lineTo(x, y - h * 0.55);
  ctx.stroke();
  // lantern cage
  const ly = y - h - 16 * scale;
  if (lit) {
    const glow = ctx.createRadialGradient(x, ly, 2, x, ly, 74 * scale);
    glow.addColorStop(0, 'rgba(255,217,138,0.95)');
    glow.addColorStop(0.35, 'rgba(255,179,71,0.45)');
    glow.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 80 * scale, ly - 80 * scale, 160 * scale, 160 * scale);
  }
  ctx.fillStyle = lit ? LANTERN : '#26335f';
  rr(ctx, x - 13 * scale, ly - 17 * scale, 26 * scale, 34 * scale, 6 * scale); ctx.fill();
  ctx.strokeStyle = '#0a1230'; ctx.lineWidth = Math.max(1.5, 3 * scale);
  rr(ctx, x - 13 * scale, ly - 17 * scale, 26 * scale, 34 * scale, 6 * scale); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 17 * scale, ly - 17 * scale); ctx.lineTo(x, ly - 30 * scale); ctx.lineTo(x + 17 * scale, ly - 17 * scale);
  ctx.closePath();
  ctx.fillStyle = '#13245c'; ctx.fill(); ctx.stroke();
  if (label && scale > 0.55) {
    ctx.fillStyle = lit ? LANTERN : 'rgba(246,236,216,0.75)';
    ctx.font = `700 ${Math.round(15 * scale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, x, ly - 40 * scale);
  }
}

export function targetRing(ctx, x, y, r, t, colour = AMBER) {
  const pulse = 1 + Math.sin(t * 4) * 0.05;
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(3, r * 0.07);
  ctx.shadowColor = colour; ctx.shadowBlur = 22;
  ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(2, r * 0.035);
  ctx.setLineDash([10, 9]);
  ctx.beginPath(); ctx.arc(x, y, r * 0.78 * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + t * 0.7;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * pulse, y + Math.sin(a) * r * pulse, Math.max(3, r * 0.07), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function fogBank(ctx, W, H, horizon, fogM, t, side = 1) {
  const closeness = Math.max(0, Math.min(1, 1 - fogM / 1500));
  if (closeness <= 0.02) return;
  const edge = side > 0 ? W - closeness * W * 0.52 : closeness * W * 0.52;
  for (let i = 0; i < 30; i++) {
    const p = i / 29;
    const y = horizon - 90 + p * (H - horizon + 130);
    const wob = Math.sin(t * 0.6 + i * 1.7) * 34;
    const x = side > 0 ? edge + wob + (i % 5) * 26 : edge + wob - (i % 5) * 26;
    const r = 46 + (i % 7) * 19 + closeness * 46;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, `rgba(168,184,214,${0.13 + closeness * 0.22})`);
    g.addColorStop(1, 'rgba(168,184,214,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

// The hero: a big cream-and-teal floatplane seen from behind-left, lanterns in the
// open cargo hatch, twin floats, spinning prop, warm cabin light.
export function floatplane(ctx, x, y, w, bank, t, opts = {}) {
  const h = w * 0.52;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank * 0.5);
  // soft shadow / wake glow under the plane
  ctx.fillStyle = 'rgba(3,6,20,0.4)';
  ctx.beginPath(); ctx.ellipse(0, h * 0.52, w * 0.42, h * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  // far wing
  ctx.fillStyle = '#c96f2e';
  ctx.beginPath();
  ctx.moveTo(-w * 0.06, -h * 0.34); ctx.lineTo(w * 0.5, -h * 0.52);
  ctx.lineTo(w * 0.52, -h * 0.4); ctx.lineTo(w * 0.02, -h * 0.2);
  ctx.closePath(); ctx.fill();
  // tail fin + rudder stripes
  ctx.fillStyle = '#e8873a';
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, -h * 0.08); ctx.lineTo(-w * 0.5, -h * 0.52);
  ctx.lineTo(-w * 0.36, -h * 0.56); ctx.lineTo(-w * 0.26, -h * 0.14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = TEAL;
  ctx.fillRect(-w * 0.475, -h * 0.42, w * 0.1, h * 0.07);
  // tailplane
  ctx.fillStyle = '#d97c33';
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.02); ctx.lineTo(-w * 0.2, -h * 0.12);
  ctx.lineTo(-w * 0.18, h * 0.02); ctx.lineTo(-w * 0.46, h * 0.1);
  ctx.closePath(); ctx.fill();
  // fuselage
  const body = ctx.createLinearGradient(0, -h * 0.4, 0, h * 0.34);
  body.addColorStop(0, '#fdf3dc');
  body.addColorStop(0.55, '#f2d9ae');
  body.addColorStop(1, '#c98d54');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-w * 0.46, -h * 0.1);
  ctx.quadraticCurveTo(-w * 0.1, -h * 0.42, w * 0.22, -h * 0.36);
  ctx.quadraticCurveTo(w * 0.48, -h * 0.3, w * 0.5, -h * 0.08);
  ctx.quadraticCurveTo(w * 0.48, h * 0.2, w * 0.2, h * 0.28);
  ctx.quadraticCurveTo(-w * 0.2, h * 0.3, -w * 0.44, h * 0.06);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(10,18,48,0.55)'; ctx.lineWidth = Math.max(2, w * 0.006); ctx.stroke();
  // teal cheatline
  ctx.strokeStyle = TEAL; ctx.lineWidth = h * 0.09;
  ctx.beginPath();
  ctx.moveTo(-w * 0.43, h * 0.02);
  ctx.quadraticCurveTo(0, h * 0.16, w * 0.47, -h * 0.02);
  ctx.stroke();
  // cabin windows, warm lit, pilot silhouette
  for (let i = 0; i < 3; i++) {
    const wx = w * (0.08 + i * 0.13);
    ctx.fillStyle = '#ffd98a';
    rr(ctx, wx, -h * 0.32, w * 0.095, h * 0.2, h * 0.05); ctx.fill();
    ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = Math.max(1.5, w * 0.004);
    rr(ctx, wx, -h * 0.32, w * 0.095, h * 0.2, h * 0.05); ctx.stroke();
  }
  ctx.fillStyle = '#26335f';
  ctx.beginPath(); ctx.arc(w * 0.34, -h * 0.2, h * 0.075, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(w * 0.3, -h * 0.15, w * 0.085, h * 0.1);
  // open cargo hatch with spare lanterns glowing
  ctx.fillStyle = '#13245c';
  rr(ctx, -w * 0.3, -h * 0.3, w * 0.3, h * 0.3, h * 0.06); ctx.fill();
  for (let i = 0; i < 3; i++) {
    const lx = -w * 0.24 + i * w * 0.1, ly = -h * 0.16;
    const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, w * 0.07);
    glow.addColorStop(0, 'rgba(255,217,138,0.95)');
    glow.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - w * 0.07, ly - w * 0.07, w * 0.14, w * 0.14);
    ctx.fillStyle = LANTERN;
    rr(ctx, lx - w * 0.026, ly - h * 0.09, w * 0.052, h * 0.18, 4); ctx.fill();
    ctx.strokeStyle = '#0a1230'; ctx.lineWidth = 2;
    rr(ctx, lx - w * 0.026, ly - h * 0.09, w * 0.052, h * 0.18, 4); ctx.stroke();
  }
  // near wing over the fuselage
  const wing = ctx.createLinearGradient(-w * 0.5, 0, w * 0.2, 0);
  wing.addColorStop(0, '#f6a24b');
  wing.addColorStop(1, '#e8873a');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(w * 0.16, -h * 0.3);
  ctx.lineTo(-w * 0.52, -h * 0.58);
  ctx.lineTo(-w * 0.54, -h * 0.42);
  ctx.lineTo(w * 0.1, -h * 0.1);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(10,18,48,0.5)'; ctx.stroke();
  // wing lantern stripes + nav lights
  ctx.fillStyle = 'rgba(19,36,92,0.85)';
  for (let i = 0; i < 3; i++) ctx.fillRect(-w * (0.18 + i * 0.13), -h * (0.36 + i * 0.055), w * 0.045, h * 0.16);
  ctx.fillStyle = RED;
  ctx.beginPath(); ctx.arc(-w * 0.53, -h * 0.5, Math.max(3, w * 0.012), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = TEAL;
  ctx.beginPath(); ctx.arc(w * 0.51, -h * 0.46, Math.max(3, w * 0.012), 0, Math.PI * 2); ctx.fill();
  // struts + twin floats
  ctx.strokeStyle = '#26335f'; ctx.lineWidth = Math.max(2.5, w * 0.009);
  for (const fx of [-w * 0.18, w * 0.24]) {
    ctx.beginPath();
    ctx.moveTo(fx, h * 0.2); ctx.lineTo(fx - w * 0.05, h * 0.44);
    ctx.moveTo(fx + w * 0.12, h * 0.2); ctx.lineTo(fx + w * 0.05, h * 0.44);
    ctx.stroke();
    const fl = ctx.createLinearGradient(0, h * 0.4, 0, h * 0.58);
    fl.addColorStop(0, '#fdf3dc'); fl.addColorStop(1, '#b97c42');
    ctx.fillStyle = fl;
    ctx.beginPath();
    ctx.moveTo(fx - w * 0.24, h * 0.46);
    ctx.quadraticCurveTo(fx + w * 0.16, h * 0.38, fx + w * 0.3, h * 0.44);
    ctx.quadraticCurveTo(fx + w * 0.18, h * 0.58, fx - w * 0.1, h * 0.56);
    ctx.quadraticCurveTo(fx - w * 0.26, h * 0.54, fx - w * 0.24, h * 0.46);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,18,48,0.55)'; ctx.lineWidth = Math.max(1.5, w * 0.004); ctx.stroke();
    ctx.fillStyle = TEAL;
    ctx.fillRect(fx - w * 0.2, h * 0.485, w * 0.42, h * 0.035);
  }
  // engine cowling + prop blur
  ctx.fillStyle = '#13245c';
  ctx.beginPath(); ctx.ellipse(w * 0.5, -h * 0.1, w * 0.045, h * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  if (!opts.still) {
    ctx.save();
    ctx.translate(w * 0.545, -h * 0.1);
    ctx.rotate(t * 34);
    ctx.fillStyle = 'rgba(246,236,216,0.34)';
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.016, h * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = 'rgba(246,236,216,0.16)';
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.016, h * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = AMBER;
  ctx.beginPath(); ctx.arc(w * 0.545, -h * 0.1, Math.max(4, w * 0.018), 0, Math.PI * 2); ctx.fill();
  // exhaust wisps
  if (!opts.still) {
    ctx.fillStyle = 'rgba(220,228,248,0.28)';
    for (let i = 0; i < 4; i++) {
      const px = -w * (0.05 + i * 0.09) - ((t * 60 + i * 23) % 26);
      ctx.beginPath(); ctx.arc(px, h * 0.3 + i * 3, 5 + i * 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// Rear three-quarter chase view of the same floatplane: wide wingspan hero,
// fuselage tapering to the prop, twin floats, lantern hatch glowing aft.
export function floatplaneChase(ctx, x, y, span, bank, t) {
  const L = span * 0.64;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank * 0.55);
  ctx.fillStyle = 'rgba(3,6,20,0.45)';
  ctx.beginPath(); ctx.ellipse(0, L * 0.58, span * 0.4, L * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  // twin floats, angled with perspective
  for (const side of [-1, 1]) {
    const fx = side * span * 0.21;
    ctx.strokeStyle = '#26335f'; ctx.lineWidth = Math.max(3, span * 0.012);
    ctx.beginPath();
    ctx.moveTo(side * span * 0.05, -L * 0.05); ctx.lineTo(fx, L * 0.3);
    ctx.moveTo(side * span * 0.3, -L * 0.3); ctx.lineTo(fx, L * 0.22);
    ctx.stroke();
    const fl = ctx.createLinearGradient(fx - span * 0.05, 0, fx + span * 0.05, 0);
    fl.addColorStop(0, '#b97c42'); fl.addColorStop(0.5, '#fdf3dc'); fl.addColorStop(1, '#c98d54');
    ctx.fillStyle = fl;
    ctx.beginPath();
    ctx.moveTo(fx - span * 0.036, L * 0.46);
    ctx.quadraticCurveTo(fx - span * 0.055, L * 0.05, fx - span * 0.012, -L * 0.22);
    ctx.quadraticCurveTo(fx + span * 0.03, -L * 0.26, fx + span * 0.045, L * 0.02);
    ctx.quadraticCurveTo(fx + span * 0.04, L * 0.38, fx + span * 0.016, L * 0.48);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,18,48,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = TEAL;
    ctx.fillRect(fx - span * 0.038, L * 0.28, span * 0.076, L * 0.04);
  }
  // main wing with dihedral, orange top, striped tips
  const wing = ctx.createLinearGradient(-span / 2, 0, span / 2, 0);
  wing.addColorStop(0, '#d97c33'); wing.addColorStop(0.5, '#f6a24b'); wing.addColorStop(1, '#d97c33');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-span / 2, -L * 0.42);
  ctx.lineTo(-span * 0.08, -L * 0.3);
  ctx.lineTo(span * 0.08, -L * 0.3);
  ctx.lineTo(span / 2, -L * 0.42);
  ctx.lineTo(span * 0.47, -L * 0.3);
  ctx.lineTo(span * 0.07, -L * 0.14);
  ctx.lineTo(-span * 0.07, -L * 0.14);
  ctx.lineTo(-span * 0.47, -L * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(10,18,48,0.55)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = 'rgba(19,36,92,0.9)';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const sx = side * span * (0.34 + i * 0.09);
      ctx.save(); ctx.translate(sx, -L * (0.345 + i * 0.02)); ctx.rotate(side * -0.1);
      ctx.fillRect(-span * 0.018, -L * 0.04, span * 0.036, L * 0.08);
      ctx.restore();
    }
  }
  // fuselage tapering to the nose
  const body = ctx.createLinearGradient(-span * 0.1, 0, span * 0.1, 0);
  body.addColorStop(0, '#c98d54'); body.addColorStop(0.42, '#fdf3dc');
  body.addColorStop(0.72, '#f2d9ae'); body.addColorStop(1, '#b97c42');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-span * 0.038, -L * 0.52);
  ctx.quadraticCurveTo(0, -L * 0.58, span * 0.038, -L * 0.52);
  ctx.quadraticCurveTo(span * 0.09, -L * 0.38, span * 0.098, -L * 0.08);
  ctx.quadraticCurveTo(span * 0.09, L * 0.22, span * 0.045, L * 0.46);
  ctx.lineTo(-span * 0.045, L * 0.46);
  ctx.quadraticCurveTo(-span * 0.09, L * 0.22, -span * 0.095, -L * 0.08);
  ctx.quadraticCurveTo(-span * 0.085, -L * 0.4, 0, -L * 0.56);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(10,18,48,0.6)'; ctx.lineWidth = 2.4; ctx.stroke();
  // panel seams
  ctx.strokeStyle = 'rgba(122,74,34,0.5)'; ctx.lineWidth = 1.6;
  for (const py of [-0.32, -0.05, 0.2]) {
    ctx.beginPath();
    ctx.moveTo(-span * 0.088, L * py);
    ctx.quadraticCurveTo(0, L * (py + 0.045), span * 0.088, L * py);
    ctx.stroke();
  }
  // cabin windows + pilot head
  ctx.fillStyle = '#ffd98a';
  rr(ctx, -span * 0.062, -L * 0.44, span * 0.052, L * 0.13, 6); ctx.fill();
  rr(ctx, span * 0.01, -L * 0.44, span * 0.052, L * 0.13, 6); ctx.fill();
  ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 2;
  rr(ctx, -span * 0.062, -L * 0.44, span * 0.052, L * 0.13, 6); ctx.stroke();
  rr(ctx, span * 0.01, -L * 0.44, span * 0.052, L * 0.13, 6); ctx.stroke();
  ctx.fillStyle = '#26335f';
  ctx.beginPath(); ctx.arc(span * 0.036, -L * 0.385, span * 0.02, 0, Math.PI * 2); ctx.fill();
  // open lantern hatch aft, three spare lanterns glowing
  ctx.fillStyle = '#13245c';
  rr(ctx, -span * 0.068, L * 0.02, span * 0.136, L * 0.24, 8); ctx.fill();
  for (let i = 0; i < 3; i++) {
    const lx = -span * 0.042 + i * span * 0.042, ly = L * 0.14;
    const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, span * 0.055);
    glow.addColorStop(0, 'rgba(255,217,138,0.95)');
    glow.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - span * 0.055, ly - span * 0.055, span * 0.11, span * 0.11);
    ctx.fillStyle = LANTERN;
    rr(ctx, lx - span * 0.016, ly - L * 0.055, span * 0.032, L * 0.11, 4); ctx.fill();
    ctx.strokeStyle = '#0a1230'; ctx.lineWidth = 1.8;
    rr(ctx, lx - span * 0.016, ly - L * 0.055, span * 0.032, L * 0.11, 4); ctx.stroke();
  }
  // tailplane + fin nearest the camera
  ctx.fillStyle = '#e8873a';
  ctx.beginPath();
  ctx.moveTo(-span * 0.24, L * 0.34); ctx.lineTo(span * 0.24, L * 0.34);
  ctx.lineTo(span * 0.2, L * 0.47); ctx.lineTo(-span * 0.2, L * 0.47);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(10,18,48,0.55)'; ctx.stroke();
  ctx.fillStyle = '#f6a24b';
  ctx.beginPath();
  ctx.moveTo(-span * 0.018, L * 0.46);
  ctx.lineTo(0, L * 0.1);
  ctx.lineTo(span * 0.018, L * 0.46);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = TEAL;
  ctx.fillRect(-span * 0.016, L * 0.3, span * 0.032, L * 0.05);
  // prop blur at the far nose + spinner
  ctx.save();
  ctx.translate(0, -L * 0.57);
  ctx.rotate(t * 30);
  ctx.fillStyle = 'rgba(246,236,216,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 0, span * 0.13, L * 0.028, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = 'rgba(246,236,216,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 0, span * 0.13, L * 0.028, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = AMBER;
  ctx.beginPath(); ctx.arc(0, -L * 0.57, Math.max(4, span * 0.016), 0, Math.PI * 2); ctx.fill();
  // nav lights with glow
  for (const [side, colour] of [[-1, RED], [1, TEAL]]) {
    const nx = side * span * 0.495, ny = -L * 0.35;
    const glow = ctx.createRadialGradient(nx, ny, 1, nx, ny, span * 0.05);
    glow.addColorStop(0, colour); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.75; ctx.fillStyle = glow;
    ctx.fillRect(nx - span * 0.05, ny - span * 0.05, span * 0.1, span * 0.1);
    ctx.globalAlpha = 1; ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(nx, ny, Math.max(3.5, span * 0.011), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
