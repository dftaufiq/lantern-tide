// Lit instrument HUD: poster altitude/speed/heading, channel checklist, oil/fuel/
// damage panel, decision banner, night clock and the row of backlit gauges.
import { rr, AMBER, LANTERN, TEAL, PAPER, RED } from './harbour-water.js';
import { CHANNELS } from './missions.js';

export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(7,13,36,0.86)';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,179,71,0.55)'; ctx.lineWidth = 1.6;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  if (title) {
    ctx.fillStyle = AMBER;
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 12, y + 19);
  }
}

export function bar(ctx, x, y, w, frac, colour, label, value) {
  ctx.fillStyle = 'rgba(246,236,216,0.85)';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 4);
  ctx.textAlign = 'right';
  ctx.fillStyle = colour;
  ctx.fillText(value, x + w, y - 4);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  rr(ctx, x, y, w, 9, 4); ctx.fill();
  ctx.fillStyle = colour;
  if (frac > 0.01) { rr(ctx, x, y, Math.max(9, w * Math.min(1, frac)), 9, 4); ctx.fill(); }
}

export function clockText(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function topBar(ctx, W, s) {
  ctx.fillStyle = 'rgba(5,9,28,0.92)';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, 58, W, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = LANTERN;
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText('LANTERN TIDE', 16, 38);
  ctx.fillStyle = 'rgba(246,236,216,0.85)';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText(`CHANNEL ${s.channel + 1}/9 · ${CHANNELS[s.channel].name.toUpperCase()}`, 232, 24);
  ctx.fillText(CHANNELS[s.channel].goal.toUpperCase(), 232, 43);
  ctx.textAlign = 'center';
  ctx.fillStyle = RED;
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(clockText(s.nightLeft), W / 2 + 60, 44);
  ctx.fillStyle = 'rgba(246,236,216,0.8)';
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText('NIGHT LEFT', W / 2 + 60, 16);
  ctx.textAlign = 'right';
  ctx.fillStyle = PAPER;
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(s.score.toLocaleString('en-US'), W - 120, 40);
  ctx.fillStyle = TEAL;
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText(`x${s.multiplier}`, W - 18, 40);
  ctx.fillStyle = 'rgba(246,236,216,0.8)';
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText(`LANTERNS ${s.litTotal}/18`, W - 18, 16);
}

export function checklist(ctx, x, y, s) {
  panel(ctx, x, y, 218, 196, `CHANNEL ${s.channel + 1} — ${CHANNELS[s.channel].name.toUpperCase()}`);
  const rows = [
    ['Light lantern 1', s.lit[0]],
    ['Light lantern 2', s.lit[1]],
    ['Beat the fog bank', s.fogM > 250],
    ['Land 65–85 kt, centred', false],
    ['Hull under 60% torn', s.damage < 60],
  ];
  ctx.font = '600 13.5px system-ui, sans-serif';
  rows.forEach(([label, done], i) => {
    const ry = y + 48 + i * 27;
    ctx.strokeStyle = done ? TEAL : 'rgba(246,236,216,0.6)';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x + 13, ry - 12, 15, 15);
    if (done) {
      ctx.strokeStyle = TEAL; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 15, ry - 5); ctx.lineTo(x + 20, ry); ctx.lineTo(x + 27, ry - 11);
      ctx.stroke();
    }
    ctx.fillStyle = done ? 'rgba(246,236,216,0.55)' : PAPER;
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 38, ry);
  });
  ctx.fillStyle = AMBER;
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillText(`WIND ${Math.abs(Math.round(s.windNow))} KT ${s.windNow >= 0 ? '→ DRIFT RIGHT' : '← DRIFT LEFT'}`, x + 13, y + 186);
}

export function resourcePanel(ctx, x, y, s) {
  panel(ctx, x, y, 204, 196, 'FLOATPLANE');
  bar(ctx, x + 14, y + 44, 176, s.oil / s.oilMax, AMBER, 'LAMP OIL', `${Math.round(s.oil)}`);
  bar(ctx, x + 14, y + 82, 176, s.fuel / 100, TEAL, 'FUEL', `${Math.round(s.fuel)}%`);
  bar(ctx, x + 14, y + 120, 176, s.damage / 100, s.damage > 55 ? RED : '#f6a24b', 'HULL TORN', `${Math.round(s.damage)}%`);
  ctx.fillStyle = s.fogM < 450 ? RED : 'rgba(246,236,216,0.9)';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`FOG ${Math.round(s.fogM)} M`, x + 14, y + 156);
  ctx.fillStyle = 'rgba(246,236,216,0.75)';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(CHANNELS[s.channel].fog ? 'BANK CLOSING' : 'BANK HOLDING', x + 190, y + 156);
  // top-down airframe schematic, colour-coded by state
  const sx = x + 102, sy = y + 178;
  ctx.fillStyle = s.damage > 55 ? RED : TEAL;
  ctx.fillRect(sx - 46, sy - 12, 92, 8);
  ctx.fillRect(sx - 20, sy + 8, 40, 6);
  ctx.fillStyle = AMBER;
  ctx.beginPath(); ctx.ellipse(sx, sy - 2, 8, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = s.oil < 18 ? RED : LANTERN;
  ctx.beginPath(); ctx.arc(sx, sy + 2, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(246,236,216,0.8)';
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TIDE-9', x + 14, sy + 4);
}

export function posterNumbers(ctx, W, H, s) {
  // altitude right, speed left, heading top-centre: readable at 300 px
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(7,13,36,0.82)';
  rr(ctx, W / 2 - 86, 70, 172, 54, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,179,71,0.6)'; ctx.lineWidth = 1.6;
  rr(ctx, W / 2 - 86, 70, 172, 54, 10); ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText(`${String(Math.round(s.heading)).padStart(3, '0')}°`, W / 2, 112);
  ctx.fillStyle = AMBER;
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText('HEADING', W / 2, 84);

  const dial = (x, y, value, unit, label, warn) => {
    ctx.fillStyle = 'rgba(7,13,36,0.85)';
    rr(ctx, x, y, 118, 84, 12); ctx.fill();
    ctx.strokeStyle = warn ? RED : 'rgba(255,179,71,0.6)'; ctx.lineWidth = 2;
    rr(ctx, x, y, 118, 84, 12); ctx.stroke();
    ctx.fillStyle = warn ? RED : PAPER;
    ctx.font = '900 48px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(value, x + 59, y + 54);
    ctx.fillStyle = AMBER;
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.fillText(`${label} ${unit}`, x + 59, y + 75);
  };
  dial(16, H - 222, `${Math.round(s.speed)}`, 'KT', 'SPEED', s.speed < s.stallSpeed + 8 || s.speed > 118);
  dial(W - 134, H - 222, `${Math.round(s.alt)}`, 'FT', 'ALTITUDE', s.alt < 90);
}

export function decisionBanner(ctx, W, y, text, colour = AMBER) {
  ctx.save();
  ctx.font = '900 34px system-ui, sans-serif';
  const w = Math.min(W - 60, ctx.measureText(text).width + 64);
  ctx.fillStyle = 'rgba(5,9,28,0.88)';
  rr(ctx, W / 2 - w / 2, y, w, 54, 14); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 3;
  rr(ctx, W / 2 - w / 2, y, w, 54, 14); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.shadowColor = colour; ctx.shadowBlur = 14;
  ctx.fillText(text, W / 2, y + 39);
  ctx.restore();
}

export function gaugeRow(ctx, W, H, s) {
  const y = H - 74;
  ctx.fillStyle = 'rgba(5,9,28,0.94)';
  ctx.fillRect(0, y - 8, W, 82);
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, y - 8, W, 3);
  const gauges = [
    ['SPEED', s.speed / 160, `${Math.round(s.speed)}`],
    ['ALT', s.alt / 720, `${Math.round(s.alt)}`],
    ['THROTTLE', s.throttle, `${Math.round(s.throttle * 100)}%`],
    ['OIL', s.oil / s.oilMax, `${Math.round(s.oil)}`],
    ['FUEL', s.fuel / 100, `${Math.round(s.fuel)}`],
    ['HULL', 1 - s.damage / 100, `${100 - Math.round(s.damage)}`],
    ['FOG', s.fogM / 1400, `${Math.round(s.fogM)}m`],
  ];
  const gw = Math.min(118, (W - 240) / gauges.length);
  const startX = W / 2 - (gw * gauges.length) / 2;
  gauges.forEach(([label, frac, value], i) => {
    const cx = startX + gw * i + gw / 2, cy = y + 26, r = 32;
    ctx.fillStyle = '#101c42';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,138,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI * 0.75 + (k / 8) * Math.PI * 1.5;
      ctx.strokeStyle = k > 6 ? RED : 'rgba(246,236,216,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
      ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
      ctx.stroke();
    }
    const na = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
    ctx.strokeStyle = AMBER; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(na) * (r - 7), cy + Math.sin(na) * (r - 7)); ctx.stroke();
    ctx.fillStyle = LANTERN;
    ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAPER;
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + r + 15);
    ctx.fillStyle = 'rgba(246,236,216,0.75)';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.fillText(value, cx, cy + 15);
  });
  // controls strip, left and right of the gauges
  ctx.fillStyle = 'rgba(246,236,216,0.82)';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('A/D or mouse — bank', 16, y + 18);
  ctx.fillText('W/S — climb / descend', 16, y + 38);
  ctx.textAlign = 'right';
  ctx.fillStyle = LANTERN;
  ctx.font = '900 14px system-ui, sans-serif';
  ctx.fillText('SPACE — LIGHT IT', W - 16, y + 18);
  ctx.fillStyle = 'rgba(246,236,216,0.82)';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('Shift/Ctrl throttle · C cockpit', W - 16, y + 38);
}

export function messageLine(ctx, W, H, s) {
  ctx.fillStyle = 'rgba(5,9,28,0.85)';
  const text = s.message;
  ctx.font = '700 16px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 40;
  rr(ctx, W / 2 - w / 2, H - 112, w, 32, 9); ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.textAlign = 'center';
  ctx.fillText(text, W / 2, H - 90);
}
