import { useState } from 'react';
import { todayKey } from '../../practice-path/dailyRhythm';
import { Field, Screen, type GameProps } from '../kit';
import { newId } from '../store';

const PULLS = ['to win this', 'to be right', 'to be heard', 'to be respected', 'harmony', 'to feel close to them', 'to understand them', 'to stay calm', 'to be finished with it'];

/** Several intentions pull at once in a tense moment. Naming the strongest settles it. */
export function Priority({ gym, safe, onFinish }: GameProps) {
  const [step, setStep] = useState<'all' | 'most' | 'go'>('all');
  const [picked, setPicked] = useState<string[]>([]);
  const [own, setOwn] = useState('');
  const [most, setMost] = useState('');
  const [nudge, setNudge] = useState<string | null>(null);

  const next = () => {
    if (own.trim() && !safe(own)) return;
    const all = own.trim() && !picked.includes(own.trim()) ? [...picked, own.trim()] : picked;
    if (!all.length) { setNudge('Tap whichever are true, even if they clash.'); return; }
    setPicked(all); setOwn(''); setNudge(null);
    if (all.length === 1) { setMost(all[0]); setStep('go'); } else setStep('most');
  };
  const enter = () => {
    // Losing this one to a full device is no reason to hold someone up before a hard conversation.
    gym.update((d) => ({ ...d, segments: [...d.segments, { id: newId(), day: todayKey(), moment: 'Tense moment', intention: most }].slice(-200) }));
    gym.count('segments');
    onFinish(`What you want most: ${most}. Take that in with you.`);
  };
  if (step === 'all') {
    return (
      <Screen title="What do you want from this moment?" lead="Pick everything that’s pulling at you. They’re allowed to clash.">
        <div className="ag-chips" role="group" aria-label="What I want">{[...PULLS, ...picked.filter((p) => !PULLS.includes(p))].map((p) => (
          <button key={p} type="button" aria-pressed={picked.includes(p)} onClick={() => { setPicked((a) => (a.includes(p) ? a.filter((x) => x !== p) : [...a, p])); setNudge(null); }}>{p}</button>))}</div>
        <Field label="Or in your own words, I want" rows={1} max={80} value={own} onChange={setOwn} nudge={nudge} onEnter={next} />
        <button type="button" className="ag-main" onClick={next}>Next</button>
        <p className="ag-timer">If you don’t feel safe with someone, stepping away comes first.</p>
      </Screen>
    );
  }
  if (step === 'most') {
    return (
      <Screen title="Which one do you want most, right now?" lead="Go with the first one that softens your shoulders.">
        <div className="ag-rungs">{picked.map((p) => <button key={p} type="button" onClick={() => { setMost(p); setStep('go'); }}>{p}</button>)}</div>
        <button type="button" className="ag-link" onClick={() => setStep('all')}>Back</button>
      </Screen>
    );
  }
  return (
    <Screen title={`Most of all: ${most}.`} lead="Say this to yourself before you go in, or go back in:">
      <p className="ag-scene">“As I’m entering this segment, it is my intent to see that which I want to see.”</p>
      <div className="ag-actions"><button type="button" className="ag-main" onClick={enter}>I’m ready</button>
        <button type="button" className="ag-soft" onClick={() => setStep(picked.length > 1 ? 'most' : 'all')}>Choose again</button></div>
    </Screen>
  );
}
