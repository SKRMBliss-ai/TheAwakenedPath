import { useRef, useState } from 'react';
import { rungIn, still } from './climb';
import { Info } from 'lucide-react';
import { CheckInGuide } from './GameGuide';
import { Ladder } from './Ladder';
import { LOWEST, shortEmotion } from './scale';

/** Three places to look on a tall ladder, and the rung each one brings to the middle. */
const AREAS: [string, number][] = [['Good', 3], ['In between', 10], ['Heavy', 18]];

/** The check-in: the whole ladder, powerful at the top and powerless at the bottom. Nothing is typed and only the level is kept. */
export function FeelingFinder({ onFound, onSupport }: { onFound: (level: number) => void; onSupport: () => void }) {
  const [level, setLevel] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [help, setHelp] = useState(false);
  return (
    <div ref={box} className="ag-find" role="group" aria-labelledby="ag-find-q">
      <h2 id="ag-find-q" className="ag-title">Do I feel powerful, or powerless?</h2>
      <div className="ag-find-head"><p className="ag-lead">Start where you honestly are. That’s where relief begins.</p>
        <button type="button" className="ag-info" aria-label="How to choose your level" aria-haspopup="dialog" onClick={() => setHelp(true)}><Info size={22} strokeWidth={1.8} aria-hidden="true" /></button></div>
      {help && <CheckInGuide onClose={() => setHelp(false)} />}
      <div className="ag-jump" role="group" aria-label="Go to a part of the ladder">{AREAS.map(([name, l]) => (
        <button key={name} type="button" onClick={() => rungIn(box.current, l)?.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' })}>{name}</button>))}</div>
      <Ladder level={level} onPick={setLevel} />
      {level !== null && level >= 21 && <p className="ag-note" ref={(el) => el?.scrollIntoView({ block: 'nearest' })}>That’s a heavy place to be. The games ahead are gentle, and <button type="button" className="ag-inline" onClick={onSupport}>a real person is there too</button>.</p>}
      {/* Stays in reach wherever they are on the ladder. */}
      {level !== null && (
        <div className="ag-chosen">
          <p role="status"><b>{shortEmotion(level)}</b>{level} of {LOWEST}</p>
          <button type="button" className="ag-main" onClick={() => onFound(level)}>This is me</button>
        </div>
      )}
    </div>
  );
}
