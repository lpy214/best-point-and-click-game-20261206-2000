// Tiny synthesized sound effects: no audio files, no network — a few WebAudio oscillator notes
// for clicks, pickups, successes and the win fanfare. The context is created on the first user
// gesture (browsers forbid it before one), and M or the ♪ button mutes everything.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function note(freq, at, dur, type = 'sine', vol = 0.12) {
  const c = ensureCtx();
  if (!c || muted) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + at);
  gain.gain.setValueAtTime(0, c.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, c.currentTime + at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + at);
  osc.stop(c.currentTime + at + dur + 0.05);
}

export const SOUNDS = {
  click() { note(660, 0, 0.07, 'triangle', 0.06); },
  pickup() { note(523, 0, 0.12); note(784, 0.09, 0.18); },
  success() { note(523, 0, 0.12); note(659, 0.09, 0.12); note(784, 0.18, 0.24); },
  talk() { note(392, 0, 0.09, 'triangle', 0.08); note(330, 0.1, 0.12, 'triangle', 0.08); },
  error() { note(196, 0, 0.16, 'sawtooth', 0.05); },
  walk() { note(880, 0, 0.05, 'triangle', 0.04); },
  win() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * 0.13, 0.22));
  },
};

/** Play a named cue; unknown names are ignored. */
export function playCue(name) {
  if (!name) return;
  const fn = SOUNDS[name];
  if (fn) fn();
}

/** Unlock audio on the first pointer or key gesture. */
export function unlockAudio() {
  ensureCtx();
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}
