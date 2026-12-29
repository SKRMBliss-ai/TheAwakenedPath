import { useEffect, useRef, useState } from 'react';
import { ALSO, CONTENTMENT, EMOTIONS, shortEmotion, wordCount, type LadderThought } from '../scale';
import { AiNote, Better } from '../Better';
import { useAi } from '../better';
import { Dawn, Slide, Track } from '../Dawn';
import { Field, Screen, type GameProps } from '../kit';

interface Rung { level: number; thought: string }

/** One thought at a time, each only a little lighter than the last. Any relief counts, and stopping is always fine. */
export function ReliefLadder({ level, safe, onRelief, onFinish }: GameProps) {
  const [step, setStep] = useState<'what' | 'reach' | 'land' | 'relief'>('what');
  const [bother, setBother] = useState('');
  const [start, setStart] = useState(level);
  const [climb, setClimb] = useState<Rung[]>([]);
  const [thought, setThought] = useState('');
  const [tried, setTried] = useState<string[]>([]);
  /** What they last typed themselves, kept between rungs so the ideas stay about it. */
  const [own, setOwn] = useState('');
  /** Where a borrowed thought tends to lean, shown as a ring on the slider. */
  const [reach, setReach] = useState<number>();
  const [to, setTo] = useState(level);
  const [moved, setMoved] = useState(false);
  const [ai, setAi] = useAi();
  const top = useRef<HTMLDivElement>(null);
  /** Every step opens at its top, however far down the last button was. */
  useEffect(() => { if (step !== 'what') top.current?.scrollIntoView({ block: 'start' }); }, [step]);
  const [nudge, setNudge] = useState<string | null>(null);
  const now = climb.length ? climb[climb.length - 1].level : start;
  const there = now <= CONTENTMENT;

  const begin = () => {
    if (!safe(bother)) return;
    // Already content: there is nothing to climb, so say so instead of starting an empty ladder.
    if (start <= CONTENTMENT) { onFinish('You’re already at Contentment or lighter. Nothing to climb today.', start); return; }
    setStep('reach');
  };
  const tryOn = () => {
    if (wordCount(thought) < 2) { setNudge('Borrow one below, or write whatever comes.'); return; }
    if (!safe(thought)) return;
    setNudge(null); setTo(now); setMoved(false); setStep('land');
  };
  const borrow = (t: LadderThought) => {
    setThought(t.text); setReach(t.level); setNudge(null); setTo(now); setMoved(false); setStep('land');
    top.current?.scrollIntoView({ block: 'start' });
  };
  const land = () => { setClimb([...climb, { level: to, thought: thought.trim() }]); onRelief(); setStep('relief'); };
  const again = () => { setTried([...tried, thought.trim()]); setThought(''); setReach(undefined); setNudge(null); setStep('reach'); };
  const done = () => onFinish(climb.length
    ? `From ${shortEmotion(start)} to ${shortEmotion(now)}, ${climb.length === 1 ? 'one thought' : `${climb.length} thoughts`} at a time.`
    : 'You showed up and looked. That counts too.', now);

  const rail = <ol className="ag-rail" aria-label="Your climb">
    <li><b>{shortEmotion(start)}</b><span>Where you started</span></li>
    {climb.map((r, i) => <li key={i}><b>{shortEmotion(r.level)}</b><span>{r.thought}</span></li>)}
  </ol>;

  if (step === 'what') {
    return (
      <Screen title="What’s bothering you?" lead="Say it however it comes.">
        <Field label="It’s about" rows={3} max={600} value={bother} onChange={setBother} />
        <AiNote on={ai} onChange={setAi} />
        <div className="ag-field"><label htmlFor="ag-start">And right now it feels like</label>
          <select id="ag-start" value={start} onChange={(e) => setStart(Number(e.target.value))}>{EMOTIONS.map((e, i) => <option key={e} value={i + 1}>{i + 1}. {e}{ALSO[i + 1] ? ` (${ALSO[i + 1]!.toLowerCase()})` : ''}</option>)}</select></div>
        <button type="button" className="ag-main" onClick={begin}>Find some relief</button>
      </Screen>
    );
  }
  const suggest = <Better level={now} bother={bother} thought={own} skip={[...tried, ...climb.map((c) => c.thought)]} chosen={thought} ai={ai} onAi={setAi} safe={safe} onPick={borrow} />;
  if (step === 'reach') {
    return (
      <div ref={top} className="ag-landing"><Screen title="What’s one thought that feels even 5% lighter?" lead="Don’t reach for happy. Angry or fed up can be a relief too.">
        <div className="ag-journey"><Track level={now} from={climb.length ? start : undefined} />
          <p>{climb.length ? <>From {shortEmotion(start)} to <b>{shortEmotion(now)}</b></> : <>You’re at <b>{shortEmotion(now)}</b></>}</p></div>
        <Field label="A slightly lighter thought" value={thought} onChange={(t) => { setThought(t); setOwn(t); setReach(undefined); }} nudge={nudge} onEnter={tryOn} />
        <button type="button" className="ag-main" onClick={tryOn}>Try this one on</button>
        {suggest}
        {climb.length > 0 && rail}
        <button type="button" className="ag-soft" onClick={done}>That’s enough for now</button>
      </Screen></div>
    );
  }
  if (step === 'land') {
    const by = now - to;
    return (
      <div ref={top} className="ag-landing">
        <Screen title="Say it to yourself. Where does it land?" lead={`“${thought.trim()}”`}>
          <Dawn level={to} small>
            <p className="ag-word" role="status">
              {moved ? <><b>{shortEmotion(to)}</b><span>{by === 0 ? 'Right where you were' : `${Math.abs(by)} ${Math.abs(by) === 1 ? 'step' : 'steps'} ${by > 0 ? 'lighter' : 'heavier'} than ${shortEmotion(now).toLowerCase()}`}</span></>
                : <><b>Slide to where it lands</b><span>You were at {shortEmotion(now).toLowerCase()}{reach ? `. This one leans towards ${shortEmotion(reach).toLowerCase()}` : ''}</span></>}
            </p>
            <Slide level={to} from={now} reach={reach} fresh={!moved} label="Where this thought lands, from powerless to powerful" onChange={(l) => { setTo(l); setMoved(true); }} onTouch={() => setMoved(true)} />
          </Dawn>
          <div className="ag-actions">
            <button type="button" className="ag-main" disabled={by <= 0} onClick={land}>It lands here</button>
            <button type="button" className="ag-soft" onClick={again}>It isn’t lighter, try another</button>
          </div>
          {suggest}
        </Screen>
      </div>
    );
  }
  const from = climb.length > 1 ? climb[climb.length - 2].level : start;
  return (
    <div ref={top} className="ag-landing"><Screen title={there ? `${shortEmotion(now)}. You made it.` : 'Feel that? That’s relief.'}
      lead={there ? 'You didn’t force it. You found it, one thought at a time.' : 'Let it be enough for a breath.'}>
      <Rise from={from} to={now} />
      {rail}
      <div className="ag-actions">
        {there ? <button type="button" className="ag-main" onClick={done}>Enjoy the view</button> : <>
          <button type="button" className="ag-main" onClick={() => { setThought(''); setReach(undefined); setStep('reach'); }}>One more rung</button>
          <button type="button" className="ag-soft" onClick={done}>This is far enough</button></>}
      </div>
    </Screen></div>
  );
}

/** The sun climbing from the last feeling to this one. */
function Rise({ from, to }: { from: number; to: number }) {
  const [level, setLevel] = useState(from);
  useEffect(() => { const t = window.setTimeout(() => setLevel(to), 350); return () => window.clearTimeout(t); }, [to]);
  return (
    <div className="ag-rise"><Dawn level={level} small>
      <Track level={level} from={from} />
      <p className="ag-word"><span>From {shortEmotion(from)} to</span><b>{shortEmotion(to)}</b></p>
    </Dawn></div>
  );
}
