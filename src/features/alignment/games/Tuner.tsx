import { useState } from 'react';
import { Field, Screen, type GameProps } from '../kit';
import { LADDER_THOUGHTS, LOWEST, OPTIMISM, emotion, shortEmotion, warmth, wordCount } from '../scale';

/** One thought, one notch. The dial never leaps. */
export function Tuner({ level, safe, onRelief, onFinish }: GameProps) {
  const [now, setNow] = useState(level);
  const [used, setUsed] = useState<string[]>([]);
  const [thought, setThought] = useState('');
  const [nudge, setNudge] = useState<string | null>(null);
  const clear = now <= OPTIMISM;
  const near = LADDER_THOUGHTS.filter((t) => t.level < now && !used.includes(t.text)).slice(0, 3);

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
        <Field label="One slightly better-feeling thought" value={thought} onChange={setThought} nudge={nudge} onEnter={up} />
        <div className="ag-chips is-long" role="group" aria-label="Thoughts to borrow">{near.map((t) => <button key={t.text} type="button" aria-pressed={thought === t.text} onClick={() => { setThought(t.text); setNudge(null); }}>{t.text}</button>)}</div>
        <div className="ag-actions"><button type="button" className="ag-main" onClick={up}>That helps, one notch up</button>
          {thought.trim() && <button type="button" className="ag-soft" onClick={other}>No, try another</button>}</div>
      </>}
      <button type="button" className={clear ? 'ag-main' : 'ag-soft'} onClick={done}>{clear ? 'Finish' : 'Leave the dial here'}</button>
    </Screen>
  );
}
