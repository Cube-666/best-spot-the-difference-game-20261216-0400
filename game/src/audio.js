// audio.js — tiny WebAudio synth: no audio files, every sound is a few oscillators.
let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.14) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function setSoundEnabled(on) { enabled = on; }
export function soundEnabled() { return enabled; }
export function playFound(combo = 1) {
  const base = 660 + Math.min(combo, 8) * 55;
  tone(base, 0, 0.16, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.14);
  tone(base * 2, 0.14, 0.3, 'triangle', 0.1);
}
export function playMiss() { tone(196, 0, 0.22, 'sawtooth', 0.06); tone(147, 0.08, 0.26, 'sawtooth', 0.05); }
export function playHint() { tone(880, 0, 0.14, 'triangle', 0.12); tone(1174, 0.1, 0.2, 'triangle', 0.12); }
export function playTick() { tone(1046, 0, 0.07, 'square', 0.045); }
export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.15));
}
export function playLose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.12)); }
