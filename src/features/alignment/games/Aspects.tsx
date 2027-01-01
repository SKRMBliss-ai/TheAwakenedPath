import { useEffect, useState, type CSSProperties } from 'react';
import { BriefcaseBusiness, Compass, Heart, House, UserRound, X } from 'lucide-react';
import { todayKey } from '../../practice-path/dailyRhythm';
import { Field, Screen, type GameProps } from '../kit';
import { newId } from '../store';
import { useSeconds } from '../time';

/** `ask` is what to call it; without one the subject needs no name. */
const SUBJECTS = [
  { kind: 'A Person', icon: UserRound, ask: 'Who?', hint: 'my sister' },
  { kind: 'My Work/Project', icon: BriefcaseBusiness, ask: 'Which work or project?', hint: 'the garden plan' },
  { kind: 'My Home', icon: House, subject: 'my home' },
  { kind: 'Myself', icon: Heart, subject: 'myself' },
  { kind: 'A Current Situation', icon: Compass, ask: 'Which situation?', hint: 'the new neighbours' },
];
const SPARKS = ['What makes this easier?', 'What’s one small detail that works well?', 'How has this helped me grow?'];
const ENOUGH = 3, MOST = 30, SAVOR = 68;

/** One subject to a page. The page brightens as the appreciation gathers. */
export function Aspects({ gym, paused, safe, onQuiet, onRelief, onWorse, onFinish }: GameProps) {
  const [step, setStep] = useState<'shelf' | 'page' | 'savor' | 'check'>('shelf');
  const [naming, setNaming] = useState<(typeof SUBJECTS)[number] | null>(null);
  const [name, setName] = useState('');
  /** The open page. It joins the Book with its first line, so an empty one is never kept. */
  const [page, setPage] = useState({ id: '', kind: '', subject: '' });
  const [line, setLine] = useState('');
  const [spark, setSpark] = useState<number | null>(null);
  const [nudge, setNudge] = useState<string | null>(null);
  const { book } = gym.data;
  const aspects = book.find((p) => p.id === page.id)?.aspects ?? [];

  const open = (p: { id: string; kind: string; subject: string }) => { setPage(p); setLine(''); setSpark(null); setNudge(null); setStep('page'); };
  /** The same subject opens the page it already has. */
  const turnTo = (kind: string, subject: string) => open(book.find((p) => p.kind === kind && p.subject.toLowerCase() === subject.toLowerCase()) ?? { id: newId(), kind, subject });
  const create = () => {
    if (!name.trim()) { setNudge('A name or a few words.'); return; }
    if (safe(name)) turnTo(naming!.kind, name.trim());
  };
  const add = () => {
    const text = line.trim();
    if (!text) { setNudge('Something small and true is perfect.'); return; }
    if (!safe(text)) return;
    const kept = gym.update((d) => ({ ...d, book: d.book.some((p) => p.id === page.id)
      ? d.book.map((p) => (p.id === page.id ? { ...p, aspects: [...p.aspects, text] } : p))
      : [...d.book, { ...page, day: todayKey(), aspects: [text] }] }));
    if (!kept) { setNudge('This device is out of room. Remove an older page and try again.'); return; }
    setLine(''); setSpark(null); setNudge(null);
  };
  const remove = (n: number) => gym.update((d) => ({ ...d, book: d.book.map((p) => (p.id === page.id ? { ...p, aspects: p.aspects.filter((_, i) => i !== n) } : p)) }));

  if (step === 'shelf') {
    return (
      <Screen title="Who or what will you think about?" lead="Choose one person or thing. Next, you’ll list what you like about it.">
        {naming ? <>
          <Field label={naming.ask!} rows={1} max={60} value={name} onChange={(t) => { setName(t); setNudge(null); }} placeholder={naming.hint} nudge={nudge} onEnter={create} />
          <div className="ag-actions"><button type="button" className="ag-main" onClick={create}>Open this page</button>
            <button type="button" className="ag-soft" onClick={() => { setNaming(null); setName(''); setNudge(null); }}>Another subject</button></div>
        </> : <div className="ag-moments">{SUBJECTS.map((s) => (
          <button key={s.kind} type="button" onClick={() => (s.subject ? turnTo(s.kind, s.subject) : setNaming(s))}><s.icon size={24} aria-hidden="true" />{s.kind}</button>))}</div>}
        {book.length > 0 && <><h3 className="ag-sub">My Book</h3>
          <ul className="ag-spines">{[...book].reverse().map((p) => (
            <li key={p.id}><button type="button" onClick={() => open(p)}><b>{p.subject}</b><span>{p.aspects.length} {p.aspects.length === 1 ? 'line' : 'lines'}</span></button>
              <button type="button" aria-label={`Remove page: ${p.subject}`} onClick={() => { if (window.confirm(`Remove the page about ${p.subject}? It can’t be brought back.`)) gym.update((d) => ({ ...d, book: d.book.filter((x) => x.id !== p.id) })); }}><X size={18} /></button></li>))}</ul></>}
        <p className="ag-timer">Your Book is private. Only you can read it.</p>
      </Screen>
    );
  }
  if (step === 'savor') return <Savor subject={page.subject} aspects={aspects} paused={paused} onQuiet={onQuiet} onDone={() => setStep('check')} />;
  if (step === 'check') {
    const saved = 'The page is in your Book, whenever you’d like to add to it.';
    return (
      <Screen title={`Do you feel lighter or more appreciative about ${page.subject}?`} lead="Any answer is a good answer.">
        <div className="ag-three">
          <button type="button" onClick={() => { onRelief(); onFinish(saved); }}>Yes, a little</button>
          <button type="button" onClick={() => onFinish(saved, undefined, 'same')}>About the same</button>
          <button type="button" onClick={onWorse}>Heavier</button>
        </div>
      </Screen>
    );
  }
  return (
    <div className="ag-screen">
      <section className="ag-book" aria-label={`Page about ${page.subject}`} style={{ '--glow': Math.min(1, aspects.length / 6) } as CSSProperties}>
        <h2>What do I genuinely appreciate or like about {page.subject}?</h2>
        <ul>{aspects.map((a, i) => <li key={`${i}${a}`}>{a}<button type="button" aria-label={`Rub out: ${a}`} onClick={() => remove(i)}><X size={18} /></button></li>)}</ul>
        {aspects.length < MOST && <Field label={spark === null ? 'Add a line' : SPARKS[spark]} rows={1} max={160} value={line} onChange={(t) => { setLine(t); setNudge(null); }} nudge={nudge} onEnter={add}
          placeholder={aspects.length ? undefined : 'Short and honest'} />}
      </section>
      <div className="ag-actions">
        <button type="button" className={aspects.length < ENOUGH || line.trim() ? 'ag-main' : 'ag-soft'} onClick={add}>Add it</button>
        {aspects.length >= ENOUGH && <button type="button" className={line.trim() ? 'ag-soft' : 'ag-main'} onClick={() => setStep('savor')}>Savor This Page (68s)</button>}
        <button type="button" className="ag-soft" onClick={() => setSpark(spark === null ? 0 : (spark + 1) % SPARKS.length)}>Need a Spark?</button>
      </div>
      {aspects.length > 0
        ? <button type="button" className="ag-link" onClick={() => setStep('check')}>That’s enough for this page</button>
        : <button type="button" className="ag-link" onClick={() => { setNaming(null); setName(''); setStep('shelf'); }}>Choose another subject</button>}
      <p className="ag-timer" role="status">{aspects.length === 0 ? '' : aspects.length < ENOUGH ? 'Feel it gathering. Stay with this one.' : 'There’s real momentum on this page now.'}</p>
    </div>
  );
}

/** The page read back slowly, a line at a time. */
function Savor({ subject, aspects, paused, onQuiet, onDone }: { subject: string; aspects: string[]; paused: boolean; onQuiet: (q: boolean) => void; onDone: () => void }) {
  const seconds = Math.min(SAVOR, useSeconds(!paused));
  const over = seconds >= SAVOR;
  const at = Math.min(aspects.length - 1, Math.floor((seconds / SAVOR) * aspects.length));
  useEffect(() => { onQuiet(!over); return () => onQuiet(false); }, [over, onQuiet]);
  return (
    <div className="ag-screen">
      <section className="ag-book is-savor" aria-label={`Savoring the page about ${subject}`} style={{ '--glow': 1 } as CSSProperties}>
        <h2>{subject}</h2>
        <ul>{aspects.map((a, i) => <li key={i} className={over || i === at ? 'is-lit' : undefined}>{a}</li>)}</ul>
        <div className="ag-sink" aria-hidden="true"><i style={{ width: `${(seconds / SAVOR) * 100}%` }} /></div>
      </section>
      <p className="ag-timer" role="status">{over ? 'Keep the feeling. It’s yours.' : 'Read slowly. Let each line sink in.'}</p>
      <button type="button" className={over ? 'ag-main' : 'ag-soft'} onClick={onDone}>{over ? 'Close the page' : 'That’s enough savoring'}</button>
    </div>
  );
}
