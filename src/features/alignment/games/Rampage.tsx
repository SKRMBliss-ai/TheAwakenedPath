import { useState } from 'react';
import { wordCount } from '../scale';
import { newId } from '../store';
import { todayKey } from '../../practice-path/dailyRhythm';
import { Field, Screen, SoftTimer, type GameProps } from '../kit';
import { Sparks } from '../Sparks';
import { NOTICE_SPARKS } from '../ideas';
import { useSeconds } from '../time';

const MIN = 3, MAX = 5;

/** Spot one pleasing thing, say why, notice the lift. Only then does the next one open. */
export function Rampage({ gym, paused, safe, onFinish }: GameProps) {
  const [chain, setChain] = useState<string[]>([]);
  const [reasons, setReasons] = useState<string[]>([]);
  const [item, setItem] = useState('');
  const [why, setWhy] = useState('');
  const [step, setStep] = useState<'spot' | 'notice' | 'linger' | 'next'>('spot');
  const [nudge, setNudge] = useState<string | null>(null);
  const seconds = useSeconds(!paused);

  const hold = () => {
    if (!item.trim()) { setNudge('Anything at all. The light, a cup, a colour.'); return; }
    if (wordCount(why) < 3) { setNudge('Tell it a little more. What’s nice, or useful, about it?'); return; }
    if (!safe(`${item} ${why}`)) return;
    setNudge(null); setStep('notice');
  };
  const lifted = () => {
    const next = [...chain, item.trim()];
    const because = [...reasons, `${item.trim()}: ${why.trim()}`];
    setChain(next); setReasons(because); setItem(''); setWhy('');
    if (next.length === MAX) done(next, because); else setStep('next');
  };
  const done = (all: string[], because: string[]) => {
    gym.update((d) => ({ ...d, sessions: [...d.sessions, { id: newId(), day: todayKey(), game: 'rampage' as const, title: `I appreciate ${all.join(', ')}`, lines: because }].slice(-100) }));
    onFinish(`You found ${all.length} pleasing things: ${all.join(', ')}.`);
  };

  const beads = chain.length > 0 && <ol className="ag-chain" aria-label="Your chain so far">{chain.map((c, i) => <li key={i}>{c}</li>)}</ol>;

  if (step === 'notice' || step === 'linger') {
    return (
      <Screen title={step === 'notice' ? 'Look at it a moment longer.' : 'No hurry. Stay with it.'}
        lead={step === 'notice' ? `“${item.trim()}”: ${why.trim()}` : 'Let your eyes rest on it for a slow breath or two. The lift can be tiny.'}>
        {beads}
        <p className="ag-ask">Did your mood lift, even a hair?</p>
        <div className="ag-actions">
          <button type="button" className="ag-main" onClick={lifted}>Yes, a little</button>
          {step === 'notice'
            ? <button type="button" className="ag-soft" onClick={() => setStep('linger')}>Not yet</button>
            : <button type="button" className="ag-soft" onClick={() => { setItem(''); setWhy(''); setStep('spot'); }}>Try a different thing</button>}
        </div>
      </Screen>
    );
  }
  if (step === 'next') {
    const enough = chain.length >= MIN;
    return (
      <Screen title={enough ? 'That’s a proper rampage.' : 'There it is. Ride it to the next one.'}
        lead={enough ? 'Stop here while it’s fun, or add one more.' : `${MIN - chain.length} more to go. They come easier now.`}>
        {beads}
        <div className="ag-actions">
          {enough && <button type="button" className="ag-main" onClick={() => done(chain, reasons)}>Finish on a high</button>}
          <button type="button" className={enough ? 'ag-soft' : 'ag-main'} onClick={() => setStep('spot')}>Spot another</button>
        </div>
      </Screen>
    );
  }
  return (
    <Screen title={chain.length ? 'What else is pleasing?' : 'Look around. What’s one pleasing thing?'} lead="Something you can see from where you are.">
      {beads}
      <SoftTimer seconds={seconds} of={120} over="That’s your two minutes. Carry on if you’re enjoying it." />
      <Sparks items={NOTICE_SPARKS} ask="notice" use="Yes, I see one" onUse={(s) => { setItem(s.value); setNudge(null); }} />
      <Field label="I can see" rows={1} max={80} value={item} onChange={setItem} placeholder="the plant by the window" />
      <Field label="It’s beautiful or useful because" value={why} onChange={setWhy} placeholder="it keeps growing towards the light" nudge={nudge} onEnter={hold} />
      <button type="button" className="ag-main" onClick={hold}>Enjoy it</button>
    </Screen>
  );
}
