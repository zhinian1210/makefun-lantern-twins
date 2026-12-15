// Tiny WebAudio synth for Lantern Twins — every sound is made live, so the
// game ships no audio files and plays fully offline.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + at);
  g.gain.setValueAtTime(0, ac.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export const sound = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  unlock() { ensure(); },
  found(combo = 0) {
    const base = 660 * Math.pow(1.059, Math.min(combo, 8));
    tone(base, 0, 0.22, "sine", 0.18);
    tone(base * 1.5, 0.07, 0.28, "sine", 0.15);
    tone(base * 2, 0.14, 0.34, "triangle", 0.10);
  },
  wrong() {
    tone(160, 0, 0.20, "square", 0.06);
    tone(120, 0.08, 0.24, "square", 0.05);
  },
  hint() {
    tone(880, 0, 0.16, "triangle", 0.12);
    tone(1174, 0.10, 0.22, "triangle", 0.10);
  },
  complete() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.16));
  },
  click() { tone(520, 0, 0.07, "triangle", 0.07); },
};
