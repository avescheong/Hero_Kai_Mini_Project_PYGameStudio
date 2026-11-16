/* ============================================================================
   js/engine/sfx.js — Zero-Dependency 16-Bit Web Audio Retro Sound Synthesizer
   ============================================================================ */
import { state } from "./state.js";

let audioCtx = null;

function ensureAudio() {
  if (!state.sfxEnabled) return null;
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freqStart, freqEnd, duration, type = "square", vol = 0.06) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  const now = ctx.currentTime;
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export const SFX = {
  wire() { playTone(520, 880, 0.12, "triangle", 0.07); },
  jump() { playTone(240, 560, 0.14, "square", 0.05); },
  spring() { playTone(200, 960, 0.22, "triangle", 0.07); },
  slash() { playTone(440, 140, 0.1, "sawtooth", 0.06); },
  fireball() { playTone(680, 220, 0.18, "sawtooth", 0.05); },
  coin() { playTone(987, 1318, 0.14, "square", 0.05); }
};
