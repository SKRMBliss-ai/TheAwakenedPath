import { useId } from 'react';

/**
 * Course artwork: ten concentric rings, one per Phase 1 exercise, with an
 * outer dashed ring for Phase 2. For a member the rings light up as exercises
 * are completed; the current one glows softly. Pure SVG, no image to load.
 */
export function Artwork({ done = 0, current = -1, phase2Open = false }: { done?: number; current?: number; phase2Open?: boolean }) {
  const gid = useId().replace(/:/g, '');
  const rings = Array.from({ length: 10 }, (_, i) => ({ r: 34 + i * 15.5, i }));
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label="Ten concentric rings, one for each Phase 1 exercise" style={{ width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id={`${gid}c`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d9d0ff" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#8175e6" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#8175e6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${gid}g`} cx="50%" cy="50%" r="50%">
          <stop offset="60%" stopColor="#8175e6" stopOpacity="0" />
          <stop offset="100%" stopColor="#8175e6" stopOpacity="0.2" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="196" fill={`url(#${gid}g)`} />
      <circle cx="200" cy="200" r="196" fill="none" stroke="#dcc9a8" strokeOpacity={phase2Open ? 0.7 : 0.28} strokeWidth="1.2" strokeDasharray="2 7" strokeLinecap="round" />
      {rings.map(({ r, i }) => {
        const on = i < done;
        const isCurrent = i === current;
        return (
          <circle
            key={i} cx="200" cy="200" r={r} fill="none"
            stroke={on ? '#b9acff' : isCurrent ? '#dcc9a8' : '#b0a6ff'}
            strokeOpacity={on ? 0.9 : isCurrent ? 0.95 : 0.2}
            strokeWidth={on ? 2 : isCurrent ? 2.2 : 1.2}
          >
            {isCurrent && <animate attributeName="stroke-opacity" values="0.95;0.4;0.95" dur="4s" repeatCount="indefinite" />}
          </circle>
        );
      })}
      <circle cx="200" cy="200" r="30" fill={`url(#${gid}c)`} />
      <circle cx="200" cy="200" r="3.5" fill="#fff" fillOpacity="0.9" />
    </svg>
  );
}
