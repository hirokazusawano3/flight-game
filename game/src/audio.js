// Pocket synth: engine hum tied to throttle, wind tied to speed, a soft
// chime for rings. No audio files; starts on first keypress (autoplay rules).
let ctx = null, engine = null, wind = null, muted = false;

export function ensureAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const mk = (type, freq, gain) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq; g.gain.value = gain;
      o.connect(g).connect(ctx.destination); o.start();
      return { o, g };
    };
    engine = mk('sawtooth', 62, 0.0);
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter(); filt.type = 'bandpass'; filt.frequency.value = 700;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(filt).connect(g).connect(ctx.destination); src.start();
    wind = { g, filt };
  } catch { ctx = null; }
}

export function audioFrame(f) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  engine.o.frequency.setTargetAtTime(48 + f.throttle * 74, t, 0.08);
  engine.g.gain.setTargetAtTime(f.state === 'flying' ? 0.012 + f.throttle * 0.03 : 0, t, 0.1);
  wind.g.gain.setTargetAtTime(f.state === 'flying' ? Math.min(0.05, f.speed / 4200) : 0, t, 0.15);
  wind.filt.frequency.setTargetAtTime(420 + f.speed * 4, t, 0.2);
}

export function chime(good = true) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = good ? 880 : 220;
  g.gain.setValueAtTime(0.08, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.55);
}

export function toggleMute() { muted = !muted; if (muted && engine) engine.g.gain.value = 0; return muted; }
