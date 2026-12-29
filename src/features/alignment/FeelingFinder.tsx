import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LOWEST, emotion, shortEmotion, warmth } from './scale';

/** The thumb waits in the middle, leaning neither way. */
const START = 11;

/**
 * For someone who can't name the feeling yet: one slide from powerless to
 * powerful. The sun rises, the clouds part and the words change under the
 * thumb, until one feels true. Nothing is typed and only the level is kept.
 */
export function FeelingFinder({ onFound, onSkip, onSupport }: { onFound: (level: number) => void; onSkip: () => void; onSupport: () => void }) {
  const [level, setLevel] = useState(START);
  const [touched, setTouched] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'start' }); }, []);

  const set = (to: number) => { setLevel(Math.min(LOWEST, Math.max(1, to))); setTouched(true); };
  const w = warmth(level);
  const name = shortEmotion(level);
  const rest = emotion(level).slice(name.length).replace(/^\s*[/,]\s*/, '');

  return (
    <div className="ag-find" ref={top} tabIndex={-1} role="group" aria-labelledby="ag-find-q" style={{ '--w': w } as CSSProperties}>
      <h2 id="ag-find-q" className="ag-title">Do I feel powerful, or powerless?</h2>
      <p className="ag-lead">Think of what’s on your mind, then slide until it feels like you.</p>

      <div className="ag-dawnbox">
        <Sky warm={w} />
        <div className="ag-dawnbox-in">
          <p className="ag-word" role="status">
            {touched ? <><b>{name}</b><span>{rest || `${level} of ${LOWEST}`}</span></> : <><b>Slide to find it</b><span>Left is heavier, right is lighter</span></>}
          </p>
          <input type="range" className={`ag-slide${touched ? '' : ' is-new'}`} min={1} max={LOWEST} step={1} value={LOWEST + 1 - level}
            aria-label="How you feel, from powerless to powerful" aria-valuetext={`${emotion(level)}, ${level} of ${LOWEST}`}
            onChange={(e) => set(LOWEST + 1 - Number(e.target.value))} onPointerDown={() => setTouched(true)} />
          <div className="ag-poles" aria-hidden="true"><span>Powerless</span><span>Powerful</span></div>
          {/* One word at a time, for fingers that find the slider fiddly. */}
          <div className="ag-nudges">
            <button type="button" disabled={level === LOWEST} onClick={() => set(level + 1)} aria-label={level === LOWEST ? 'Nothing heavier' : `A little heavier: ${shortEmotion(level + 1)}`}>
              <ChevronLeft size={20} aria-hidden="true" /><span>{level === LOWEST ? '' : shortEmotion(level + 1)}</span></button>
            <button type="button" disabled={level === 1} onClick={() => set(level - 1)} aria-label={level === 1 ? 'Nothing lighter' : `A little lighter: ${shortEmotion(level - 1)}`}>
              <span>{level === 1 ? '' : shortEmotion(level - 1)}</span><ChevronRight size={20} aria-hidden="true" /></button>
          </div>
        </div>
      </div>

      {touched && level >= 21 && <p className="ag-note">That’s a heavy place to be. The games ahead are gentle, and <button type="button" className="ag-inline" onClick={onSupport}>a real person is there too</button>.</p>}
      <button type="button" className="ag-main" disabled={!touched} onClick={() => onFound(level)}>This is me</button>
      <button type="button" className="ag-link" onClick={onSkip}>Show me all 22 feelings</button>
    </div>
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
