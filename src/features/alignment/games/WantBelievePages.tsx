import { useState } from 'react';
import { X } from 'lucide-react';
import { todayKey } from '../../practice-path/dailyRhythm';
import { WHY_NOT_HOW, isHowOrWhen, wordCount } from '../scale';
import { newId } from '../store';
import type { Example } from '../examples';
import { Sparks } from '../Sparks';
import { BELIEVE_SPARKS, WANT_SPARKS } from '../ideas';
import { Coach } from '../Coach';
import { Field, Screen, type GameProps } from '../kit';

const PAGES = 3;

/** One desire a page. Front: why I want it. Back: why I believe I will have it. */
export function WantBelievePages({ gym, safe, onFinish, onInfo }: GameProps) {
  const [desire, setDesire] = useState('');
  const [side, setSide] = useState<'top' | 'front' | 'back' | 'turned'>('top');
  const [want, setWant] = useState<string[]>([]);
  const [believe, setBelieve] = useState<string[]>([]);
  const [line, setLine] = useState('');
  const [nudge, setNudge] = useState<string | null>(null);
  /** The borrowed idea, while its words are still the ones at the top of the page. */
  const [spark, setSpark] = useState<Example | null>(null);
  const [written, setWritten] = useState(0);
  const front = side === 'front';
  const list = front ? want : believe;
  const ideas = (front ? (spark?.want === desire ? spark.because : []) : BELIEVE_SPARKS).filter((r) => !list.includes(r));

  const name = () => {
    if (!desire.trim()) { setNudge('One thing you’d love. It can be small.'); return; }
    if (!safe(desire)) return;
    setNudge(null); setSide('front');
  };
  const add = () => {
    if (wordCount(line) < 2) { setNudge('A few words will do.'); return; }
    if (isHowOrWhen(line)) { setNudge(front ? WHY_NOT_HOW : 'That one sounds like a doubt. What’s one small sign that it could happen?'); return; }
    if (!safe(line)) return;
    (front ? setWant : setBelieve)([...list, line.trim()]);
    setLine(''); setNudge(null);
  };
  const save = () => {
    const kept = gym.update((d) => ({ ...d, pages: [...d.pages, { id: newId(), day: todayKey(), desire: desire.trim(), want: [], believe: [] }] }));
    if (!kept) { setNudge('This device is out of room. Remove an older page and try again.'); return; }
    setWritten((n) => n + 1); setSide('turned');
  };
  const fresh = () => { setDesire(''); setSpark(null); setWant([]); setBelieve([]); setLine(''); setNudge(null); setSide('top'); };

  if (side === 'top') {
    return (
      <Screen title="What is one thing you want?" lead="Write it at the top. Next come your reasons for wanting it, then for believing it.">
        <Sparks items={WANT_SPARKS} ask="want" use="Put this at the top" onUse={(s) => { setDesire(s.value); setSpark(s.example ?? null); setNudge(null); }} />
        <Field label="At the top of this page" rows={1} max={120} value={desire} onChange={setDesire} placeholder="A home by the sea" nudge={nudge} onEnter={name} />
        <Coach text={desire} onChange={setDesire} onInfo={onInfo} />
        <button type="button" className="ag-main" onClick={name}>Start the front</button>
        {written === 0 && gym.data.pages.length > 0 && <details className="ag-all"><summary>Your earlier pages ({gym.data.pages.length})</summary>
          <ul className="ag-sheet">{[...gym.data.pages].reverse().map((p) => <li key={p.id}><p><b>{p.desire}</b></p>
            {p.want.length > 0 && <p>I want this: {p.want.join('; ')}</p>}{p.believe.length > 0 && <p>I believe I will have this: {p.believe.join('; ')}</p>}
            <button type="button" aria-label={`Remove page: ${p.desire}`} onClick={() => gym.update((d) => ({ ...d, pages: d.pages.filter((x) => x.id !== p.id) }))}><X size={18} /></button></li>)}</ul></details>}
      </Screen>
    );
  }
  if (side === 'turned') {
    return (
      <Screen title="Both sides, done." lead="Wanting it and expecting it, on one page.">
        <div className="ag-actions">
          <button type="button" className="ag-main" onClick={() => onFinish(`${written === 1 ? 'One page' : `${written} pages`}, front and back.`)}>That’s lovely, finish</button>
          {written < PAGES && <button type="button" className="ag-soft" onClick={fresh}>Another page</button>}
        </div>
      </Screen>
    );
  }
  return (
    <Screen title={desire} lead={front ? 'Front of the page: why you want it.' : 'Back of the page: why it could happen.'}>
      <div key={side} className="ag-page">
        <p className="ag-page-head">{front ? 'These are the reasons that I want this…' : 'These are the reasons that I believe that I will have this…'}</p>
        <ul>{list.map((r, i) => <li key={i}>{r}</li>)}</ul>
        <Field label={list.length ? 'Another reason' : 'One reason'} rows={1} max={200} value={line} onChange={setLine} nudge={nudge} onEnter={add}
          placeholder={front ? 'I sleep so well near water' : 'I’ve found good places before'} />
        {ideas.length > 0 && <div className="ag-chips" role="group" aria-label="Reasons to borrow">{ideas.map((r) => (
          <button key={r} type="button" onClick={() => { (front ? setWant : setBelieve)([...list, r]); setNudge(null); }}>{r}</button>))}</div>}
      </div>
      <div className="ag-actions">
        <button type="button" className={list.length >= 2 ? 'ag-soft' : 'ag-main'} onClick={add}>Add it</button>
        {list.length >= 2 && <button type="button" className="ag-main" onClick={() => { if (front) { setSide('back'); setLine(''); setNudge(null); } else save(); }}>{front ? 'Turn the page over' : 'Finish this page'}</button>}
      </div>
    </Screen>
  );
}
