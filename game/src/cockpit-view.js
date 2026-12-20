// Cockpit view: backlit amber panel, lit water lane on short final, PAPI-style
// dock lamps, windsock, fog at the frame edges. Toggle with C while flying.
import { nightSky, harbourWater, lanternPost, fogBank, rr, AMBER, LANTERN, TEAL, PAPER, RED } from './harbour-water.js';
import { topBar, decisionBanner, clockText } from './hud-gauges.js';
import { CHANNELS } from './missions.js';

function dial(ctx, cx, cy, r, frac, label, value, warn) {
  ctx.fillStyle = '#0d1738';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = warn ? RED : 'rgba(255,217,138,0.85)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  for (let k = 0; k <= 10; k++) {
    const a = Math.PI * 0.75 + (k / 10) * Math.PI * 1.5;
    ctx.strokeStyle = k > 8 ? RED : 'rgba(246,236,216,0.75)';
    ctx.lineWidth = k % 5 === 0 ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9));
    ctx.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3));
    ctx.stroke();
  }
  const na = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = AMBER; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(na) * (r - 12), cy + Math.sin(na) * (r - 12)); ctx.stroke();
  ctx.fillStyle = LANTERN;
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, cx, cy + r + 17);
  ctx.fillStyle = 'rgba(246,236,216,0.8)';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText(value, cx, cy + r * 0.52);
}

export function drawCockpit(ctx, W, H, s) {
  const horizon = H * 0.46;
  nightSky(ctx, W, H, horizon, s.time);
  harbourWater(ctx, W, H, horizon, s.time, CHANNELS[s.channel].curve);

  // lit water lane converging ahead, lantern rows both sides
  const vx = W / 2 - s.x * 90;
  ctx.fillStyle = 'rgba(55,214,196,0.13)';
  ctx.beginPath();
  ctx.moveTo(vx - 34, horizon + 6); ctx.lineTo(vx + 34, horizon + 6);
  ctx.lineTo(W * 0.86, H * 0.78); ctx.lineTo(W * 0.14, H * 0.78);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = TEAL; ctx.lineWidth = 3.4;
  ctx.shadowColor = TEAL; ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(vx - 34, horizon + 6); ctx.lineTo(W * 0.14, H * 0.78);
  ctx.moveTo(vx + 34, horizon + 6); ctx.lineTo(W * 0.86, H * 0.78);
  ctx.stroke();
  ctx.shadowBlur = 0;
  for (let i = 0; i < 6; i++) {
    const p = i / 5;
    const y = horizon + 16 + Math.pow(p, 1.8) * (H * 0.78 - horizon - 30);
    const spread = 44 + Math.pow(p, 1.8) * W * 0.34;
    const scale = 0.16 + Math.pow(p, 2) * 0.95;
    lanternPost(ctx, vx - spread, y, scale, true, s.time, '');
    lanternPost(ctx, vx + spread, y, scale, true, s.time, '');
  }
  // centreline dashes + touchdown zone
  ctx.fillStyle = 'rgba(255,217,138,0.9)';
  for (let i = 0; i < 7; i++) {
    const p = i / 6;
    const y = horizon + 20 + Math.pow(p, 1.9) * (H * 0.78 - horizon - 46);
    ctx.fillRect(vx - 3 - p * 7, y, 6 + p * 14, 3 + p * 9);
  }
  // PAPI-style dock lamps: two white, two red = on glide path
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < 2 ? '#ffffff' : RED;
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(W * 0.2 + i * 30, horizon + 66, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = PAPER;
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ON GLIDE PATH', W * 0.2, horizon + 98);
  // windsock
  const wx = W * 0.83, wy = horizon + 44;
  ctx.strokeStyle = '#0a1230'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(wx, wy + 74); ctx.lineTo(wx, wy); ctx.stroke();
  const dir = s.windNow >= 0 ? 1 : -1;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? PAPER : '#f6a24b';
    ctx.beginPath();
    ctx.moveTo(wx + dir * i * 17, wy - 8 + i * 1.6);
    ctx.lineTo(wx + dir * (i + 1) * 17, wy - 6 + i * 1.6);
    ctx.lineTo(wx + dir * (i + 1) * 17, wy + 6 - i * 1.2);
    ctx.lineTo(wx + dir * i * 17, wy + 8 - i * 1.2);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = PAPER;
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`WIND ${Math.abs(Math.round(s.windNow))} KT`, wx, wy + 96);

  fogBank(ctx, W, H, horizon, s.fogM + 260, s.time, 1);
  fogBank(ctx, W, H, horizon, s.fogM + 420, s.time + 3, -1);

  // windshield frame + pillars
  ctx.fillStyle = '#0a1230';
  ctx.beginPath();
  ctx.moveTo(0, 58); ctx.lineTo(W * 0.13, H * 0.78); ctx.lineTo(0, H * 0.78);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W, 58); ctx.lineTo(W * 0.87, H * 0.78); ctx.lineTo(W, H * 0.78);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(W / 2 - 7, 58, 14, H * 0.3);

  // instrument panel
  const py = H * 0.74;
  const panelGrad = ctx.createLinearGradient(0, py, 0, H);
  panelGrad.addColorStop(0, '#16255c');
  panelGrad.addColorStop(1, '#070d24');
  ctx.fillStyle = panelGrad;
  ctx.beginPath();
  ctx.moveTo(0, H); ctx.lineTo(0, py + 34);
  ctx.quadraticCurveTo(W / 2, py - 44, W, py + 34);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = AMBER; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, py + 34);
  ctx.quadraticCurveTo(W / 2, py - 44, W, py + 34);
  ctx.stroke();
  // glareshield lantern string
  for (let i = 0; i < 13; i++) {
    const x = W * 0.08 + i * W * 0.07;
    const y = py + 26 - Math.sin((i / 12) * Math.PI) * 40;
    ctx.fillStyle = LANTERN;
    ctx.shadowColor = AMBER; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(x, y, 4.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowBlur = 0;

  const cy = py + 92, r = 56;
  dial(ctx, W * 0.14, cy, r, s.speed / 160, 'SPEED KT', `${Math.round(s.speed)}`, s.speed < s.stallSpeed + 8);
  // artificial horizon
  const hx = W * 0.3;
  ctx.save();
  ctx.beginPath(); ctx.arc(hx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(hx, cy); ctx.rotate(-s.bank * 0.7);
  ctx.fillStyle = '#2c3f7e'; ctx.fillRect(-r, -r, r * 2, r);
  ctx.fillStyle = '#7a4a22'; ctx.fillRect(-r, 0, r * 2, r);
  ctx.fillStyle = LANTERN; ctx.fillRect(-r, -1.6, r * 2, 3.2);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,217,138,0.85)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(hx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = AMBER; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(hx - 30, cy); ctx.lineTo(hx - 9, cy); ctx.lineTo(hx, cy + 8);
  ctx.lineTo(hx + 9, cy); ctx.lineTo(hx + 30, cy);
  ctx.stroke();
  ctx.fillStyle = PAPER; ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('ATTITUDE', hx, cy + r + 17);
  dial(ctx, W * 0.46, cy, r, s.alt / 720, 'ALTITUDE FT', `${Math.round(s.alt)}`, s.alt < 90);
  dial(ctx, W * 0.62, cy, r, s.heading / 360, 'HEADING', `${String(Math.round(s.heading)).padStart(3, '0')}°`, false);
  dial(ctx, W * 0.78, cy, r, s.throttle, 'THROTTLE', `${Math.round(s.throttle * 100)}%`, false);
  dial(ctx, W * 0.92, cy, r * 0.82, s.oil / s.oilMax, 'LAMP OIL', `${Math.round(s.oil)}`, s.oil < 18);

  // yoke
  ctx.strokeStyle = '#26335f'; ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 74, H + 6);
  ctx.quadraticCurveTo(W / 2 - 66, py + 96, W / 2 - 30, py + 88);
  ctx.moveTo(W / 2 + 74, H + 6);
  ctx.quadraticCurveTo(W / 2 + 66, py + 96, W / 2 + 30, py + 88);
  ctx.stroke();
  ctx.fillStyle = '#13245c';
  rr(ctx, W / 2 - 42, py + 72, 84, 34, 10); ctx.fill();
  ctx.strokeStyle = AMBER; ctx.lineWidth = 2;
  rr(ctx, W / 2 - 42, py + 72, 84, 34, 10); ctx.stroke();
  ctx.fillStyle = LANTERN; ctx.font = '900 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('TIDE-9', W / 2, py + 94);

  topBar(ctx, W, s);
  decisionBanner(ctx, W, 76, s.banner || 'SHORT FINAL — COMMIT?', s.fogM < 450 ? RED : AMBER);
  // poster numbers over the windshield
  ctx.fillStyle = PAPER;
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.round(s.speed)} KT`, 26, 196);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(s.alt)} FT`, W - 26, 196);
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillStyle = AMBER;
  ctx.textAlign = 'left';
  ctx.fillText(`LANE ${Math.max(0, Math.round(1750 - s.dist))} M · FOG ${Math.round(s.fogM)} M`, 26, 222);
  ctx.textAlign = 'right';
  ctx.fillText(`NIGHT ${clockText(s.nightLeft)} · C CHASE VIEW`, W - 26, 222);
}
