import { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Field, Screen, type GameProps } from '../kit';
import { BODY, MOODS, eventsFor, mindAdded, othersFor, sentence, thoughtsFor, type Mood } from '../thoughts';
import './thoughtlab.css';

const ART = '/mind-gym/home/icon_';
const STEPS = [
  { name: 'Feeling', art: 'feeling' }, { name: 'Thought', art: 'thought' }, { name: 'What happened', art: 'what_happened' },
  { name: 'The story', art: 'story' }, { name: 'Another way', art: 'another_way' },
];

/**
 * The children's Story Lab, for grown-ups: take one thought apart in five
 * steps and see which part happened and which part the mind added. A film
 * strip fills in along the top. Nothing chosen or typed here is saved.
 */
export function ThoughtLab({ safe, onRelief, onFinish, onWorse }: GameProps) {
  const [step, setStep] = useState(0);
  const [mood, setMood] = useState<Mood | null>(null);
  const [body, setBody] = useState<string | null>(null);
  const [thought, setThought] = useState('');
  const [event, setEvent] = useState('');
  const [other, setOther] = useState('');
  const [own, setOwn] = useState('');
  const [nudge, setNudge] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } top.current?.scrollIntoView({ block: 'start' }); top.current?.focus({ preventScroll: true }); }, [step]);

  const go = (n: number) => { setOwn(''); setNudge(null); setStep(n); };
  /** A changed answer lets go of the ones that followed from it. */
  const pickMood = (m: Mood) => { if (m !== mood) { setThought(''); setEvent(''); setOther(''); } setMood(m); };
  const pickThought = (t: string) => { if (t !== thought) { setEvent(''); setOther(''); } setThought(t); go(2); };
  const pickEvent = (t: string) => { setEvent(t); go(3); };
  const ownWords = (then: (t: string) => void, camera?: boolean) => {
    if (!own.trim()) { setNudge('A few words are enough.'); return; }
    if (!safe(own)) return;
    const added = camera ? mindAdded(own) : null;
    // Said once; pressing again keeps their words.
    if (added && !nudge) { setNudge(`Would a camera have seen “${added}”? Try only what was said or done. Or press again to keep it as it is.`); return; }
    then(own.trim());
  };
  const reached = [mood && step > 0, thought, event, event && step > 3, other].map(Boolean);
  const shown = [mood?.name, thought, event, event && step > 3 ? 'Put together' : '', other];

  const write = (label: string, then: (t: string) => void, button: string, camera?: boolean) => (
    <div className="tl-own">
      <Field label={label} rows={2} max={160} value={own} onChange={(v) => { setOwn(v); setNudge(null); }} nudge={nudge} onEnter={() => ownWords(then, camera)} />
      {own.trim() && <button type="button" className="ag-main" onClick={() => ownWords(then, camera)}>{button}</button>}
    </div>
  );
  const clouds = (list: string[], on: (t: string) => void, label: string, now: string) => (
    <div className="tl-clouds" role="group" aria-label={label}>{list.map((t) => <button key={t} type="button" aria-pressed={now === t} onClick={() => on(t)}>{t}</button>)}</div>
  );
  const felt = mood && <>I felt <b>{mood.felt}</b>{body && <>, in my {body}</>}.</>;

  return (
    <div ref={top} tabIndex={-1} className="tl">
      <ol className="tl-film" aria-label="The five steps">
        {STEPS.map((s, i) => (
          <li key={s.name} className={i === step ? 'is-now' : reached[i] ? 'is-done' : undefined} aria-current={i === step ? 'step' : undefined}>
            <button type="button" disabled={i >= step} onClick={() => go(i)} aria-label={`Step ${i + 1}, ${s.name}${shown[i] ? `: ${shown[i]}` : ''}`}>
              <img src={`${ART}${s.art}.webp`} alt="" width={98} height={98} /><span>{i + 1}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="tl-count" aria-hidden="true">Step {step + 1} of 5 · {STEPS[step].name}</p>

      {step === 0 && (
        <Screen title="What are you feeling?" lead="Pick the closest one. We’ll look at the thought behind it together.">
          <div className="ag-chips" role="group" aria-label="Feeling">{MOODS.map((m) => <button key={m.name} type="button" aria-pressed={mood === m} onClick={() => pickMood(m)}>{m.name}</button>)}</div>
          {mood && <>
            <p className="ag-ask">Where does it sit in your body?</p>
            <div className="ag-chips" role="group" aria-label="Where in the body">{BODY.map((b) => <button key={b} type="button" aria-pressed={body === b} onClick={() => setBody(body === b ? null : b)}>{b[0].toUpperCase() + b.slice(1)}</button>)}</div>
            <button type="button" className="ag-main" onClick={() => go(1)}>{body ? 'Next' : 'Not sure. Next'}</button>
          </>}
          <p className="ag-timer">What you choose and write here isn’t saved.</p>
        </Screen>
      )}

      {step === 1 && mood && (
        <Screen title="What was your mind saying?" lead={`Feeling ${mood.felt} often comes with a thought like one of these.`}>
          {clouds(thoughtsFor(mood), pickThought, 'Thoughts', thought)}
          {write('Or in your own words', pickThought, 'That’s the thought')}
        </Screen>
      )}

      {step === 2 && mood && (
        <Screen title="What actually happened?" lead="Only what a camera would have filmed. No reasons, no guesses.">
          <p className="ag-was">My mind said: “{thought}”</p>
          {clouds(eventsFor(thought, mood), pickEvent, 'What happened', event)}
          {write('Or what the camera saw', pickEvent, 'That’s what happened', true)}
        </Screen>
      )}

      {step === 3 && mood && (
        <Screen title="Here’s the story your mind made." lead="One part happened. The other part your mind added, very fast, to explain it.">
          <div className="tl-book">
            <p className="is-fact"><em>What happened</em>{sentence(event)}</p>
            <p className="is-added"><em>What my mind added</em>“{sentence(thought)}”</p>
            <p className="tl-felt">And {felt}</p>
          </div>
          <p>The feeling is real. It came from <b>both</b> parts, and the second part is a thought, not a fact.</p>
          <div className="ag-actions"><button type="button" className="ag-main" onClick={() => go(4)}>Yes, that’s the story</button>
            <button type="button" className="ag-soft" onClick={() => go(1)}>Change it</button></div>
        </Screen>
      )}

      {step === 4 && mood && !other && (
        <Screen title="Could anything else be true?" lead="Same event, another way to see it. You don’t have to believe it fully, only let it in.">
          <p className="ag-was">{sentence(event)}</p>
          {clouds(othersFor(thought, mood), setOther, 'Another way to see it', other)}
          {write('Or in your own words', (t) => { setOther(t); setOwn(''); setNudge(null); }, 'That could be true too')}
        </Screen>
      )}

      {step === 4 && mood && other && (
        <Screen title="More than one story can be true." lead="You get to choose which one to carry into the rest of your day.">
          <p className="tl-same">{sentence(event)}</p>
          <div className="tl-two">
            <div><em>My first story</em><p>“{sentence(thought)}”</p></div>
            <div className="is-new"><em>Another way</em><p>“{sentence(other)}”</p></div>
          </div>
          <button type="button" className="ag-link" onClick={() => setOther('')}><ArrowLeft size={18} aria-hidden="true" className="inline" /> Try a different one</button>
          <p className="ag-ask">How does it feel now?</p>
          <div className="ag-three">
            <button type="button" onClick={() => { onRelief(); onFinish('You took a thought apart and found more than one story in it.'); }}>A bit lighter</button>
            <button type="button" onClick={() => onFinish('You looked at a thought instead of only believing it. That’s the practice.', undefined, 'same')}>About the same</button>
            <button type="button" onClick={onWorse}>Heavier</button>
          </div>
          <p className="ag-timer">If someone is treating you badly, the first story may well be right, and it isn’t yours to explain away. Please talk to someone you trust.</p>
        </Screen>
      )}
    </div>
  );
}
