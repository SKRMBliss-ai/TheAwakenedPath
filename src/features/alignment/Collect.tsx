import { useState } from 'react';
import { X } from 'lucide-react';
import { todayKey } from '../practice-path/dailyRhythm';
import { NOTICE_HINTS } from './examples';
import { Field } from './kit';
import { newId, type Gym } from './store';

/** The day as a shopping spree: jot down anything you like, and bring it into the Creative Workshop later. */
export function Collect({ gym, safe }: { gym: Gym; safe: (text: string) => boolean }) {
  const [text, setText] = useState('');
  const [nudge, setNudge] = useState<string | null>(null);
  const { likes } = gym.data;
  const keep = () => {
    if (!text.trim()) { setNudge('A few words, so you’ll remember it.'); return; }
    if (!safe(text)) return;
    const kept = gym.update((d) => ({ ...d, likes: [...d.likes, { id: newId(), day: todayKey(), text: text.trim() }].slice(-50) }));
    if (!kept) { setNudge('This device is out of room. Let go of an older one and try again.'); return; }
    setText(''); setNudge(null);
  };
  return (
    <details className="ag-all">
      <summary>Things I liked today{likes.length > 0 && ` (${likes.length})`}</summary>
      <div className="ag-collect">
        <p className="ag-timer">Treat the day like a shopping trip. Notice what you like, keep it here, and bring it into the Creative Workshop.</p>
        <Field label="I liked" rows={1} max={120} value={text} onChange={setText} nudge={nudge} onEnter={keep} placeholder={NOTICE_HINTS[likes.length % NOTICE_HINTS.length]} />
        <button type="button" className="ag-soft" onClick={keep}>Keep it</button>
        {likes.length > 0 && <ul className="ag-sheet">{[...likes].reverse().map((l) => <li key={l.id}><p>{l.text}</p>
          <button type="button" aria-label={`Let go of: ${l.text}`} onClick={() => gym.update((d) => ({ ...d, likes: d.likes.filter((x) => x.id !== l.id) }))}><X size={18} /></button></li>)}</ul>}
      </div>
    </details>
  );
}
