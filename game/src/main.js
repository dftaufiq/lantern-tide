// LANTERN TIDE — light the harbour channel before the fog closes it.
// Nine channels, eighteen lanterns, three fog banks, twelve refits. Static files,
// keyboard and mouse, no network. Deterministic screenshots via ?shot=cover etc.
import { newNight, shotState, updateFlight, tryLight, chooseRefit } from './flight-model.js';
import { drawChase } from './chase-view.js';
import { drawCockpit } from './cockpit-view.js';
import { drawTurnaround, refitCardRects } from './turnaround.js';
import { drawLogbook, drawLost } from './debrief-logbook.js';
import { createAudio } from './audio-engine.js';
import { createInput } from './input-controls.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const audio = createAudio();

const shot = new URLSearchParams(location.search).get('shot');
let state = shot ? shotState(shot) : newNight();
const frozen = Boolean(shot);
if (frozen) state.time = 12.5;

function announce() {
  status.textContent = `${state.message} Lanterns ${state.litTotal} of 18, channel ${state.channel + 1} of 9.`;
}

const input = createInput(canvas, {
  onAnyInput: () => audio.unlock(),
  onLight: () => {
    if (state.scene === 'flight' || state.scene === 'cockpit') { tryLight(state, audio); announce(); }
  },
  onCockpit: () => {
    if (state.scene === 'flight') state.scene = 'cockpit';
    else if (state.scene === 'cockpit') state.scene = 'flight';
    audio.click();
  },
  onRestart: () => {
    if (state.scene === 'logbook' || state.scene === 'lost' || state.scene === 'turnaround') {
      state = newNight(); announce();
    }
  },
  onMute: () => { state.message = audio.toggleMute() ? 'Sound off (M)' : 'Sound on (M)'; },
  onRefit: (i) => {
    if (state.scene === 'turnaround') { chooseRefit(state, i); audio.click(); announce(); }
  },
  onClick: (x, y) => {
    if (state.scene === 'turnaround') {
      const rects = refitCardRects(W, H);
      const i = rects.findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
      if (i >= 0) { chooseRefit(state, i); audio.click(); announce(); }
    } else if (state.scene === 'logbook' || state.scene === 'lost') {
      state = newNight(); announce();
    } else {
      tryLight(state, audio); announce();
    }
  },
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function hoverRefit() {
  if (state.scene !== 'turnaround') return -1;
  return refitCardRects(W, H).findIndex(
    (r) => input.hoverX >= r.x && input.hoverX <= r.x + r.w && input.hoverY >= r.y && input.hoverY <= r.y + r.h,
  );
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    updateFlight(state, input, dt, audio);
    if (state.scene === 'turnaround' || state.scene === 'logbook' || state.scene === 'lost') state.time += dt;
    audio.setEngine(state.throttle, state.scene === 'flight' || state.scene === 'cockpit');
  }
  const scale = Math.max(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  if (state.scene === 'flight') drawChase(ctx, W, H, state);
  else if (state.scene === 'cockpit') drawCockpit(ctx, W, H, state);
  else if (state.scene === 'turnaround') drawTurnaround(ctx, W, H, state, hoverRefit());
  else if (state.scene === 'logbook') drawLogbook(ctx, W, H, state);
  else drawLost(ctx, W, H, state);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
