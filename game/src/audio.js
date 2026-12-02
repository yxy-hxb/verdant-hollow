// Verdant Hollow — all sounds are synthesised with WebAudio, no files.
// A tiny helper builds short tones and filtered noise bursts.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  const ac = ensureAudio();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain, cutoff) {
  const ac = ensureAudio();
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  plant() { tone(420, 0.12, 'sine', 0.18, 0, 300); tone(640, 0.1, 'triangle', 0.1, 0.06); },
  water() { noiseBurst(0.35, 0.22, 1400); tone(300, 0.3, 'sine', 0.05, 0, 180); },
  harvest() { tone(660, 0.1, 'triangle', 0.18); tone(880, 0.12, 'triangle', 0.18, 0.08); tone(1320, 0.18, 'sine', 0.12, 0.16); },
  coin() { tone(990, 0.08, 'square', 0.07); tone(1320, 0.14, 'square', 0.07, 0.07); },
  buy() { tone(520, 0.09, 'triangle', 0.15); tone(780, 0.12, 'triangle', 0.15, 0.07); },
  denied() { tone(180, 0.16, 'sawtooth', 0.08, 0, 120); },
  day() { tone(523, 0.14, 'sine', 0.15); tone(659, 0.14, 'sine', 0.15, 0.12); tone(784, 0.22, 'sine', 0.15, 0.24); },
  rain() { noiseBurst(0.6, 0.1, 900); },
  click() { tone(700, 0.05, 'triangle', 0.1); },
};
