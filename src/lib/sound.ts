// Tiny synthesized sound effects (WebAudio) — no assets, respects the mute setting.
let ctx: AudioContext | null = null;
let enabled = true;
export const setSoundEnabled = (v: boolean) => { enabled = v; };
function tone(freq: number, dur: number, type: OscillatorType = 'sine', start = 0, vol = 0.08) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    ctx = ctx ?? new (window.AudioContext || (window as any).webkitAudioContext)();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    const t0 = ctx.currentTime + start;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  } catch { /* ignore */ }
}
export const sfx = {
  correct: () => { tone(660, 0.12, 'triangle'); tone(880, 0.18, 'triangle', 0.09); },
  wrong: () => { tone(220, 0.22, 'sawtooth', 0, 0.05); tone(180, 0.25, 'sawtooth', 0.12, 0.05); },
  click: () => tone(520, 0.05, 'square', 0, 0.03),
  levelUp: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', i * 0.1)),
  star: () => tone(988, 0.15, 'sine', 0, 0.07),
  boss: () => { tone(110, 0.4, 'sawtooth', 0, 0.06); tone(98, 0.5, 'sawtooth', 0.25, 0.06); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, 'triangle', i * 0.09)),
};
