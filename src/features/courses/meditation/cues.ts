// Sound, vibration and voice cues so practice can be followed with eyes closed.
// Every one is optional: a browser that lacks it stays silent.

let ctx: AudioContext | null = null;

function tone(freq: number, at: number, dur: number, peak: number) {
  if (!ctx) return;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  const t = ctx.currentTime + at;
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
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

export function cue(kind: 'step' | 'reset' | 'good' | 'end') {
  unlockAudio();
  if (kind === 'step') { tone(440, 0, 0.5, 0.08); buzz(60); }
  if (kind === 'reset') { tone(220, 0, 0.7, 0.16); buzz(250); }
  if (kind === 'good') { tone(528, 0, 0.6, 0.14); tone(660, 0.18, 0.8, 0.12); buzz([60, 60, 60]); }
  if (kind === 'end') { tone(528, 0, 2.6, 0.18); buzz([180, 90, 180]); }
}

export function say(text: string) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.85; u.volume = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch { /* the voice is optional */ }
}

export function hush() {
  try { window.speechSynthesis.cancel(); } catch { /* ok */ }
}
