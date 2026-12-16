// Soft bell and vibration cues so practice can be followed with eyes closed.
// Every one is optional: a browser that lacks it stays silent.

let ctx: AudioContext | null = null;

const KEY = 'mc-sound';
export function soundOn() {
  try { return localStorage.getItem(KEY) !== '0'; } catch { return true; }
}
export function setSoundOn(on: boolean) {
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* optional */ }
}

/** A small singing bowl: two sine partials, a soft attack and a long fade. */
function bell(freq: number, at: number, dur: number, peak: number) {
  if (!ctx || !soundOn()) return;
  const t = ctx.currentTime + at;
  [[1, 1], [2.76, 0.18]].forEach(([ratio, level]) => {
    const o = ctx!.createOscillator(); const g = ctx!.createGain();
    o.type = 'sine'; o.frequency.value = freq * ratio;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak * level, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur / ratio);
    g.gain.linearRampToValueAtTime(0, t + dur / ratio + 0.03);
    o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + dur / ratio + 0.05);
  });
}

/** Call from a tap, so later cues are allowed to play. */
export function unlockAudio() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = ctx ?? new Ctx();
    void ctx.resume();
  } catch { /* sound is optional */ }
}

function buzz(pattern: number | number[]) {
  try { navigator.vibrate?.(pattern); } catch { /* optional */ }
}

export function cue(kind: 'count' | 'step' | 'turn' | 'reset' | 'good' | 'end') {
  unlockAudio();
  // Shorter than the quickest counting pace (750ms), so bells never pile up.
  if (kind === 'count') bell(528, 0, 0.65, 0.05);
  if (kind === 'step') { bell(440, 0, 1.6, 0.07); buzz(60); }
  if (kind === 'turn') { bell(440, 0, 1.4, 0.07); bell(528, 0.35, 1.6, 0.07); buzz(60); }
  if (kind === 'reset') { bell(264, 0, 1.6, 0.1); buzz(250); }
  if (kind === 'good') { bell(528, 0, 1.2, 0.09); bell(660, 0.22, 1.4, 0.08); buzz([60, 60, 60]); }
  if (kind === 'end') { bell(528, 0, 3.2, 0.12); buzz([180, 90, 180]); }
}
