// Synthesised sound: no audio files, everything is oscillators and noise.
// The context only starts after the player's first press (browser rule).

let ctx = null;
let muted = false;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}

export function toggleMute() { muted = !muted; return muted; }
export const isMuted = () => muted;

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, filterFreq = 900, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.35, 0.06, 2400); tone(700, 0.3, 'sine', 0.03, 180); },
  plop() { tone(320, 0.16, 'sine', 0.14, 90); noiseBurst(0.12, 0.08, 700); },
  nibble() { tone(880, 0.07, 'triangle', 0.05); },
  bite() { tone(1240, 0.12, 'triangle', 0.13); tone(1660, 0.18, 'triangle', 0.11, null, 0.09); noiseBurst(0.2, 0.1, 1200); },
  hook() { tone(520, 0.14, 'square', 0.05, 980); },
  reelClick() { noiseBurst(0.03, 0.035, 3200); },
  strain() { tone(140, 0.2, 'sawtooth', 0.035, 110); },
  snap() { noiseBurst(0.1, 0.16, 4000); tone(900, 0.25, 'sawtooth', 0.06, 160); },
  splash(big = false) { noiseBurst(big ? 0.55 : 0.3, big ? 0.16 : 0.09, 650); },
  catchJingle(rare = false) {
    const notes = rare ? [659, 880, 1108, 1318, 1760] : [659, 880, 1108];
    notes.forEach((n, i) => tone(n, 0.34, 'triangle', 0.11, null, i * 0.11));
  },
  coin() { tone(1568, 0.09, 'square', 0.045); tone(2093, 0.22, 'square', 0.04, null, 0.07); },
  buy() { sfx.coin(); tone(784, 0.2, 'triangle', 0.09, null, 0.05); },
  denied() { tone(220, 0.18, 'square', 0.05, 185); },
  bell() { tone(587, 1.4, 'sine', 0.1); tone(1175, 0.9, 'sine', 0.035); },
};
