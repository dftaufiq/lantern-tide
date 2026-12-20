// Procedural harbour-night audio: engine hum tied to throttle, lantern chimes,
// splash landings and hull thuds. No audio files, starts on first key or click.

export function createAudio() {
  let ctx = null, engine = null, engineGain = null, muted = false;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      engine = ctx.createOscillator();
      engine.type = 'sawtooth';
      engine.frequency.value = 62;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 420;
      engineGain = ctx.createGain(); engineGain.gain.value = 0;
      engine.connect(filter).connect(engineGain).connect(ctx.destination);
      engine.start();
      return true;
    } catch { return false; }
  }
  function tone(freq, dur, type = 'sine', vol = 0.16, when = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  function noise(dur, vol, freq) {
    if (!ctx || muted) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = freq;
    const gain = ctx.createGain(); gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  }
  return {
    unlock() { ensure(); },
    setEngine(throttle, flying) {
      if (!ctx || !engine) return;
      engine.frequency.value = 48 + throttle * 74;
      engineGain.gain.value = muted || !flying ? 0 : 0.028 + throttle * 0.05;
    },
    chime(clean) {
      ensure();
      tone(clean ? 880 : 660, 0.5, 'sine', 0.18);
      tone(clean ? 1318 : 990, 0.7, 'sine', 0.14, 0.09);
      if (clean) tone(1760, 0.9, 'triangle', 0.1, 0.18);
    },
    splash() { ensure(); noise(0.7, 0.32, 900); tone(196, 0.5, 'triangle', 0.12, 0.05); },
    thud() { ensure(); noise(0.35, 0.4, 180); tone(72, 0.5, 'sine', 0.3); },
    click() { ensure(); tone(520, 0.12, 'triangle', 0.1); },
    toggleMute() { muted = !muted; return muted; },
  };
}
