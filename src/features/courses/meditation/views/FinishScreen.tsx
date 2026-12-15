import { useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { dayKey, describeResult, resultKind, type DayResult, type Mind } from '../results';
import type { ItemSummary } from '../types';

// Asked once, when the person finishes: how far, how the mind felt, done. No typing
// needed. Then what it means, compared only with their own last practice day.

const MINDS: Mind[] = ['Restless', 'Busy', 'Settled', 'Still'];
const START = 100;

export function FinishScreen({ item, reached, results, save, onDone }: {
  item: ItemSummary;
  /** Count exercises: lowest number the app saw this visit (0 = all the way). */
  reached: number | null;
  results: DayResult[];
  save: (item: ItemSummary, value: number, full: boolean, note: string, alsoJournal: boolean, summary: string, mind?: Mind) => Promise<void>;
  onDone: () => void;
}) {
  const kind = resultKind(item);
  const count = kind === 'count';
  const top = count ? START : Math.round((item.sessionSeconds || item.roundSeconds || 600) / 60);
  // "Score" grows with progress for both kinds, so the slider and chart read the same way.
  const score = (value: number) => Math.max(0, Math.min(top, count ? top - value : value));
  const valueOf = (s: number) => (count ? top - s : s);

  const [pos, setPos] = useState<number | null>(reached == null ? null : score(reached));
  const [mind, setMind] = useState<Mind | undefined>();
  const [noting, setNoting] = useState(false);
  const [note, setNote] = useState('');
  const [journal, setJournal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ score: number; before: DayResult[] } | null>(null);

  const label = (s: number) => describeResult(kind, { value: valueOf(s), full: s >= top });
  const nudge = (d: number) => setPos((p) => Math.max(0, Math.min(top, (p ?? Math.round(top / 2)) + d)));

  const submit = async () => {
    if (pos == null) return;
    setBusy(true); setErr(null);
    const before = results.filter((r) => r.itemId === item.id);
    try {
      await save(item, valueOf(pos), pos >= top, note, journal, label(pos), mind);
      setDone({ score: pos, before });
    } catch (e) { setErr((e as Error).message || 'Could not save. Please try again.'); }
    finally { setBusy(false); }
  };

  if (done) {
    const today = dayKey();
    const byDay = new Map<string, number>([[today, done.score]]);
    done.before.forEach((r) => byDay.set(r.day, Math.max(byDay.get(r.day) ?? 0, score(r.value))));
    const days = [...byDay.keys()].sort().slice(-7);
    const best = byDay.get(today)!;
    const prevDay = days.filter((d) => d < today).pop();
    const prev = prevDay ? byDay.get(prevDay)! : null;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const when = prevDay === dayKey(y) ? 'yesterday' : 'last time';
    const line = prev == null ? 'Your first one is saved. Next time you will have something to compare.'
      : best > prev ? `You went ${best - prev}${count ? '' : ' min'} further than ${when}.`
      : best === prev ? `The same as ${when}. Sitting down again is the practice.`
      : `Not as far as ${when}, and that is normal. You still sat down today.`;
    return (
      <div className="mc-finish">
        <p className="mc-kicker">Today&rsquo;s best</p>
        <p className="mc-finish__big">{label(best)}</p>
        <p className="mc-finish__line" role="status">{line}</p>
        {days.length > 1 && (
          <ol className="mc-finish__chart" aria-label="Your best on recent practice days">
            {days.map((d) => (
              <li key={d} data-today={d === today ? '1' : '0'}>
                <span>{count ? (byDay.get(d)! >= top ? '✓' : valueOf(byDay.get(d)!)) : byDay.get(d)}</span>
                <i style={{ height: 8 + (byDay.get(d)! / top) * 92 }} />
                <time dateTime={d}>{d === today ? 'Today' : new Date(`${d}T12:00:00`).toLocaleDateString([], { day: 'numeric', month: 'short' })}</time>
              </li>
            ))}
          </ol>
        )}
        <button className="mc-btn mc-btn--block mc-btn--xl" onClick={onDone}>Done</button>
      </div>
    );
  }

  return (
    <div className="mc-finish">
      <h2 className="mc-h2">How far did you get?</h2>
      <p className="mc-finish__big" aria-live="polite">{pos == null ? 'Slide to choose' : label(pos)}</p>
      <div className="mc-finish__slide">
        <button type="button" onClick={() => nudge(-1)} aria-label="Not quite as far"><Minus aria-hidden="true" /></button>
        <input type="range" min={0} max={top} step={1} value={pos ?? 0} onChange={(e) => setPos(Number(e.target.value))}
          aria-label="How far you got" aria-valuetext={pos == null ? 'Not chosen' : label(pos)} />
        <button type="button" onClick={() => nudge(1)} aria-label="A little further"><Plus aria-hidden="true" /></button>
      </div>
      <button type="button" className="mc-finish__chip" aria-pressed={pos === top} onClick={() => setPos(top)}>{count ? 'All the way down' : 'The whole session'}</button>

      <p className="mc-finish__ask">How did your mind feel?</p>
      <div className="mc-finish__minds" role="group" aria-label="How your mind felt, optional">
        {MINDS.map((m) => <button key={m} type="button" className="mc-finish__chip" aria-pressed={mind === m} onClick={() => setMind(mind === m ? undefined : m)}>{m}</button>)}
      </div>

      {noting ? (
        <div className="mc-note" style={{ maxWidth: 'none' }}>
          <label htmlFor="mc-finish-n">Your note</label>
          <textarea id="mc-finish-n" maxLength={280} value={note} onChange={(e) => setNote(e.target.value)} style={{ minHeight: 64 }} />
          <label className="mc-res__check"><input type="checkbox" checked={journal} onChange={(e) => setJournal(e.target.checked)} /> Also add this to my Journal</label>
        </div>
      ) : <button type="button" className="mc-link" onClick={() => setNoting(true)}>Add a note</button>}

      {err && <div className="mc-error" role="alert">{err}</div>}
      <button className="mc-btn mc-btn--block mc-btn--xl" disabled={busy || pos == null} onClick={() => void submit()}><Check size={20} aria-hidden="true" /> Save</button>
      <button type="button" className="mc-link" onClick={onDone}>Skip</button>
    </div>
  );
}
