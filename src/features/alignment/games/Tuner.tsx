import { useRef, useState } from 'react';
import { Field, Screen, type GameProps } from '../kit';
import { Better } from '../Better';
import { useAi } from '../better';
import { Upright } from '../Upright';
import { OPTIMISM, emotion, shortEmotion, wordCount } from '../scale';

/** One thought, one notch. The dial never leaps. */
export function Tuner({ level, safe, onRelief, onFinish }: GameProps) {
  const [now, setNow] = useState(level);
  const [used, setUsed] = useState<string[]>([]);
  const [thought, setThought] = useState('');
  /** What they typed themselves; `thought` may be a borrowed line. */
  const [own, setOwn] = useState('');
  const [nudge, setNudge] = useState<string | null>(null);
  const [ai, setAi] = useAi();
  /** Where a borrowed thought tends to lean, shown on the graph. */
  const [reach, setReach] = useState<number>();
  /** The lightest they have been, so sliding up and down again is not two victories. */
  const best = useRef(level);
  const graph = useRef<HTMLDivElement>(null);
  const settle = (to: number) => { if (to < best.current) { best.current = to; onRelief(); } };
  const clear = now <= OPTIMISM;

  const up = () => {
    if (wordCount(thought) < 2) { setNudge('Borrow one below, or write whatever comes.'); return; }
    if (!safe(thought)) return;
    setUsed([...used, thought.trim()]); setThought(''); setNudge(null); setNow(now - 1); settle(now - 1); setReach(undefined);
    graph.current?.scrollIntoView({ block: 'nearest' });
  };
  const other = () => { if (thought.trim()) setUsed([...used, thought.trim()]); setThought(''); setNudge(null); };
  const done = () => onFinish(now === level ? 'You read the gauge. That’s useful on its own.' : `From ${shortEmotion(level)} to ${shortEmotion(now)}, one notch at a time.`, now);
  return (
    <Screen title={clear ? 'A clear signal.' : 'Where you are now.'} lead={clear ? 'Nothing to tune. Enjoy the music.' : 'A better-feeling thought takes you up. Drag the slider, or tap a word.'}>
      <div ref={graph} className="ag-upright-top">
        <p className="ag-dial-name" role="status"><b>{emotion(now)}</b>{now !== level && <span>{now < level ? 'Up' : 'Down'} from {shortEmotion(level).toLowerCase()}</span>}</p>
        <Upright level={now} from={level} reach={reach} onChange={setNow} onSettle={settle} />
      </div>
      {!clear && <>
        <Field label="One slightly better-feeling thought" value={thought} onChange={(t) => { setThought(t); setOwn(t); setReach(undefined); }} nudge={nudge} onEnter={up} />
        <div className="ag-actions"><button type="button" className="ag-main" onClick={up}>That helps, one notch up</button>
          {thought.trim() && <button type="button" className="ag-soft" onClick={other}>No, try another</button>}</div>
        <Better level={now} thought={own} skip={used} chosen={thought} ai={ai} onAi={setAi} safe={safe} onPick={(t) => { setThought(t.text); setReach(t.level); setNudge(null); }} />
      </>}
      <button type="button" className={clear ? 'ag-main' : 'ag-soft'} onClick={done}>{clear ? 'Finish' : 'Leave the dial here'}</button>
    </Screen>
  );
}
