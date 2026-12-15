// Procedural WebAudio sound effects — no audio files, everything is
// synthesised from oscillators the moment it is needed.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  found() {
    tone(880, 0, 0.16, 'sine', 0.18);
    tone(1318, 0.07, 0.22, 'sine', 0.16);
    tone(1760, 0.14, 0.3, 'triangle', 0.1);
  },
  wrong() {
    tone(196, 0, 0.22, 'triangle', 0.18, 147);
    tone(147, 0.05, 0.24, 'triangle', 0.12, 110);
  },
  hint() {
    tone(1046, 0, 0.3, 'sine', 0.12, 1568);
    tone(1568, 0.16, 0.34, 'sine', 0.1);
  },
  click() {
    tone(660, 0, 0.07, 'triangle', 0.08);
  },
  complete() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.15));
    tone(1568, 0.58, 0.7, 'sine', 0.12);
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  get muted() { return muted; },
};
