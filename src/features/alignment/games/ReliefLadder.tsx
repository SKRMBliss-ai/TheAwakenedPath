import { useState } from 'react';
import { CONTENTMENT, EMOTIONS, emotion, shortEmotion, thoughtsAbove, warmth, wordCount } from '../scale';
import { newId } from '../store';
import { todayKey } from '../../practice-path/dailyRhythm';
import { Field, Screen, Sun, type GameProps } from '../kit';

interface Rung { level: number; thought: string }
const NEAR = 6;

/** One thought at a time, each only a little lighter than the last. Any relief counts, and stopping is always fine. */
export function ReliefLadder({ gym, level, safe, onRelief, onFinish }: GameProps) {
  const [step, setStep] = useState<'what' | 'reach' | 'land' | 'relief'>('what');
  const [bother, setBother] = useState('');
  const [start, setStart] = useState(level);
  const [climb, setClimb] = useState<Rung[]>([]);
  const [thought, setThought] = useState('');
  const [tried, setTried] = useState<string[]>([]);
  const [more, setMore] = useState(false);
  const [nudge, setNudge] = useState<string | null>(null);
  const now = climb.length ? climb[climb.length - 1].level : start;
  const there = now <= CONTENTMENT;

  const begin = () => {
    if (!safe(bother)) return;
    // Already content: there is nothing to climb, so say so instead of starting an empty ladder.
    if (start <= CONTENTMENT) { onFinish('You’re already at Contentment or lighter. Nothing to climb today.', start); return; }
    setStep('reach');
  };
  const reach = () => {
    if (wordCount(thought) < 2) { setNudge('Borrow one below, or write whatever comes.'); return; }
    if (!safe(thought)) return;
    setNudge(null); setMore(false); setStep('land');
  };
  const land = (to: number) => { setClimb([...climb, { level: to, thought: thought.trim() }]); onRelief(); setStep('relief'); };
  const again = () => { setTried([...tried, thought.trim()]); setThought(''); setNudge(null); setStep('reach'); };
  const done = () => {
    // The thoughts are kept; what was bothering them never is.
    if (climb.length) gym.update((d) => ({ ...d, sessions: [...d.sessions, { id: newId(), day: todayKey(), game: 'ladder' as const, title: `From ${shortEmotion(start)} to ${shortEmotion(now)}`, lines: climb.map((c) => c.thought) }].slice(-100) }));
    onFinish(climb.length
      ? `From ${shortEmotion(start)} to ${shortEmotion(now)}, ${climb.length === 1 ? 'one thought' : `${climb.length} thoughts`} at a time.`
      : 'You showed up and looked. That counts too.', now);
  };

  const rail = <ol className="ag-rail" aria-label="Your climb">
    <li><b>{shortEmotion(start)}</b><span>Where you started</span></li>
    {climb.map((r, i) => <li key={i}><b>{shortEmotion(r.level)}</b><span>{r.thought}</span></li>)}
  </ol>;

  if (step === 'what') {
    return (
      <Screen title="What’s bothering you?" lead="Say it however it comes. This part isn’t saved.">
        <Field label="It’s about" rows={3} max={600} value={bother} onChange={setBother} />
        <div className="ag-field"><label htmlFor="ag-start">And right now it feels like</label>
          <select id="ag-start" value={start} onChange={(e) => setStart(Number(e.target.value))}>{EMOTIONS.map((e, i) => <option key={e} value={i + 1}>{i + 1}. {e}</option>)}</select></div>
        <button type="button" className="ag-main" onClick={begin}>Find some relief</button>
      </Screen>
    );
  }
  if (step === 'reach') {
    return (
      <Screen title="What’s one thought that feels even 5% lighter?" lead={`You’re at ${shortEmotion(now)}. Don’t reach for happy. Angry or fed up can be a relief too.`}>
        <Field label="A slightly lighter thought" value={thought} onChange={setThought} nudge={nudge} onEnter={reach} />
        <div className="ag-chips is-long" role="group" aria-label="Thoughts to borrow">{thoughtsAbove(now, [...tried, ...climb.map((c) => c.thought)]).map((t) => (
          <button key={t.text} type="button" aria-pressed={thought === t.text} onClick={() => { setThought(t.text); setNudge(null); }}>{t.text}</button>))}</div>
        <div className="ag-actions"><button type="button" className="ag-main" onClick={reach}>Try this one on</button>
          <button type="button" className="ag-soft" onClick={done}>That’s enough for now</button></div>
        {climb.length > 0 && rail}
      </Screen>
    );
  }
  if (step === 'land') {
    const lighter = Array.from({ length: now - 1 }, (_, i) => now - 1 - i);
    return (
      <Screen title="Say it to yourself. Where does it land?" lead={`“${thought.trim()}”`}>
        <div className="ag-rungs">{(more ? lighter : lighter.slice(0, NEAR)).map((l) => <button key={l} type="button" onClick={() => land(l)}><span>{l}</span>{emotion(l)}</button>)}</div>
        {!more && lighter.length > NEAR && <button type="button" className="ag-link" onClick={() => setMore(true)}>Somewhere lighter than these</button>}
        <button type="button" className="ag-soft" onClick={again}>It isn’t lighter, try another</button>
      </Screen>
    );
  }
  const from = climb.length > 1 ? climb[climb.length - 2].level : start;
  return (
    <Screen title={there ? `${shortEmotion(now)}. You made it.` : 'Feel that? That’s relief.'}
      lead={there ? 'You didn’t force it. You found it, one thought at a time.' : `From ${shortEmotion(from)} to ${shortEmotion(now)}. Let it be enough for a breath.`}>
      <Sun warm={warmth(now)} small />
      {rail}
      <div className="ag-actions">
        {there ? <button type="button" className="ag-main" onClick={done}>Enjoy the view</button> : <>
          <button type="button" className="ag-main" onClick={() => { setThought(''); setStep('reach'); }}>One more rung</button>
          <button type="button" className="ag-soft" onClick={done}>This is far enough</button></>}
      </div>
    </Screen>
  );
}
