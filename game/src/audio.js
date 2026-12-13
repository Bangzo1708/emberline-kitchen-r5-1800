// Tiny WebAudio kitchen sounds, synthesized offline: knife ticks,
// pan sizzles and a service bell. No audio files, no network.

let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'triangle', gain = 0.08, slide = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export const sfx = {
  card() { tone(520, 0.09, 'triangle', 0.06, 240); },
  hit() { tone(160, 0.16, 'sawtooth', 0.09, -90); tone(880, 0.07, 'square', 0.03); },
  block() { tone(240, 0.12, 'square', 0.05, -60); },
  bell() { tone(1568, 0.5, 'sine', 0.09); tone(2093, 0.4, 'sine', 0.05); },
  coin() { tone(988, 0.08, 'square', 0.04); setTimeout(() => tone(1319, 0.14, 'square', 0.04), 70); },
  draft() { tone(659, 0.12, 'triangle', 0.07); setTimeout(() => tone(880, 0.18, 'triangle', 0.07), 90); },
  hurt() { tone(110, 0.25, 'sawtooth', 0.1, -50); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.08), i * 120)); },
};
