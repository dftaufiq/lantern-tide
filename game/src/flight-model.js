// Flight model and night state: throttle, stall, overshoot, crosswind drift, fuel,
// lamp oil, hull damage, fog banks closing the channel, landings, crashes, restart.
import { CHANNELS, refitTrio, channelGrade } from './missions.js';

export const LANTERN_AT = [620, 1240]; // metres along each channel
export const RUNWAY_AT = 1750; // lit water lane after the second lantern

export function newNight() {
  return {
    scene: 'flight', // flight | cockpit | turnaround | logbook | lost
    channel: 0, lit: [false, false], litTotal: 0,
    x: 0, alt: 311, speed: 93, heading: 277, throttle: 0.62, bank: 0, pitch: 0,
    dist: 180, fuel: 78, oil: 64, oilMax: 100, damage: 12,
    fogM: 900, nightLeft: 4 * 60 + 47, score: 0, multiplier: 1,
    stallSpeed: 52, ringBonus: 0, throttleRate: 0.55, driftFactor: 1,
    lightCost: 9, fogWarning: 0, compass: false, forgive: 0, clockRate: 1,
    banner: '', bannerT: 0, message: 'Light lantern 1 — hold the ring, press SPACE',
    grades: [], recorder: [], time: 0, landing: null, lostReason: '',
    refitsTaken: [], windNow: 0, shake: 0, splash: 0,
  };
}

export function shotState(kind) {
  const s = newNight();
  if (kind === 'cover') {
    s.channel = 1; s.lit = [true, false]; s.litTotal = 3; s.dist = 880;
    s.alt = 311; s.speed = 93; s.heading = 277; s.fogM = 400; s.x = -0.12; s.bank = -0.16;
    s.fuel = 72; s.oil = 58; s.damage = 18; s.score = 18450; s.multiplier = 4;
    s.banner = 'FOG 400 M — LIGHT IT OR TURN BACK?'; s.windNow = 11; s.message = 'Lantern 4 in the ring — SPACE to light it, or turn back';
    s.grades = ['A'];
    s.recorder = [320, 300, 330, 311, 290, 311];
  } else if (kind === 'cockpit') {
    s.scene = 'cockpit'; s.channel = 5; s.lit = [true, true]; s.litTotal = 12;
    s.dist = 1560; s.alt = 141; s.speed = 74; s.heading = 242; s.fogM = 650;
    s.fuel = 54; s.oil = 41; s.damage = 26; s.score = 42300; s.multiplier = 2;
    s.banner = 'SHORT FINAL — COMMIT?'; s.windNow = -13; s.message = 'Crosswind 13 kt — crab left, hold 74 kt';
    s.grades = ['A', 'B', 'A', 'S', 'B'];
    s.recorder = [410, 380, 320, 240, 180, 141];
  } else if (kind === 'turnaround') {
    s.scene = 'turnaround'; s.channel = 3; s.litTotal = 6;
    s.fuel = 46; s.oil = 33; s.damage = 31; s.score = 26100; s.nightLeft = 3 * 60 + 12;
    s.grades = ['A', 'B', 'S'];
    s.refitsTaken = ['WIDE LENS', 'DRIFT VANE'];
  } else if (kind === 'logbook') {
    s.scene = 'logbook'; s.channel = 8; s.lit = [true, true]; s.litTotal = 18;
    s.score = 78240; s.fuel = 21; s.oil = 9; s.damage = 34;
    s.grades = ['A', 'B', 'S', 'A', 'B', 'A', 'S', 'A', 'A'];
    s.refitsTaken = ['WIDE LENS', 'OIL TANK', 'DRIFT VANE', 'LONG WICK'];
    s.recorder = [180, 340, 420, 300, 380, 260, 340, 200, 311, 150, 90, 40];
  }
  return s;
}

export function nextLantern(s) {
  if (!s.lit[0]) return 0;
  if (!s.lit[1]) return 1;
  return -1;
}

export function lanternX(s, i) {
  const ch = CHANNELS[s.channel];
  return Math.sin((s.channel + 1) * 1.7 + i * 2.3) * 0.42 + ch.curve * (i ? 0.6 : -0.4);
}

export function ringError(s) {
  const i = nextLantern(s);
  if (i < 0) return null;
  const dz = LANTERN_AT[i] - s.dist;
  const dx = (lanternX(s, i) - s.x) * 260;
  const dy = s.alt - 300;
  return { i, dz, dx, dy, miss: Math.hypot(dx, dy) };
}

export function tryLight(s, audio) {
  const r = ringError(s);
  if (!r) { s.message = 'Both lanterns lit — land on the lit water lane'; return; }
  const window = 150 * (1 + s.ringBonus);
  if (Math.abs(r.dz) > 130) {
    s.message = r.dz > 0 ? `Too early — lantern ${r.i + 1} is ${Math.round(r.dz)} m ahead` : 'Overshot the ring — turn back or push on in the dark';
    if (r.dz < 0) { s.multiplier = 1; s.damage = Math.min(100, s.damage + 4); }
    return;
  }
  if (s.speed > 118) { s.message = 'Too fast to drop the flame — throttle back'; s.multiplier = 1; return; }
  if (s.speed < s.stallSpeed + 6) { s.message = 'Too slow — the wing is about to stall'; return; }
  if (r.miss > window) {
    s.message = `Missed the ring by ${Math.round(r.miss)} m — oil wasted`;
    s.oil = Math.max(0, s.oil - s.lightCost / 2); s.multiplier = 1; return;
  }
  if (s.oil < s.lightCost) { s.message = 'No lamp oil left — divert to the dock'; return; }
  s.oil -= s.lightCost;
  s.lit[r.i] = true; s.litTotal += 1;
  const clean = r.miss < window * 0.45;
  s.multiplier = clean ? Math.min(8, s.multiplier + 1) : s.multiplier;
  const gain = (clean ? 600 : 350) * s.multiplier;
  s.score += gain;
  s.banner = clean ? `LANTERN ${s.litTotal} LIT — CLEAN x${s.multiplier}` : `LANTERN ${s.litTotal} LIT`;
  s.bannerT = 2.4;
  s.message = nextLantern(s) < 0 ? 'Chain lit — descend to the water lane, 65–85 kt' : `Lantern ${r.i + 2} ahead — watch the fog`;
  audio?.chime(clean);
}

export function updateFlight(s, input, dt, audio) {
  if (s.scene !== 'flight' && s.scene !== 'cockpit') return;
  s.time += dt;
  const ch = CHANNELS[s.channel];
  s.windNow = ch.wind * Math.sin(s.time * 0.35 + s.channel);
  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.mouseSteer;
  s.bank += ((Math.max(-1, Math.min(1, steer)) * 0.55) - s.bank) * Math.min(1, dt * 5);
  s.heading = (s.heading + s.bank * 26 * dt + 360) % 360;
  s.x += (s.bank * 0.55 + s.windNow * 0.004 * s.driftFactor) * dt;
  s.x = Math.max(-1.25, Math.min(1.25, s.x));
  if (input.throttleUp) s.throttle = Math.min(1, s.throttle + s.throttleRate * dt);
  if (input.throttleDown) s.throttle = Math.max(0, s.throttle - s.throttleRate * dt);
  const targetSpeed = 38 + s.throttle * 105 - Math.max(0, s.pitch) * 22;
  s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 0.9);
  const pitchIn = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  s.pitch += ((pitchIn * 0.6) - s.pitch) * Math.min(1, dt * 4);
  const stall = s.speed < s.stallSpeed;
  s.alt += (s.pitch * 95 - (stall ? 130 : 0) + (s.throttle - 0.45) * 26) * dt;
  s.alt = Math.min(720, s.alt);
  s.dist += s.speed * 0.514 * dt * 2.1;
  s.fuel = Math.max(0, s.fuel - dt * (0.55 + s.throttle * 0.9));
  s.nightLeft = Math.max(0, s.nightLeft - dt * s.clockRate);
  if (ch.fog) s.fogM = Math.max(0, s.fogM - dt * (7 + s.channel * 1.6));
  else s.fogM = Math.min(1400, s.fogM + dt * 3);
  if (s.bannerT > 0) s.bannerT -= dt;
  if (Math.floor(s.time * 2) !== Math.floor((s.time - dt) * 2)) s.recorder.push(Math.round(s.alt));
  if (s.recorder.length > 90) s.recorder.shift();
  s.shake = stall ? 3 : Math.max(0, s.shake - dt * 8);

  if (s.fogM <= 0 && nextLantern(s) >= 0) return lose(s, `CHANNEL LOST — fog closed at lantern ${s.litTotal + 1}`, audio);
  if (s.fuel <= 0 && s.alt > 30) return lose(s, 'ENGINE SILENT — dead-stick into dark water', audio);
  if (s.damage >= 100) return lose(s, 'HULL GONE — the harbour keeps the wreck', audio);
  if (s.nightLeft <= 0) return lose(s, 'DAWN BROKE — the chain stayed dark', audio);

  // Passing a lantern post too close clips it.
  const r = ringError(s);
  if (r && Math.abs(r.dz) < 8 && r.miss > 150 && r.miss < 190 && !s._clipped) {
    s._clipped = true;
    if (s.forgive > 0) { s.forgive -= 1; s.message = 'Reef chart saved you — post missed by a float'; }
    else { s.damage = Math.min(100, s.damage + 14); s.shake = 6; s.message = 'Clipped the lantern post — hull torn'; audio?.thud(); }
  }
  if (r && r.dz < -160) s._clipped = false;

  if (s.alt <= 4) {
    const onLane = s.dist > RUNWAY_AT - 420 && Math.abs(s.x) < 0.55;
    if (onLane && s.speed >= 55 && s.speed <= 92 && nextLantern(s) < 0) return land(s, audio);
    if (onLane && nextLantern(s) >= 0) return lose(s, 'LANDED DARK — the chain was never lit', audio);
    if (s.speed > 92) return lose(s, `CRASH — hit the water at ${Math.round(s.speed)} kt`, audio);
    return lose(s, stall ? 'STALL — wing dropped over black water' : 'DITCHED — outside the lit lane', audio);
  }
  if (s.dist > RUNWAY_AT + 700) {
    s.message = 'Past the lane — turning back into the fog';
    s.dist = RUNWAY_AT - 900; s.fogM = Math.max(120, s.fogM - 180);
    s.damage = Math.min(100, s.damage + 5);
  }
}

function land(s, audio) {
  const sink = Math.abs(s.pitch) * 300 + Math.max(0, s.speed - 78) * 9;
  const quality = sink < 90 ? 'GREASER' : sink < 190 ? 'FIRM SPLASH' : 'HARD ARRIVAL';
  if (quality === 'HARD ARRIVAL') s.damage = Math.min(100, s.damage + 16);
  const score = Math.max(120, 980 - Math.round(sink) - Math.round(s.damage * 2) + (s.fogM > 300 ? 60 : 0));
  s.grades.push(channelGrade(score));
  s.score += score;
  s.landing = { quality, sink: Math.round(sink), score };
  s.banner = `${quality} — CHANNEL ${s.channel + 1} LIT`;
  s.bannerT = 3;
  audio?.splash();
  if (s.channel >= CHANNELS.length - 1) { s.scene = 'logbook'; return; }
  s.scene = 'turnaround';
}

export function chooseRefit(s, index) {
  const trio = refitTrio(s.channel);
  const pick = trio[index];
  if (!pick) return;
  pick.apply(s);
  s.refitsTaken.push(pick.name);
  s.nightLeft = Math.max(20, s.nightLeft - 360 + CHANNELS[s.channel + 1].par * 3.4);
  s.channel += 1;
  s.lit = [false, false];
  s.dist = 120; s.alt = 300; s.speed = 88; s.throttle = 0.6; s.x = 0; s.bank = 0; s.pitch = 0;
  s.fogM = CHANNELS[s.channel].fog ? 850 : 1200;
  s.fuel = Math.min(100, s.fuel + 18);
  s.scene = 'flight';
  s.message = `${CHANNELS[s.channel].name} — ${CHANNELS[s.channel].goal}`;
  s.banner = `CHANNEL ${s.channel + 1} — ${CHANNELS[s.channel].name.toUpperCase()}`;
  s.bannerT = 2.6;
}

function lose(s, reason, audio) {
  s.scene = 'lost';
  s.lostReason = reason;
  s.banner = reason;
  audio?.thud();
}

export function nightGrade(s) {
  if (!s.grades.length) return 'D';
  const pts = { S: 5, A: 4, B: 3, C: 2, D: 1 };
  const avg = s.grades.reduce((a, g) => a + pts[g], 0) / s.grades.length;
  return avg >= 4.6 ? 'S' : avg >= 3.7 ? 'A' : avg >= 2.8 ? 'B' : avg >= 1.9 ? 'C' : 'D';
}
