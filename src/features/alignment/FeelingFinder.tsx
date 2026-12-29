import { useState } from 'react';
import { InfoButton } from './GameGuide';
import { Ladder } from './Ladder';
import { LOWEST, shortEmotion } from './scale';

/** The check-in: the whole ladder, powerful at the top and powerless at the bottom. Nothing is typed and only the level is kept. */
export function FeelingFinder({ onFound, onSupport, onInfo }: { onFound: (level: number) => void; onSupport: () => void; onInfo: () => void }) {
  const [level, setLevel] = useState<number | null>(null);
  return (
    <div className="ag-find" role="group" aria-labelledby="ag-find-q">
      <div className="ag-find-head"><h2 id="ag-find-q" className="ag-title">Do I feel powerful, or powerless?</h2><InfoButton game="tuner" onClick={onInfo} /></div>
      <p className="ag-lead">Think of what’s on your mind, then tap the rung that feels like you. There’s no wrong place to start.</p>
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
