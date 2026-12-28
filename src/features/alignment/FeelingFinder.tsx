import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Screen } from './kit';
import { LittleSun } from './FeelingSky';
import { LOWEST, emotion, narrow, shortEmotion, warmth, type Lean, type Span } from './scale';

const nameOf = (level: number) => (level === LOWEST ? 'Powerlessness' : shortEmotion(level));
/** Few enough words left to simply point at one. */
const FEW = 3;

/**
 * For someone who can't name the feeling yet: powerful or powerless, then the
 * same question over a shorter and shorter stretch of the scale. Nothing is
 * typed and nothing is kept; it only hands back a level.
 */
export function FeelingFinder({ onFound, onSkip }: { onFound: (level: number) => void; onSkip: () => void }) {
  const [spans, setSpans] = useState<Span[]>([[1, LOWEST]]);
  /** The end they leaned to last, so the next question starts from it. */
  const [leaned, setLeaned] = useState<Lean[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const [light, heavy] = spans[spans.length - 1];
  const first = spans.length === 1;
  const few = heavy - light <= FEW;
  // Each answer swaps the question: say so to a screen reader, and keep it in view.
  useEffect(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'nearest' }); }, [spans.length]);

  const lean = (to: Lean) => { setSpans([...spans, narrow([light, heavy], to)]); setLeaned([...leaned, to]); };
  const back = () => { if (first) { onSkip(); return; } setSpans(spans.slice(0, -1)); setLeaned(leaned.slice(0, -1)); };

  const pair = leaned[leaned.length - 1] === 'light' ? [light, heavy] : [heavy, light];
  const title = few ? 'Which word fits best?'
    : first ? 'Do I feel powerful, or do I feel powerless?'
      : `Does it feel more like ${nameOf(pair[0]).toLowerCase()} or ${nameOf(pair[1]).toLowerCase()}?`;
  const lead = few ? 'You’ve narrowed it right down. Say each one to yourself and notice which rings true.'
    : first ? 'Bring to mind whatever is bothering you. It may not be exactly either one. Which way are you leaning?'
      : 'Closer is close enough. There’s no right or wrong way to do this.';
  return (
    <div className="ag-find" ref={top} tabIndex={-1} role="group" aria-label={title}>
      <Screen title={title} lead={lead}>
        <div className="ag-stretch" aria-hidden="true">
          {Array.from({ length: LOWEST }, (_, i) => <i key={i} className={i + 1 >= light && i + 1 <= heavy ? 'is-in' : undefined} style={sunOf(i + 1)} />)}
        </div>
        {few
          ? <div className="ag-words">{Array.from({ length: heavy - light + 1 }, (_, i) => light + i).map((l) => (
            <button key={l} type="button" style={sunOf(l)} onClick={() => onFound(l)}><LittleSun level={l} />{emotion(l)}</button>))}</div>
          : <>
            <div className="ag-ends">
              <button type="button" style={sunOf(light)} onClick={() => lean('light')}><LittleSun level={light} />{first ? 'Powerful' : nameOf(light)}</button>
              <button type="button" style={sunOf(heavy)} onClick={() => lean('heavy')}><LittleSun level={heavy} />{first ? 'Powerless' : nameOf(heavy)}</button>
            </div>
            {!first && <button type="button" className="ag-soft" onClick={() => lean('between')}>Somewhere in between</button>}
          </>}
        <div className="ag-actions">
          {!first && <button type="button" className="ag-link" onClick={back}>Back one question</button>}
          <button type="button" className="ag-link" onClick={onSkip}>Show me all 22 feelings</button>
        </div>
      </Screen>
    </div>
  );
}

const sunOf = (level: number) => ({ '--sun': `color-mix(in oklab, #ffc53d ${Math.round(warmth(level) * 100)}%, #b9b4dc)` }) as CSSProperties;
