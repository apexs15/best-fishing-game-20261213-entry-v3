// Tiny WebAudio synth: cast whoosh, bite plip, reel clicks, catch chime, boss drum.
let ctx = null;
let muted = false;

export function toggleMute() { muted = !muted; return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(); const amp = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination); osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  cast() { tone(900, 0.28, 'sine', 0.05, 240); },
  splash() { tone(320, 0.18, 'triangle', 0.07, 120); tone(520, 0.12, 'sine', 0.04, 200, 0.05); },
  bite() { tone(1180, 0.09, 'square', 0.05); tone(1180, 0.09, 'square', 0.05, null, 0.13); },
  hook() { tone(660, 0.14, 'triangle', 0.09, 990); },
  reel() { tone(1500 + Math.random() * 500, 0.03, 'square', 0.018); },
  snap() { tone(220, 0.3, 'sawtooth', 0.08, 60); },
  catchFish(tier = 1) { [523, 659, 784, 1046].slice(0, 2 + tier).forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, null, i * 0.09)); },
  coin() { tone(1568, 0.08, 'square', 0.04); tone(2093, 0.16, 'square', 0.04, null, 0.07); },
  boss() { tone(73, 0.7, 'sine', 0.16, 55); tone(98, 0.6, 'triangle', 0.1, 73, 0.18); },
  quest() { [784, 988, 1175].forEach((f, i) => tone(f, 0.2, 'triangle', 0.07, null, i * 0.1)); },
};
