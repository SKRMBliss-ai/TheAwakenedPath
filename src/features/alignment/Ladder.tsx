import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { LEVELS, rungIn, still, useClimber } from './climb';
import { rungColour, rungName } from './rungs';
import { ALSO } from './scale';

export const SunFace = () => (
  <svg viewBox="-30 -30 60 60"><g>{Array.from({ length: 10 }, (_, i) => <path key={i} transform={`rotate(${i * 36})`} d="M0-22V-27" />)}</g><circle r="18" /><path d="M-7-4v2M7-4v2M-7 5Q0 11 7 5" /></svg>
);

/**
 * The emotion scale, wherever the gym shows it: 22 rungs, lightest at the top. Tap a rung to stand on it.
 * `children` open just under that rung, so the next ones up stay in sight above.
 */
export function Ladder({ level, from, reach, onPick, children }: {
  level: number | null; from?: number;
  /** Where a borrowed thought leans. */
  reach?: number;
  onPick: (level: number) => void; children?: ReactNode;
}) {
  const list = useRef<HTMLOListElement>(null);
  const sun = useRef<HTMLElement>(null);
  useClimber(list, sun, level);
  useEffect(() => {
    // Without a panel nothing moves, and the rung is already under their finger.
    if (level === null || children === undefined) return;
    rungIn(list.current, level)?.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' });
    // Only a new rung moves the page, not new contents.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);
  return (
    <div className="ag-standing">
      <p className="ag-end">▲ Powerful</p>
      <ol ref={list} className="ag-ladder" aria-label="The ladder of feelings, lightest at the top">
        {LEVELS.flatMap((l) => {
          const here = l === level;
          return [
            <li key={l}>
              <button type="button" data-rung={l} style={rungColour(l)} aria-current={here ? 'step' : undefined} className={!here && l === reach ? 'is-aim' : undefined} onClick={() => onPick(l)}>
                <span>{l}</span><b>{rungName(l)}{ALSO[l] && <> <i className="ag-tag">{ALSO[l]}</i></>}</b>
                {here ? <small>You are here</small> : l === from ? <small>Started here</small> : l === reach ? <small>This thought leans here</small> : null}
              </button>
            </li>,
            here && children && <li key="panel" className="ag-reachbox">{children}</li>,
          ];
        })}
        <li key="sun" className="ag-climber" aria-hidden="true" hidden={level === null}><i ref={sun}><SunFace /></i></li>
      </ol>
      <p className="ag-end">▼ Powerless</p>
    </div>
  );
}

/**
 * How far a thought climbs, drawn instead of counted: a dot where they stand, the rungs it covers, and the sun on the
 * one it reaches. `span` is the longest climb on show, so ladders side by side can be compared.
 */
export function MiniLadder({ from, to, span }: { from: number; to: number; span: number }) {
  const climb = from - to;
  const rungs = Math.max(span, climb, 3);
  /** Room for the sun to stand clear of the dot, unless the climb is a long one. */
  const gap = rungs > 6 ? 10 : 15;
  const tall = rungs * gap + 24;
  const y = (n: number) => tall - 9 - n * gap;
  return (
    <span className="ag-mini">
      <span className="sr-only">{climb === 1 ? 'One level up. ' : `${climb} levels up. `}</span>
      <svg viewBox={`0 0 44 ${tall}`} width="44" height={tall} aria-hidden="true">
        <path className="ag-mini-rail" d={`M9 4V${tall - 2}M35 4V${tall - 2}`} />
        {Array.from({ length: rungs + 1 }, (_, n) => <path key={n} className={n <= climb ? 'is-climbed' : undefined} d={`M9 ${y(n)}H35`} />)}
        <circle className="ag-mini-from" cx="22" cy={y(0)} r="4.5" />
        <g className="ag-mini-sun" style={{ '--climb': `${climb * gap}px` } as CSSProperties}><circle cx="22" cy={y(climb)} r="8" /></g>
      </svg>
    </span>
  );
}
