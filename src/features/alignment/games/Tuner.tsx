import { useRef, useState } from 'react';
import { Field, Screen, type GameProps } from '../kit';
import { Better } from '../Better';
import { useAi } from '../better';
import { Ladder } from '../Ladder';
import { OPTIMISM, shortEmotion, wordCount } from '../scale';

/** One thought, one rung. The climb never leaps. */
export function Tuner({ level, safe, onRelief, onFinish }: GameProps) {
  const [now, setNow] = useState(level);
  const [used, setUsed] = useState<string[]>([]);
  const [thought, setThought] = useState('');
  /** What they typed themselves; `thought` may be a borrowed line. */
  const [own, setOwn] = useState('');
  const [nudge, setNudge] = useState<string | null>(null);
  const [ai, setAi] = useAi();
  /** Where a borrowed thought tends to lean, shown on the ladder. */
  const [reach, setReach] = useState<number>();
  /** The lightest they have been, so going up and down again is not two victories. */
  const best = useRef(level);
  const settle = (to: number) => { if (to < best.current) { best.current = to; onRelief(); } };
  const clear = now <= OPTIMISM;

  const up = () => {
    if (wordCount(thought) < 2) { setNudge('Borrow one below, or write whatever comes.'); return; }
    if (!safe(thought)) return;
    setUsed([...used, thought.trim()]); setThought(''); setNudge(null); setNow(now - 1); settle(now - 1); setReach(undefined);
  };
  const other = () => { if (thought.trim()) setUsed([...used, thought.trim()]); setThought(''); setNudge(null); };
  const done = () => onFinish(now === level ? 'You read the gauge. That’s useful on its own.' : `From ${shortEmotion(level)} to ${shortEmotion(now)}, one level at a time.`, now);
  return (
    <Screen title={clear ? 'A clear signal.' : 'Where you are now.'} lead={clear ? 'Nothing to tune. Enjoy the music.' : 'A better-feeling thought takes you up. Tap any level that feels truer.'}>
      <Ladder level={now} from={level} reach={reach} onPick={(to) => { setNow(to); settle(to); setReach(undefined); }}>
        {clear ? <button type="button" className="ag-main" onClick={done}>Finish</button> : <>
        <Field label="One slightly better-feeling thought" value={thought} onChange={(t) => { setThought(t); setOwn(t); setReach(undefined); }} nudge={nudge} onEnter={up} />
        <div className="ag-actions"><button type="button" className="ag-main" onClick={up}>That helps, one level up</button>
          {thought.trim() && <button type="button" className="ag-soft" onClick={other}>No, try another</button>}</div>
        <Better level={now} thought={own} skip={used} chosen={thought} ai={ai} onAi={setAi} safe={safe} onPick={(t) => { setThought(t.text); setReach(t.level); setNudge(null); }} />
      </>}
      </Ladder>
      {!clear && <button type="button" className="ag-soft" onClick={done}>Stay on this level</button>}
    </Screen>
  );
}
