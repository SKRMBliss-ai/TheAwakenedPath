import { useState } from 'react';
import { Field, Screen, type GameProps } from '../kit';
import { Better } from '../Better';
import { useAi } from '../better';
import { LOWEST, OPTIMISM, emotion, shortEmotion, warmth, wordCount } from '../scale';

/** One thought, one notch. The dial never leaps. */
export function Tuner({ level, safe, onRelief, onFinish }: GameProps) {
  const [now, setNow] = useState(level);
  const [used, setUsed] = useState<string[]>([]);
  const [thought, setThought] = useState('');
  /** What they typed themselves; `thought` may be a borrowed line. */
  const [own, setOwn] = useState('');
  const [nudge, setNudge] = useState<string | null>(null);
  const [ai, setAi] = useAi();
  const clear = now <= OPTIMISM;

  const up = () => {
    if (wordCount(thought) < 2) { setNudge('Borrow one below, or write whatever comes.'); return; }
    if (!safe(thought)) return;
    setUsed([...used, thought.trim()]); setThought(''); setNudge(null); setNow(now - 1); onRelief();
  };
  const other = () => { if (thought.trim()) setUsed([...used, thought.trim()]); setThought(''); setNudge(null); };
  const done = () => onFinish(now === level ? 'You read the gauge. That’s useful on its own.' : `From ${shortEmotion(level)} to ${shortEmotion(now)}, one notch at a time.`, now);
  return (
    <Screen title={clear ? 'A clear signal.' : 'Where the needle is now.'} lead={clear ? 'Nothing to tune. Enjoy the music.' : 'It’s only a gauge. It isn’t a mark against you.'}>
      <div className="ag-dial" role="img" aria-label={`${emotion(now)}, ${now} of ${LOWEST}`}>
        <div>{Array.from({ length: LOWEST }, (_, i) => <i key={i} className={LOWEST - i === now ? 'is-on' : undefined} />)}</div>
        <span style={{ left: `${warmth(now) * 100}%` }} />
      </div>
      <p className="ag-dial-name"><b>{emotion(now)}</b></p>
      {!clear && <>
        <Field label="One slightly better-feeling thought" value={thought} onChange={(t) => { setThought(t); setOwn(t); }} nudge={nudge} onEnter={up} />
        <div className="ag-actions"><button type="button" className="ag-main" onClick={up}>That helps, one notch up</button>
          {thought.trim() && <button type="button" className="ag-soft" onClick={other}>No, try another</button>}</div>
        <Better level={now} thought={own} skip={used} chosen={thought} ai={ai} onAi={setAi} safe={safe} onPick={(t) => { setThought(t.text); setNudge(null); }} />
      </>}
      <button type="button" className={clear ? 'ag-main' : 'ag-soft'} onClick={done}>{clear ? 'Finish' : 'Leave the dial here'}</button>
    </Screen>
  );
}
