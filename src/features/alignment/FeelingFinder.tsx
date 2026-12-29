import { useState } from 'react';
import { Dawn, Slide } from './Dawn';
import { InfoButton } from './GameGuide';
import { ALSO, LOWEST, emotion, shortEmotion } from './scale';

/** The thumb waits in the middle, leaning neither way. */
const START = 11;

/**
 * The check-in: one slide from powerless to powerful. The sun rises, the clouds part and the words change under the
 * thumb, until one feels true. Nothing is typed and only the level is kept.
 */
export function FeelingFinder({ onFound, onSkip, onSupport, onInfo }: { onFound: (level: number) => void; onSkip: () => void; onSupport: () => void; onInfo: () => void }) {
  const [level, setLevel] = useState(START);
  const [touched, setTouched] = useState(false);

  const set = (to: number) => { setLevel(to); setTouched(true); };
  const name = shortEmotion(level);
  const rest = emotion(level).slice(name.length).replace(/^\s*[/,]\s*/, '');

  return (
    <div className="ag-find" role="group" aria-labelledby="ag-find-q">
      <div className="ag-find-head"><h2 id="ag-find-q" className="ag-title">Do I feel powerful, or powerless?</h2><InfoButton game="tuner" onClick={onInfo} /></div>
      <p className="ag-lead">Think of what’s on your mind, then slide until it feels like you.</p>

      <Dawn level={level}>
        <p className="ag-word" role="status">
          {touched ? <><b>{name}</b><span>{ALSO[level] && <i className="ag-tag">{ALSO[level]}</i>} {rest || `${level} of ${LOWEST}`}</span></> : <><b>Slide to find it</b><span>Left is heavier, right is lighter</span></>}
        </p>
        <Slide level={level} fresh={!touched} label="How you feel, from powerless to powerful" onChange={set} onTouch={() => setTouched(true)} />
      </Dawn>

      {touched && level >= 21 && <p className="ag-note">That’s a heavy place to be. The games ahead are gentle, and <button type="button" className="ag-inline" onClick={onSupport}>a real person is there too</button>.</p>}
      <button type="button" className="ag-main" disabled={!touched} onClick={() => onFound(level)}>This is me</button>
      <button type="button" className="ag-link" onClick={onSkip}>Show me all 22 feelings</button>
    </div>
  );
}
