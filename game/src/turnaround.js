// Dockside turnaround between channels: the floatplane under the dock lamps,
// pick-1-of-3 refit cards, lamp-oil drums and the night clock eating your margin.
import { nightSky, harbourWater, lanternPost, floatplane, rr, AMBER, LANTERN, TEAL, PAPER, RED } from './harbour-water.js';
import { panel, bar, clockText } from './hud-gauges.js';
import { CHANNELS, refitTrio } from './missions.js';

export function refitCardRects(W, H) {
  const cw = Math.min(300, W * 0.27), ch = 168, gap = 26;
  const x0 = W / 2 - (cw * 3 + gap * 2) / 2;
  const y = H - ch - 44;
  return [0, 1, 2].map((i) => ({ x: x0 + i * (cw + gap), y, w: cw, h: ch }));
}

export function drawTurnaround(ctx, W, H, s, hover = -1) {
  const horizon = H * 0.52;
  nightSky(ctx, W, H, horizon, s.time);
  harbourWater(ctx, W, H, horizon, s.time, 0.1);
  // dock planks
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, horizon + 66, W, H - horizon - 66);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.moveTo(i * (W / 25), horizon + 66);
    ctx.lineTo(i * (W / 25) - 60, H);
    ctx.stroke();
  }
  ctx.fillStyle = '#54391f';
  ctx.fillRect(0, horizon + 58, W, 12);
  // dock lantern posts + oil drums + crates
  lanternPost(ctx, W * 0.07, horizon + 92, 1.05, true, s.time, '');
  lanternPost(ctx, W * 0.93, horizon + 92, 1.05, true, s.time, '');
  for (let i = 0; i < 4; i++) {
    const x = W * 0.8 + i * 44, y = horizon + 96;
    ctx.fillStyle = i % 2 ? '#b96a28' : '#8a4f1d';
    rr(ctx, x, y, 36, 52, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,138,0.85)';
    ctx.fillRect(x + 4, y + 12, 28, 5);
    ctx.fillRect(x + 4, y + 34, 28, 5);
    ctx.fillStyle = '#0a1230';
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', x + 18, y + 29);
  }
  for (let i = 0; i < 3; i++) {
    const x = W * 0.1 + i * 52, y = horizon + 104 - (i === 1 ? 40 : 0);
    ctx.fillStyle = '#6b4a26';
    ctx.fillRect(x, y, 46, 42);
    ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 3;
    ctx.strokeRect(x, y, 46, 42);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 46, y + 42);
    ctx.moveTo(x + 46, y); ctx.lineTo(x, y + 42); ctx.stroke();
  }
  // hero plane moored at the dock
  floatplane(ctx, W * 0.47, horizon - 6, W * 0.44, 0.02, s.time, { still: true });
  // mooring rope + reflection
  ctx.strokeStyle = 'rgba(246,236,216,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W * 0.68, horizon + 40);
  ctx.quadraticCurveTo(W * 0.78, horizon + 84, W * 0.86, horizon + 70);
  ctx.stroke();

  // header
  ctx.fillStyle = '#f2e5c8';
  ctx.fillRect(0, 0, W, 86);
  ctx.fillStyle = AMBER; ctx.fillRect(0, 86, W, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#13245c';
  ctx.font = '900 46px system-ui, sans-serif';
  ctx.fillText('TURNAROUND', 20, 58);
  ctx.fillStyle = '#7a4a22';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(`CHANNEL ${s.channel + 1} LIT · PICK 1 OF 3 REFITS`, 20, 80);
  ctx.textAlign = 'right';
  ctx.fillStyle = RED;
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText(clockText(s.nightLeft), W - 20, 56);
  ctx.fillStyle = '#7a4a22';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillText(`NIGHT LEFT · NEXT: ${CHANNELS[Math.min(8, s.channel + 1)].name.toUpperCase()}`, W - 20, 80);

  // left channel board
  panel(ctx, 16, 104, 226, 300, 'NIGHT BOARD');
  ctx.font = '600 13.5px system-ui, sans-serif';
  CHANNELS.forEach((ch, i) => {
    const y = 140 + i * 29;
    const done = i <= s.channel;
    ctx.fillStyle = done ? TEAL : i === s.channel + 1 ? LANTERN : 'rgba(246,236,216,0.62)';
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}. ${ch.name}`, 30, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = done ? TEAL : 'rgba(246,236,216,0.5)';
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.fillText(done ? (s.grades[i] || '✓') : ch.fog ? 'FOG' : '·', 228, y);
    ctx.font = '600 13.5px system-ui, sans-serif';
  });
  // right airframe panel
  panel(ctx, W - 242, 104, 226, 218, 'AIRFRAME TIDE-9');
  bar(ctx, W - 228, 152, 198, s.oil / s.oilMax, AMBER, 'LAMP OIL', `${Math.round(s.oil)}`);
  bar(ctx, W - 228, 190, 198, s.fuel / 100, TEAL, 'FUEL', `${Math.round(s.fuel)}%`);
  bar(ctx, W - 228, 228, 198, s.damage / 100, s.damage > 55 ? RED : '#f6a24b', 'HULL TORN', `${Math.round(s.damage)}%`);
  ctx.fillStyle = PAPER;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Lanterns lit  ${s.litTotal}/18`, W - 228, 268);
  ctx.fillText(`Score  ${s.score.toLocaleString('en-US')}`, W - 228, 292);
  ctx.fillStyle = 'rgba(246,236,216,0.75)';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText(s.refitsTaken.length ? `Fitted: ${s.refitsTaken.join(' · ')}` : 'No refits fitted yet', W - 228, 314);

  if (s.landing) {
    ctx.fillStyle = 'rgba(5,9,28,0.88)';
    rr(ctx, W / 2 - 230, 104, 460, 44, 12); ctx.fill();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 2;
    rr(ctx, W / 2 - 230, 104, 460, 44, 12); ctx.stroke();
    ctx.fillStyle = TEAL;
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${s.landing.quality} · SINK ${s.landing.sink} FPM · +${s.landing.score}`, W / 2, 133);
  }

  // refit cards
  const trio = refitTrio(s.channel);
  const rects = refitCardRects(W, H);
  rects.forEach((r, i) => {
    const refit = trio[i];
    ctx.fillStyle = hover === i ? '#fdf3dc' : 'rgba(246,236,216,0.96)';
    rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
    ctx.strokeStyle = hover === i ? AMBER : '#0a1230';
    ctx.lineWidth = hover === i ? 5 : 3;
    rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke();
    ctx.fillStyle = '#b96a28';
    ctx.font = '900 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`REFIT ${i + 1} — PRESS ${i + 1} OR CLICK`, r.x + 18, r.y + 30);
    ctx.fillStyle = '#0a1230';
    ctx.font = '900 31px system-ui, sans-serif';
    ctx.fillText(refit.name, r.x + 18, r.y + 70);
    ctx.fillStyle = '#26335f';
    ctx.font = '600 16.5px system-ui, sans-serif';
    wrapText(ctx, refit.text, r.x + 18, r.y + 100, r.w - 36, 21);
    ctx.fillStyle = RED;
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.fillText(`${refit.cost} OF NIGHT`, r.x + 18, r.y + r.h - 18);
    // little lantern icon
    ctx.fillStyle = AMBER;
    rr(ctx, r.x + r.w - 52, r.y + 16, 30, 40, 7); ctx.fill();
    ctx.strokeStyle = '#0a1230'; ctx.lineWidth = 2.4;
    rr(ctx, r.x + r.w - 52, r.y + 16, 30, 40, 7); ctx.stroke();
  });
}

export function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word; cy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}
