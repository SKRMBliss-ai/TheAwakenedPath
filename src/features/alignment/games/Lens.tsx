import { useState } from 'react';
import { Coach } from '../Coach';
import { Field, Screen, Sun, type GameProps } from '../kit';
import { wordCount } from '../scale';
import { keepSession } from '../store';

const STARTS = ['I’d love it if ', 'I like it when ', 'It would feel so good to '];

/** From watching what is to picturing what they'd prefer. Only the preference is saved. */
export function Lens({ gym, safe, onInfo, onRelief, onFinish }: GameProps) {
  const [step, setStep] = useState<'is' | 'prefer' | 'see'>('is');
  const [is, setIs] = useState('');
  const [prefer, setPrefer] = useState('');
  const [nudge, setNudge] = useState<string | null>(null);
  const turn = () => {
    if (!is.trim()) { setNudge('A few words are enough.'); return; }
    if (!safe(is)) return;
    setNudge(null); setStep('prefer');
  };
  const look = () => {
    if (wordCount(prefer) < 3) { setNudge('What would you rather be looking at?'); return; }
    if (!safe(prefer)) return;
    keepSession(gym, 'lens', prefer.trim(), []);
    setNudge(null); setStep('see');
  };
  if (step === 'is') {
    return (
      <Screen title="What don’t you like right now?" lead="Step 1 of 2. Something you’ve been noticing or grumbling about. This part isn’t saved.">
        <Field label="What is" rows={2} max={300} value={is} onChange={setIs} nudge={nudge} onEnter={turn} placeholder="The kitchen is a mess again" />
        <button type="button" className="ag-main" onClick={turn}>Turn the lens</button>
      </Screen>
    );
  }
  if (step === 'prefer') {
    return (
      <Screen title="And what would you prefer?" lead="Step 2 of 2. Say what you’d like to see there. It doesn’t have to be true yet.">
        <p className="ag-was">{is.trim()}</p>
        <Field label="What I prefer" rows={3} max={300} value={prefer} onChange={setPrefer} nudge={nudge} onEnter={look} />
        {!prefer.trim() && <div className="ag-chips" role="group" aria-label="Ways to begin">{STARTS.map((s) => <button key={s} type="button" onClick={() => setPrefer(s)}>{s.trim()}…</button>)}</div>}
        <Coach text={prefer} onChange={setPrefer} onInfo={onInfo} />
        <button type="button" className="ag-main" onClick={look}>Look at that instead</button>
      </Screen>
    );
  }
  return (
    <Screen title="Now look at what you prefer." lead="Read it slowly and picture it. Finish whenever you like.">
      <Sun warm={0.9} /><p className="ag-scene">{prefer.trim()}</p>
      <div className="ag-actions"><button type="button" className="ag-main" onClick={() => { onRelief(); onFinish('You turned from what is to what you prefer.'); }}>That feels lighter</button>
        <button type="button" className="ag-soft" onClick={() => onFinish('You looked, and that’s plenty for now.', undefined, 'same')}>About the same</button></div>
    </Screen>
  );
}
