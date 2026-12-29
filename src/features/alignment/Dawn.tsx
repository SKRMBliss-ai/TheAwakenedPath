import type { CSSProperties, ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ALSO, LOWEST, emotion, shortEmotion, warmth } from './scale';

/** The sky over a card. It follows `level`: night at the heavy end, morning at the light one. */
export function Dawn({ level, small, children }: { level: number; small?: boolean; children: ReactNode }) {
  const w = warmth(level);
  return (
    <div className={`ag-dawnbox${small ? ' is-small' : ''}`} style={{ '--w': w } as CSSProperties}>
      <Sky warm={w} />
      <div className="ag-dawnbox-in">{children}</div>
    </div>
  );
}

const at = (level: number) => ({ '--at': warmth(level) }) as CSSProperties;

/** The spectrum, with where they were, the way they have come, and how far a thought might reach. */
export function Track({ level, from, reach, children }: { level: number; from?: number; reach?: number; children?: ReactNode }) {
  const a = warmth(level), b = from === undefined ? a : warmth(from);
  return (
    <div className="ag-track">
      {a !== b && <i className={`ag-trail${a < b ? ' is-back' : ''}`} style={{ '--at': Math.min(a, b), '--long': Math.abs(a - b) } as CSSProperties} aria-hidden="true" />}
      {from !== undefined && <i className="ag-startdot" style={at(from)} aria-hidden="true" />}
      {reach !== undefined && <i className="ag-reach" style={at(reach)} aria-hidden="true" />}
      {children ?? <i className="ag-here" style={at(level)} aria-hidden="true" />}
    </div>
  );
}

/** The slider itself, with a button either side to move one feeling at a time. */
export function Slide({ level, from, reach, fresh, label, onChange, onTouch }: {
  level: number; from?: number; reach?: number;
  /** Not moved yet, so the thumb beckons. */
  fresh: boolean; label: string; onChange: (level: number) => void; onTouch?: () => void;
}) {
  return (
    <>
      <Track level={level} from={from} reach={reach}>
        <input type="range" className={`ag-slide${fresh ? ' is-new' : ''}`} min={1} max={LOWEST} step={1} value={LOWEST + 1 - level}
          aria-label={label} aria-valuetext={`${emotion(level)}${ALSO[level] ? `, also ${ALSO[level]}` : ''}, ${level} of ${LOWEST}`}
          onChange={(e) => onChange(LOWEST + 1 - Number(e.target.value))} onPointerDown={onTouch} />
      </Track>
      <div className="ag-poles" aria-hidden="true"><span>Powerless</span><span>Powerful</span></div>
      {/* One word at a time, for fingers that find the slider fiddly. */}
      <div className="ag-nudges">
        <button type="button" disabled={level === LOWEST} onClick={() => onChange(level + 1)} aria-label={level === LOWEST ? 'Nothing heavier' : `A little heavier: ${shortEmotion(level + 1)}`}>
          <ChevronLeft size={20} aria-hidden="true" /><span>{level === LOWEST ? '' : shortEmotion(level + 1)}</span></button>
        <button type="button" disabled={level === 1} onClick={() => onChange(level - 1)} aria-label={level === 1 ? 'Nothing lighter' : `A little lighter: ${shortEmotion(level - 1)}`}>
          <span>{level === 1 ? '' : shortEmotion(level - 1)}</span><ChevronRight size={20} aria-hidden="true" /></button>
      </div>
    </>
  );
}

/** Night to morning. Everything moves off the one number, `--w`, set above. */
function Sky({ warm }: { warm: number }) {
  const smile = (warm - 0.42) * 22;
  const eyes = warm < 0.45 ? 'M-15-6q4.5 4.5 9 0M6-6q4.5 4.5 9 0' : 'M-10.5-8v3M10.5-8v3';
  return (
    <div className="ag-dawn" aria-hidden="true">
      <i className="ag-dawn-dusk" /><i className="ag-dawn-day" /><i className="ag-dawn-stars" />
      <svg className="ag-orb-sun" viewBox="-60 -60 120 120">
        <g className="ag-sunrays">{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d={`M0-38V${-42 - warm * 16}`} />)}</g>
        <circle r="31" />
        <path className={`ag-sunface${warm < 0.45 ? '' : ' is-open'}`} d={eyes} />
        <path className="ag-sunface" d={`M-11 ${10 - smile / 4}Q0 ${10 + smile} 11 ${10 - smile / 4}`} />
      </svg>
      <i className="ag-cloud is-left" /><i className="ag-cloud is-right" />
      <i className="ag-dune is-far" /><i className="ag-dune is-near" />
    </div>
  );
}
