"use client";

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  delay = 0,
  volume = 0.14
) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
  gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration);
}

export function playCorrectSound(enabled = true) {
  if (!enabled) return;
  // Duolingo-inspired bright 2-note chime
  playTone(587.33, 0.13, "triangle", 0, 0.16); // D5
  playTone(880.0, 0.22, "triangle", 0.1, 0.16); // A5
}

export function playWrongSound(enabled = true) {
  if (!enabled) return;
  // Gentle low boop
  playTone(240, 0.14, "sawtooth", 0, 0.09);
  playTone(190, 0.2, "sawtooth", 0.11, 0.09);
}

export function playPopSound(enabled = true) {
  if (!enabled) return;
  playTone(520, 0.07, "sine", 0, 0.12);
}

export function playFanfareSound(enabled = true) {
  if (!enabled) return;
  // Joyful 4-note victory arpeggio
  playTone(523.25, 0.12, "triangle", 0, 0.15); // C5
  playTone(659.25, 0.12, "triangle", 0.1, 0.15); // E5
  playTone(783.99, 0.12, "triangle", 0.2, 0.15); // G5
  playTone(1046.5, 0.32, "triangle", 0.3, 0.18); // C6
}

