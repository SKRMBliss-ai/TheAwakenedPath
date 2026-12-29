import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { betterThoughts } from './better';
import { MiniLadder } from './Ladder';
import { useWritten } from './useWritten';
import { shortEmotion, type LadderThought } from './scale';

/** Says where the words go, before any are written, with a way to keep them here. */
export function AiNote({ on, onChange, about }: { on: boolean; onChange: (on: boolean) => void; /** What is sent, where it isn’t a worry they are easing. */ about?: string }) {
  return (
    <p className="ag-timer">
      {on ? about ?? 'To find better thoughts, what you write here goes to our AI. It isn’t saved in your account. ' : 'Your words stay on this device, and the ideas come from here too. '}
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
  const { asks, waiting, written } = useWritten({ ai, level, bother, thought, skip, round });
  const own = written.filter((t) => !skip.includes(t.text));
  const near = [...own, ...betterThoughts(level, [thought, bother], [...skip, ...own.map((t) => t.text)])].slice(0, 3);
  const span = Math.max(...near.map((t) => level - t.level));
  return (
    <section className="ag-better" aria-label="Better-feeling thoughts to borrow" aria-busy={waiting}>
      <h3 className="ag-sub">Better-feeling thoughts to borrow</h3>
      <p className="ag-timer" role="status">{waiting ? 'Finding some for your exact words…' : own.length ? 'Written for what you said.' : asks ? 'The AI can’t be reached just now, so these are from us.' : ''}</p>
      <div>{near.map((t) => (
        <button key={t.text} type="button" className="ag-climbs" aria-pressed={chosen === t.text} onClick={() => onPick(t)}>{t.level < level && <MiniLadder from={level} to={t.level} span={span} />}<span>{t.text}</span><small>leans towards {shortEmotion(t.level).toLowerCase()}</small></button>))}</div>
      {asks && !waiting && <button type="button" className="ag-soft" onClick={() => { if (safe(words)) setRound(round + 1); }}><Sparkles size={20} aria-hidden="true" /> {own.length ? 'Write three more' : 'Try the AI again'}</button>}
      <AiNote on={ai} onChange={onAi} />
    </section>
  );
}
