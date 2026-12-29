import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { isCrisis } from '../daily/safety';
import { askOnce, betterThoughts, wasAsked } from './better';
import { shortEmotion, wordCount, type LadderThought } from './scale';

/** Long enough that it is a pause and not a breath between words. */
const PAUSE = 1200;

/** Says where the words go, before any are written, with a way to keep them here. */
export function AiNote({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <p className="ag-timer">
      {on ? 'To find better thoughts, what you write here goes to our AI. It isn’t saved in your account. ' : 'Your words stay on this device, and the ideas come from here too. '}
      <button type="button" className="ag-inline" onClick={() => onChange(!on)}>{on ? 'Keep my words on this device' : 'Use AI ideas'}</button>
    </p>
  );
}

/**
 * Better-feeling thoughts to borrow. The ones picked on this device show at
 * once; the AI's, written from their own words, take their place when they
 * come. Words that suggest someone is at risk are never sent.
 */
export function Better({ level, bother = '', thought, skip, chosen, ai, onAi, safe, onPick }: {
  level: number; bother?: string;
  /** What they typed themselves, not a borrowed line. */
  thought: string; skip: string[]; chosen: string; ai: boolean; onAi: (on: boolean) => void;
  safe: (text: string) => boolean; onPick: (t: LadderThought) => void;
}) {
  const words = `${bother} ${thought}`.trim();
  const [round, setRound] = useState(0);
  const key = JSON.stringify([level, bother.trim(), thought.trim(), round]);
  const [got, setGot] = useState<{ key: string; lines: LadderThought[] | null }>({ key: '', lines: null });
  const asks = ai && wordCount(words) >= 3 && !isCrisis(words);
  const waiting = asks && got.key !== key;
  useEffect(() => {
    if (!asks) return;
    let live = true;
    const timer = window.setTimeout(() => {
      void askOnce(key, level, bother, thought, skip).then((lines) => { if (live) setGot({ key, lines }); });
    }, round || wasAsked(key) ? 0 : PAUSE);
    return () => { live = false; window.clearTimeout(timer); };
    // `skip` only colours the next request; a thought being used is no reason to ask again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asks, key]);

  const written = asks && got.key === key ? got.lines : null;
  const own = (written ?? []).filter((t) => !skip.includes(t.text));
  const near = [...own, ...betterThoughts(level, [thought, bother], [...skip, ...own.map((t) => t.text)])].slice(0, 3);
  return (
    <section className="ag-better" aria-label="Better-feeling thoughts to borrow" aria-busy={waiting}>
      <h3 className="ag-sub">Better-feeling thoughts to borrow</h3>
      <p className="ag-timer" role="status">{waiting ? 'Finding some for your exact words…' : own.length ? 'Written for what you said.' : asks ? 'The AI can’t be reached just now, so these are from us.' : ''}</p>
      <div>{near.map((t) => (
        <button key={t.text} type="button" aria-pressed={chosen === t.text} onClick={() => onPick(t)}><span>{t.text}</span><small>leans towards {shortEmotion(t.level).toLowerCase()}</small></button>))}</div>
      {asks && !waiting && <button type="button" className="ag-soft" onClick={() => { if (safe(words)) setRound(round + 1); }}><Sparkles size={20} aria-hidden="true" /> {own.length ? 'Write three more' : 'Try the AI again'}</button>}
      <AiNote on={ai} onChange={onAi} />
    </section>
  );
}
