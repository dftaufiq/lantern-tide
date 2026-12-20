// Chase view (the cover): rear three-quarter floatplane over the dark channel,
// the lit lantern chain curving ahead to the pulsing target ring, fog bank
// creeping in from the right, decision banner and poster HUD numbers.
import { nightSky, harbourWater, lanternPost, targetRing, fogBank, floatplaneChase, AMBER, LANTERN, TEAL, PAPER, RED } from './harbour-water.js';
import { topBar, checklist, resourcePanel, posterNumbers, decisionBanner, gaugeRow, messageLine } from './hud-gauges.js';
import { CHANNELS } from './missions.js';
import { LANTERN_AT, RUNWAY_AT, lanternX, nextLantern } from './flight-model.js';

function project(W, horizon, H, dz, lateral, altFt) {
  const p = Math.max(0.02, 1 - Math.max(0, dz) / 1500);
  const scale = 0.1 + Math.pow(p, 2.1) * 1.25;
  const x = W / 2 + lateral * (60 + Math.pow(p, 1.7) * W * 0.42);
  const y = horizon + Math.pow(p, 1.85) * (H - horizon - 90) - (altFt - 300) * scale * 0.32;
  return { x, y, scale };
}

export function drawChase(ctx, W, H, s) {
  const horizon = H * 0.42;
  const ch = CHANNELS[s.channel];
  nightSky(ctx, W, H, horizon, s.time);
  harbourWater(ctx, W, H, horizon, s.time, ch.curve);

  // lit chain behind + ahead: posts receding along the channel curve
  const chain = [];
  for (let c = 0; c <= s.channel; c++) {
    for (let i = 0; i < 2; i++) {
      const dz = (c * 2100 + LANTERN_AT[i]) - (s.channel * 2100 + s.dist);
      if (dz < -700 || dz > 1450) continue;
      chain.push({ dz, x: lanternX({ channel: c }, i), lit: c < s.channel || s.lit[i], n: c * 2 + i + 1 });
    }
  }
  chain.sort((a, b) => b.dz - a.dz);
  for (const post of chain) {
    const pr = project(W, horizon, H, post.dz, post.x - s.x * 0.55, 300);
    lanternPost(ctx, pr.x, pr.y + 52 * pr.scale, pr.scale, post.lit, s.time,
      pr.scale > 0.42 ? `${post.n}` : '');
  }
  // foreground lit posts framing the shot, the chain already burning behind us
  lanternPost(ctx, W * 0.095, H * 0.82, 0.82, true, s.time, `${Math.max(1, s.litTotal - 1)}`);
  lanternPost(ctx, W * 0.905, H * 0.78, 0.74, true, s.time, `${Math.max(1, s.litTotal)}`);

  const planeX = W * 0.525 + s.x * 130;
  const planeY = H * 0.665 - (s.alt - 300) * 0.13;
  const span = W * 0.455;

  // target ring on the next lantern, or the lit water lane when both are lit
  const next = nextLantern(s);
  let ring = null;
  if (next >= 0) {
    const dz = LANTERN_AT[next] - s.dist;
    const pr = project(W, horizon, H, Math.max(60, dz), lanternX(s, next) - s.x * 0.55, 300);
    ring = { x: pr.x, y: Math.max(268, Math.min(pr.y - 60 * pr.scale, planeY - span * 0.3)), r: Math.max(46, 82 * pr.scale), dz };
    // searchlight cone from the nose to the ring
    const cone = ctx.createLinearGradient(planeX, planeY - span * 0.36, ring.x, ring.y);
    cone.addColorStop(0, 'rgba(255,244,204,0.3)');
    cone.addColorStop(1, 'rgba(255,244,204,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(planeX, planeY - span * 0.36);
    ctx.lineTo(ring.x - ring.r * 0.85, ring.y + ring.r * 0.4);
    ctx.lineTo(ring.x + ring.r * 0.85, ring.y + ring.r * 0.4);
    ctx.closePath(); ctx.fill();
    targetRing(ctx, ring.x, ring.y, ring.r, s.time);
    // unlit lantern waiting inside the ring
    lanternPost(ctx, ring.x, ring.y + ring.r * 0.95, Math.max(0.55, ring.r / 105), false, s.time, '');
    ctx.fillStyle = LANTERN;
    ctx.font = '900 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`LANTERN ${s.channel * 2 + next + 1} · ${Math.max(0, Math.round(dz))} M — SPACE`, ring.x, ring.y - ring.r - 16);
  } else {
    const dz = RUNWAY_AT - s.dist;
    const pr = project(W, horizon, H, Math.max(80, dz), -s.x * 0.55, 60);
    ctx.save();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 4.4; ctx.shadowColor = TEAL; ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(pr.x - 170 * pr.scale, pr.y + 80 * pr.scale);
    ctx.lineTo(pr.x - 38 * pr.scale, pr.y - 34 * pr.scale);
    ctx.lineTo(pr.x + 38 * pr.scale, pr.y - 34 * pr.scale);
    ctx.lineTo(pr.x + 170 * pr.scale, pr.y + 80 * pr.scale);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = TEAL;
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`WATER LANE ${Math.max(0, Math.round(dz))} M — 65–85 KT`, pr.x, pr.y - 56 * pr.scale);
  }

  fogBank(ctx, W, H, horizon, s.fogM, s.time, 1);
  if (s.channel >= 6) fogBank(ctx, W, H, horizon, s.fogM + 500, s.time + 4, -1);
  // fog boundary line on the water with its distance
  if (s.fogM < 800) {
    const fx = W - (1 - s.fogM / 1100) * W * 0.5;
    ctx.strokeStyle = 'rgba(232,238,252,0.75)';
    ctx.lineWidth = 3; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.moveTo(fx, horizon + 30); ctx.lineTo(fx - 70, H - 90); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = PAPER;
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`FOG ${Math.round(s.fogM)} M`, fx - 6, horizon + 22);
  }

  // drift arrow: where the crosswind is pushing the floats
  if (Math.abs(s.windNow) > 3) {
    const ax = planeX, ay = planeY + span * 0.42;
    ctx.strokeStyle = TEAL; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + Math.sign(s.windNow) * (52 + Math.abs(s.windNow) * 3), ay);
    ctx.stroke();
    ctx.fillStyle = TEAL;
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`DRIFT ${Math.abs(Math.round(s.windNow))} KT`, ax + Math.sign(s.windNow) * 74, ay - 13);
  }

  const shakeX = s.shake ? (Math.random() - 0.5) * s.shake : 0;
  floatplaneChase(ctx, planeX + shakeX, planeY, span, s.bank, s.time);

  if (s.alt < 130) {
    ctx.fillStyle = 'rgba(220,238,255,0.55)';
    for (let i = 0; i < 24; i++) {
      const px = planeX - span * 0.34 + ((i * 37 + s.time * 260) % (span * 0.68));
      ctx.beginPath(); ctx.arc(px, planeY + span * 0.4 + (i % 5) * 5, 2.5 + (i % 4), 0, Math.PI * 2); ctx.fill();
    }
  }

  topBar(ctx, W, s);
  checklist(ctx, 16, 76, s);
  resourcePanel(ctx, W - 220, 76, s);
  posterNumbers(ctx, W, H, s);
  if (s.banner) decisionBanner(ctx, W, 134, s.banner, s.fogM < 450 ? '#ffb347' : AMBER);
  messageLine(ctx, W, H, s);
  gaugeRow(ctx, W, H, s);
  if (s.speed < s.stallSpeed + 8) {
    ctx.fillStyle = RED;
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STALL — NOSE DOWN, THROTTLE UP', W / 2, 228);
  }
}
