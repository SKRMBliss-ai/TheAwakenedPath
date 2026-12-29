let ac: AudioContext | null = null;

/** The app's one sound switch, shared with the daily session. */
const muted = () => { try { return localStorage.getItem('mg-daily-sound') === 'off'; } catch { return false; } };

/**
 * A short rising fanfare with a shimmer on top, made on the spot: no file to
 * load. Call it from a tap, or the browser will keep it silent.
 */
export function victoryChime(): void {
  if (muted()) return;
  try {
    ac ??= new AudioContext();
    void ac.resume();
    const start = ac.currentTime + 0.02;
    const note = (hz: number, at: number, long: number, loud: number, type: OscillatorType) => {
      const o = ac!.createOscillator(), v = ac!.createGain();
      o.type = type; o.frequency.value = hz;
      v.gain.setValueAtTime(0, start + at);
      v.gain.linearRampToValueAtTime(loud, start + at + 0.02);
      v.gain.exponentialRampToValueAtTime(0.0001, start + at + long);
      o.connect(v); v.connect(ac!.destination);
      o.start(start + at); o.stop(start + at + long + 0.05);
    };
    // C, E, G, up to C; then the chord, held; then little bells.
    [523.25, 659.25, 783.99].forEach((hz, i) => note(hz, i * 0.13, 0.35, 0.12, 'triangle'));
    [523.25, 783.99, 1046.5].forEach((hz) => note(hz, 0.4, 1.4, 0.08, 'triangle'));
    [2093, 2637, 3136, 2637, 4186].forEach((hz, i) => note(hz, 0.5 + i * 0.11, 0.5, 0.025, 'sine'));
  } catch { /* no sound on this device */ }
}
