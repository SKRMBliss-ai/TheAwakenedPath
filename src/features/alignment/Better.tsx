import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { askForBetter, betterThoughts } from './better';
import { shortEmotion, type LadderThought } from './scale';

/**
 * Better-feeling thoughts to borrow, picked on this device from what they wrote.
 * The AI is asked only on a tap, and only once the words have passed `safe`.
 */
export function Better({ level, bother = '', thought, skip, chosen, safe, onPick }: {
  level: number; bother?: string;
  /** What they typed themselves, not a borrowed line. */
  thought: string; skip: string[]; chosen: string; safe: (text: string) => boolean; onPick: (t: LadderThought) => void;
}) {
  const [written, setWritten] = useState<LadderThought[]>([]);
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const own = written.filter((t) => t.level < level && !skip.includes(t.text));
  const near = own.length ? own : betterThoughts(level, [thought, bother], skip);
  const words = `${bother} ${thought}`.trim();
  const ask = async () => {
    if (!safe(words)) return;
    setState('busy');
    const got = await askForBetter(level, bother, thought);
    if (got) setWritten(got);
    setState(got ? 'idle' : 'failed');
  };
  return (
    <section className="ag-better" aria-label="Better-feeling thoughts to borrow" aria-busy={state === 'busy'}>
      <h3 className="ag-sub">Better-feeling thoughts to borrow</h3>
      <div>{near.map((t) => (
        <button key={t.text} type="button" aria-pressed={chosen === t.text} onClick={() => onPick(t)}><span>{t.text}</span><small>leans towards {shortEmotion(t.level).toLowerCase()}</small></button>))}</div>
      {words && <>
        <button type="button" className="ag-soft" disabled={state === 'busy'} onClick={() => { void ask(); }}><Sparkles size={20} aria-hidden="true" /> {state === 'busy' ? 'Finding words…' : own.length ? 'Write three more' : 'Write some from my words'}</button>
        <p className="ag-timer" role="status">{state === 'failed' ? 'The AI can’t be reached just now. The thoughts above still work.' : 'This one sends what you’ve written here to our AI. Nothing is sent unless you tap, and it isn’t kept in your account.'}</p>
      </>}
    </section>
  );
}
