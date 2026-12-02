/**
 * Zero-asset Web Audio API synthesizer for optional Gothic cathedral ambience,
 * scan bells, and exorcism sanctification chords. Muted by default.
 */

let audioCtx: AudioContext | null = null;
let droneGain: GainNode | null = null;
let droneOscillators: OscillatorNode[] = [];

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function setCathedralAmbience(enabled: boolean): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (!enabled) {
    if (droneGain) {
      droneGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    }
    setTimeout(() => {
      for (const osc of droneOscillators) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore already stopped
        }
      }
      droneOscillators = [];
      droneGain = null;
    }, 400);
    return;
  }

  if (droneOscillators.length > 0) return;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.032, ctx.currentTime + 1.2);
  master.connect(ctx.destination);
  droneGain = master;

  // Deep cathedral D-minor organ pad (D2, A2, F3)
  const freqs = [73.42, 110.0, 174.61];
  droneOscillators = freqs.map((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(f, ctx.currentTime);
    osc.connect(master);
    osc.start();
    return osc;
  });
}

export function playScanBell(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(329.63, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.8);

  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.9);
}

export function playExorcismChord(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Bright resolving major triad chime (D4 - F#4 - A4 - D5)
  const notes = [293.66, 369.99, 440.0, 587.33];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now + idx * 0.05);

    gain.gain.setValueAtTime(0.0001, now + idx * 0.05);
    gain.gain.linearRampToValueAtTime(0.045, now + idx * 0.05 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.05);
    osc.stop(now + 1.3);
  });
}
