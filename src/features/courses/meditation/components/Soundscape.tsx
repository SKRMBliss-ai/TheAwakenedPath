import { useEffect, useState } from 'react';
import { Music } from 'lucide-react';

// A soft generated drone with a slow breeze, for sitting. Nothing to download.

const KEY = 'mc-soundscape';

function start(ctx: AudioContext) {
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, ctx.currentTime);
  out.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 4);
  out.connect(ctx.destination);

  [136.1, 204.15, 272.2].forEach((f, i) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    const lfo = ctx.createOscillator(); const depth = ctx.createGain();
    o.frequency.value = f; g.gain.value = 0.03 / (i + 1);
    lfo.frequency.value = 0.07 + i * 0.03; depth.gain.value = 0.012 / (i + 1);
    lfo.connect(depth).connect(g.gain);
    o.connect(g).connect(out); o.start(); lfo.start();
  });

  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource(); const low = ctx.createBiquadFilter(); const g = ctx.createGain();
  noise.buffer = buffer; noise.loop = true; low.type = 'lowpass'; low.frequency.value = 420; g.gain.value = 0.025;
  noise.connect(low).connect(g).connect(out); noise.start();
}

export function Soundscape() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } });

  useEffect(() => {
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* optional */ }
    if (!on) return;
    let ctx: AudioContext | null = null;
    try { ctx = new AudioContext(); start(ctx); void ctx.resume(); } catch { /* sound is optional */ }
    return () => { void ctx?.close(); };
  }, [on]);

  return (
    <button type="button" className="mc-guide" aria-pressed={on} onClick={() => setOn((v) => !v)}>
      <Music size={16} aria-hidden="true" /> {on ? 'Calm sound on' : 'Calm sound off'}
    </button>
  );
}
