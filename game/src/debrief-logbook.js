// Night logbook (win) and channel-lost debrief: grade, harbour map with the lit
// lantern chain, flight-recorder chart and per-channel scores. R flies again.
import { nightSky, harbourWater, lanternPost, floatplane, rr, AMBER, LANTERN, TEAL, PAPER, RED } from './harbour-water.js';
import { panel, clockText } from './hud-gauges.js';
import { CHANNELS } from './missions.js';
import { nightGrade } from './flight-model.js';
import { wrapText } from './turnaround.js';

function harbourMap(ctx, x, y, w, h, s) {
  panel(ctx, x, y, w, h, 'HARBOUR MAP — THE CHAIN YOU LIT');
  ctx.save();
  rr(ctx, x + 10, y + 30, w - 20, h - 44, 10); ctx.clip();
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#16255c'); sea.addColorStop(1, '#08122e');
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  // land masses
  ctx.fillStyle = '#1d3a2e';
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.72);
  ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.4, x + w * 0.52, y + h * 0.62);
  ctx.quadraticCurveTo(x + w * 0.78, y + h * 0.86, x + w, y + h * 0.7);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.3, x + w, y + 44);
  ctx.lineTo(x + w, y + 30); ctx.closePath(); ctx.fill();
  // channel route through 18 lanterns
  const pts = [];
  for (let i = 0; i < 18; i++) {
    const p = i / 17;
    pts.push({
      x: x + 34 + p * (w - 68),
      y: y + h * 0.62 - Math.sin(p * Math.PI * 2.2) * h * 0.2 - p * h * 0.08,
      lit: i < s.litTotal,
    });
  }
  ctx.strokeStyle = 'rgba(255,217,138,0.75)';
  ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
  pts.forEach((p, i) => {
    if (p.lit) {
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 26);
      g.addColorStop(0, 'rgba(255,217,138,0.95)');
      g.addColorStop(1, 'rgba(255,179,71,0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - 28, p.y - 28, 56, 56);
    }
    ctx.fillStyle = p.lit ? LANTERN : '#26335f';
    ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0a1230'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.stroke();
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(246,236,216,0.85)';
      ctx.font = '800 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${i / 2 + 1}`, p.x, p.y - 15);
    }
  });
  // fog banks on the map
  for (const fx of [0.3, 0.62, 0.88]) {
    for (let i = 0; i < 7; i++) {
      const cx = x + w * fx + Math.sin(i * 2.4) * 30;
      const cy = y + h * (0.3 + (i % 3) * 0.16);
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 44);
      g.addColorStop(0, 'rgba(232,238,252,0.4)');
      g.addColorStop(1, 'rgba(232,238,252,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = PAPER;
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('3 FOG BANKS HELD OFF', x + 18, y + h - 16);
  ctx.restore();
}

function recorderChart(ctx, x, y, w, h, s) {
  panel(ctx, x, y, w, h, 'FLIGHT RECORDER — ALTITUDE');
  const data = s.recorder.length > 2 ? s.recorder : [300, 320, 280, 340, 260, 311, 200, 120, 40];
  const max = Math.max(...data, 420);
  ctx.strokeStyle = 'rgba(246,236,216,0.25)'; ctx.lineWidth = 1.4;
  for (let i = 1; i < 4; i++) {
    const gy = y + 36 + (i / 4) * (h - 66);
    ctx.beginPath(); ctx.moveTo(x + 16, gy); ctx.lineTo(x + w - 16, gy); ctx.stroke();
  }
  ctx.strokeStyle = TEAL; ctx.lineWidth = 3.4;
  ctx.shadowColor = TEAL; ctx.shadowBlur = 8;
  ctx.beginPath();
  data.forEach((v, i) => {
    const px = x + 18 + (i / (data.length - 1)) * (w - 36);
    const py = y + h - 30 - (v / max) * (h - 76);
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  });
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = AMBER; ctx.lineWidth = 2.4;
  ctx.beginPath();
  data.forEach((v, i) => {
    const px = x + 18 + (i / (data.length - 1)) * (w - 36);
    const py = y + h - 30 - ((v * 0.72 + 40) / max) * (h - 76);
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  });
  ctx.stroke();
  ctx.fillStyle = TEAL; ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('ALTITUDE FT', x + 18, y + h - 10);
  ctx.fillStyle = AMBER;
  ctx.fillText('SPEED KT', x + 130, y + h - 10);
}

export function drawLogbook(ctx, W, H, s) {
  const horizon = H * 0.34;
  nightSky(ctx, W, H, horizon, s.time);
  harbourWater(ctx, W, H, horizon, s.time, 0.15);
  lanternPost(ctx, W * 0.05, horizon + 60, 0.9, true, s.time, '');
  lanternPost(ctx, W * 0.95, horizon + 60, 0.9, true, s.time, '');
  ctx.fillStyle = '#f2e5c8';
  ctx.fillRect(0, 0, W, 92);
  ctx.fillStyle = AMBER; ctx.fillRect(0, 92, W, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#13245c';
  ctx.font = '900 50px system-ui, sans-serif';
  ctx.fillText('THE CHANNEL HOLDS', 20, 58);
  ctx.fillStyle = '#7a4a22';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText('LOGBOOK · LANTERN TIDE · 18/18 LANTERNS LIT BEFORE THE FOG', 20, 82);
  floatplane(ctx, W * 0.84, 168, W * 0.24, 0.03, s.time, { still: true });

  // grade card
  panel(ctx, 16, 112, 250, 196, 'NIGHT GRADE');
  ctx.fillStyle = AMBER;
  ctx.font = '900 104px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = AMBER; ctx.shadowBlur = 20;
  ctx.fillText(nightGrade(s), 86, 238);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PAPER;
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(s.score.toLocaleString('en-US'), 138, 196);
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(246,236,216,0.85)';
  ctx.fillText('NIGHT SCORE', 138, 218);
  ctx.fillText(`Oil left ${Math.round(s.oil)} · Fuel ${Math.round(s.fuel)}%`, 138, 244);
  ctx.fillText(`Hull torn ${Math.round(s.damage)}%`, 138, 266);
  ctx.fillText(`Clock ${clockText(s.nightLeft)} to spare`, 138, 288);

  harbourMap(ctx, 282, 112, W - 298, 250, s);
  recorderChart(ctx, 16, 324, 520, 196, s);

  // per-channel scores
  panel(ctx, 552, 324, W - 568, 196, 'CHANNEL SCORES');
  CHANNELS.forEach((ch, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 572 + col * ((W - 608) / 3), y = 372 + row * 52;
    ctx.fillStyle = 'rgba(246,236,216,0.85)';
    ctx.font = '600 13.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1} ${ch.name}`, x, y);
    ctx.fillStyle = AMBER;
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillText(s.grades[i] || '—', x, y + 30);
    ctx.fillStyle = TEAL;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText(ch.fog ? 'FOG BEATEN' : 'CHAIN LIT', x + 34, y + 30);
  });

  ctx.fillStyle = 'rgba(5,9,28,0.92)';
  ctx.fillRect(0, H - 58, W, 58);
  ctx.fillStyle = AMBER; ctx.fillRect(0, H - 58, W, 3);
  ctx.fillStyle = PAPER;
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`REFITS FLOWN: ${s.refitsTaken.join(' · ') || 'NONE'}    —    PRESS R OR CLICK TO FLY THE NEXT NIGHT`, W / 2, H - 22);
}

export function drawLost(ctx, W, H, s) {
  const horizon = H * 0.44;
  nightSky(ctx, W, H, horizon, s.time);
  harbourWater(ctx, W, H, horizon, s.time, 0.1);
  for (let i = 0; i < 5; i++) {
    lanternPost(ctx, W * (0.12 + i * 0.19), horizon + 70 + (i % 2) * 36, 0.85, i * 2 < s.litTotal, s.time, '');
  }
  floatplane(ctx, W * 0.3, H * 0.68, W * 0.4, -0.34, s.time, { still: true });
  panel(ctx, W * 0.52, H * 0.2, W * 0.42, H * 0.56, 'DEBRIEF — WHAT HAPPENED');
  ctx.fillStyle = RED;
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.textAlign = 'left';
  wrapText(ctx, s.lostReason || 'CHANNEL LOST', W * 0.52 + 24, H * 0.2 + 76, W * 0.42 - 48, 46);
  ctx.fillStyle = PAPER;
  ctx.font = '600 17px system-ui, sans-serif';
  const lines = [
    `Lanterns lit  ${s.litTotal} / 18`,
    `Channels finished  ${s.grades.length} / 9`,
    `Lamp oil left  ${Math.round(s.oil)}   Fuel  ${Math.round(s.fuel)}%`,
    `Hull torn  ${Math.round(s.damage)}%   Fog  ${Math.round(s.fogM)} m`,
    `Score  ${s.score.toLocaleString('en-US')}`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, W * 0.52 + 24, H * 0.2 + 190 + i * 34));
  ctx.fillStyle = AMBER;
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK — LIGHT IT AGAIN', W * 0.52 + 24, H * 0.76 - 24);
}
