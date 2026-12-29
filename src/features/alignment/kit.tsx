import type { Evidence } from './evidence';
import { useId, type CSSProperties, type ReactNode } from 'react';
import type { Gym } from './store';
import type { GameId } from './scale';
import { clock } from './time';

export interface GameProps {
  gym: Gym;
  level: number;
  /** True while the relief check is on top: timers wait. */
  paused: boolean;
  /** Every typed sentence goes through this first. False means the support screen has opened. */
  safe: (text: string) => boolean;
  /** Keep the relief check from landing in the middle of a quiet minute. */
  onQuiet: (quiet: boolean) => void;
  onRelief: () => void;
  onFinish: (summary: string, landedAt?: number, feeling?: 'same') => void;
  /** The entry to open with, when one practice leads into another. */
  seed?: string;
  /** `landedAt` is how they feel now, when the game has moved them. */
  onNext: (game: GameId, seed?: string, landedAt?: number) => void;
  onInfo: (id: 'coach') => void;
  /** For a game that asks about relief itself: the answer was "worse". */
  onWorse: () => void;
}

export function Screen({ title, lead, children }: { title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <div className="ag-screen">
      <h2 className="ag-title">{title}</h2>
      {lead && <p className="ag-lead">{lead}</p>}
      {children}
    </div>
  );
}

export function Field({ label, value, onChange, placeholder, nudge, rows = 2, max = 240, prefix, onEnter }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
  /** A kind note under the box, in place of an error. */
  nudge?: string | null; rows?: number; max?: number; prefix?: string; onEnter?: () => void;
}) {
  const id = useId();
  return (
    <div className="ag-field">
      <label htmlFor={id}>{label}</label>
      <div className="ag-box">
        {prefix && <span className="ag-prefix" aria-hidden="true">{prefix}</span>}
        <textarea id={id} rows={rows} maxLength={max} value={value} placeholder={placeholder}
          aria-describedby={nudge ? `${id}-n` : undefined}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (onEnter && e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onEnter(); } }} />
      </div>
      <p id={`${id}-n`} className="ag-nudge" role="status">{nudge}</p>
    </div>
  );
}

/** A soft timer: it says when a game is long enough, and never cuts anyone off. */
export function SoftTimer({ seconds, of, over }: { seconds: number; of: number; over: string }) {
  return <p className="ag-timer">{seconds < of ? `${clock(of - seconds)} to play with` : over}</p>;
}

export function Sun({ warm, small }: { warm: number; small?: boolean }) {
  return (
    <div className={`ag-sky${small ? ' is-small' : ''}`} style={{ '--ag-warm': `${Math.round(warm * 100)}%`, '--ag-rise': warm } as CSSProperties} aria-hidden="true">
      <span className="ag-sun" /><span className="ag-hill ag-hill-back" /><span className="ag-hill" />
    </div>
  );
}

/** Why it works, in the books' own words. */
export function Behind({ of }: { of: Evidence }) {
  return (
    <figure className="ag-behind">
      <figcaption>Behind the Scenes</figcaption>
      <blockquote>“{of.quote}”</blockquote>
      <p>Abraham-Hicks · {of.from}</p>
    </figure>
  );
}
