import type { CSSProperties } from 'react';
import { ALSO, EMOTIONS, LOWEST, emotion, shortEmotion, warmth } from './scale';

/** One small sun. Lighter feelings have more rays and a wider smile; heavy ones rest behind a cloud. */
function LittleSun({ level }: { level: number }) {
  const warm = warmth(level);
  const rays = level <= 16 ? Math.round(5 + warm * 9) : 0;
  const smile = (warm - 0.42) * 13;
  return (
    <svg className="ag-little" viewBox="-32 -32 64 64" aria-hidden="true">
      <g className="ag-rays">
        {Array.from({ length: rays }, (_, i) => <path key={i} transform={`rotate(${(i * 360) / rays})`} d={`M0-20V${-22 - warm * 8}`} />)}
      </g>
      <circle r="16" />
      {level > 12 ? <path className="ag-face" d="M-8-3q2.5 2.5 5 0M3-3q2.5 2.5 5 0" /> : <path className="ag-face" d="M-5.5-4v1.5M5.5-4v1.5" strokeWidth="3.4" />}
      <path className="ag-face" d={`M-6 ${5 - smile / 4}Q0 ${5 + smile} 6 ${5 - smile / 4}`} />
      {level > 13 && <path className="ag-veil" d="M-24 24q-6-11 6-12 4-9 14-4 10-6 14 4 13 0 9 12Z" transform={`translate(0 ${(LOWEST - level) * 0.8 - 1})`} />}
    </svg>
  );
}

/** All 22 feelings in one sky: starlight at the bottom, full sun at the top. */
export function FeelingSky({ level, onChange }: { level: number | null; onChange: (level: number) => void }) {
  return (
    <div className="ag-heaven" role="group" aria-label="All 22 feelings, lightest first">
      <span className="ag-bigsun" aria-hidden="true" />
      <span className="ag-stars" aria-hidden="true" />
      {EMOTIONS.map((name, i) => {
        const at = i + 1;
        const short = shortEmotion(at);
        const rest = emotion(at).slice(short.length).replace(/^\s*[/,]\s*/, '');
        return (
          <button key={name} type="button" aria-pressed={level === at} aria-label={`${at}, ${name}${ALSO[at] ? `, also ${ALSO[at]}` : ''}`} className={at > 12 ? 'is-night' : undefined}
            style={{ '--sun': `color-mix(in oklab, #ffc53d ${Math.round(warmth(at) * 100)}%, #b9b4dc)`, '--i': at } as CSSProperties} onClick={() => onChange(at)}>
            <LittleSun level={at} />
            <span><b>{short}</b>{rest && <small>{rest}</small>}{ALSO[at] && <i className="ag-tag">{ALSO[at]}</i>}</span>
          </button>
        );
      })}
    </div>
  );
}
