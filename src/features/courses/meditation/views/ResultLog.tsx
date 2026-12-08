import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { bestOf, dayKey, dayStreak, describeResult, resultKind, type DayResult } from '../results';
import type { ItemSummary } from '../types';

/** One tap, one number: "How far did you get?" Saved with today's date. */
export function ResultLog({ item, results, save, signedIn, onSaved }: {
  item: ItemSummary;
  results: DayResult[];
  save: (item: ItemSummary, value: number, full: boolean, note: string, alsoJournal: boolean, summary: string) => Promise<void>;
  signedIn: boolean;
  onSaved?: (summary: string) => void;
}) {
  const kind = resultKind(item);
  const maxMin = Math.round((item.sessionSeconds || item.roundSeconds || 600) / 60);
  const [val, setVal] = useState('');
  const [note, setNote] = useState('');
  const [journal, setJournal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const today = useMemo(() => results.filter((r) => r.itemId === item.id && r.day === dayKey()), [results, item.id]);
  const [justSaved, setJustSaved] = useState<string | null>(null);

  const submit = async (value: number, full: boolean) => {
    setBusy(true); setErr(null);
    const summary = describeResult(kind, { value, full });
    try {
      await save(item, value, full, note, journal, summary);
      setJustSaved(summary); onSaved?.(summary); setVal(''); setNote('');
    } catch (e) { setErr((e as Error).message || 'Could not save. Please try again.'); }
    finally { setBusy(false); }
  };
  const n = Number(val);
  const valid = val !== '' && Number.isFinite(n) && n >= 0 && (kind === 'count' ? n <= 1000 : n <= maxMin);

  if (!signedIn) return null;
  return (
    <section className="mc-panel mc-res" aria-labelledby="mc-res-h">
      <h2 className="mc-kicker" id="mc-res-h">How far did you get?</h2>
      {justSaved && <p className="mc-toast" role="status"><Check size={14} aria-hidden="true" /> Saved for today: <strong>{justSaved}</strong></p>}
      <button className="mc-btn mc-btn--block" disabled={busy} onClick={() => void submit(kind === 'count' ? 0 : maxMin, true)}>
        {kind === 'count' ? 'All the way down' : `The whole ${maxMin}-minute session`}
      </button>
      <div className="mc-res__row">
        <label htmlFor="mc-res-v" className="mc-small">{kind === 'count' ? 'Or the number you counted down to' : 'Or minutes you held it'}</label>
        <div className="mc-res__inline">
          <input id="mc-res-v" className="mc-res__input" type="number" inputMode="numeric" min={0} max={kind === 'count' ? 1000 : maxMin}
            value={val} onChange={(e) => setVal(e.target.value)} placeholder={kind === 'count' ? 'e.g. 30' : 'e.g. 6'} />
          <button className="mc-btn mc-btn--ghost mc-btn--sm" disabled={busy || !valid} onClick={() => void submit(n, kind === 'count' ? n <= 0 : n >= maxMin)}>Save</button>
        </div>
      </div>
      <div className="mc-note" style={{ maxWidth: 'none' }}>
        <label htmlFor="mc-res-n">A short note (optional)</label>
        <textarea id="mc-res-n" maxLength={280} value={note} onChange={(e) => setNote(e.target.value)} style={{ minHeight: 64 }} />
      </div>
      <label className="mc-res__check"><input type="checkbox" checked={journal} onChange={(e) => setJournal(e.target.checked)} /> Also add this to my Journal</label>
      {err && <div className="mc-error" role="alert">{err}</div>}
      {today.length > 0 && !justSaved && <p className="mc-small">Already saved today: {today.map((r) => describeResult(kind, r)).join(', ')}</p>}
    </section>
  );
}

/** Recent days, best result and day streak for one exercise. */
export function ResultHistory({ item, results }: { item: ItemSummary; results: DayResult[] }) {
  const kind = resultKind(item);
  const mine = useMemo(() => results.filter((r) => r.itemId === item.id), [results, item.id]);
  if (!mine.length) return null;
  const best = bestOf(kind, mine);
  const streak = dayStreak(mine);
  return (
    <div className="mc-res__hist">
      <div className="mc-strip__stats" style={{ justifyContent: 'flex-start', gap: 28 }}>
        <div className="mc-stat"><b>{best ? describeResult(kind, best) : '—'}</b><span>Best</span></div>
        <div className="mc-stat"><b>{streak}</b><span>Day streak</span></div>
        <div className="mc-stat"><b>{new Set(mine.map((r) => r.day)).size}</b><span>Days logged</span></div>
      </div>
      <ol className="mc-history">
        {mine.slice(0, 7).map((r) => (
          <li key={r.id}>
            <time dateTime={r.day}>{new Date(r.at).toLocaleDateString([], { day: 'numeric', month: 'short' })}</time>
            <div>{describeResult(kind, r)}{r.note && <em>“{r.note}”</em>}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}
