import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { DIARY_CATEGORIES, categoryCount, diaryDone, nightsThisMonth, type DiaryCategory } from './diaryModel';
import { nightDone } from '../alignment/honest/reminders';
import { todayKey, virtueOfWeek } from './dailyRhythm';
import { MonthMirror } from './MonthMirror';
import { usePracticeDay, usePracticeHistory } from './usePracticeDay';

const pill = 'min-h-[56px] rounded-full px-7 text-[17px] font-semibold';

/**
 * The Nightly Ethical Virtues Check-In: six virtues, opened one at a time, and ticked. It writes
 * to the day's practice record, as the old Today page did, so earlier entries
 * and the monthly review carry on.
 */
export function EthicalDiary({ onDone }: { onDone: () => void }) {
  const { user } = useAuth();
  const { day, loading, patch } = usePracticeDay(user?.uid);
  const history = usePracticeHistory(user?.uid, 400);
  const [open, setOpen] = useState<DiaryCategory['key'] | null>(null);
  const [month, setMonth] = useState(false);
  const [failed, setFailed] = useState(false);
  const save = (fields: Parameters<typeof patch>[0]) => { setFailed(false); patch(fields).catch(() => setFailed(true)); };
  const days = day && diaryDone(day) ? [day, ...history.filter((h) => h.date !== day.date)] : history;
  const nights = nightsThisMonth(days, todayKey());

  return (
    <div className="mx-auto grid max-w-2xl gap-5 px-2 pb-10 text-[17px] text-[var(--text-primary)]">
      <div>
        <p className="m-0 mb-1 text-base font-semibold text-[var(--accent-text)]">Nightly Ethical Virtues Check-In</p>
        <h1 className="font-serif text-4xl font-semibold leading-tight">How did today go?</h1>
        <p className="mt-2 text-lg text-[var(--text-secondary)]">Open a virtue and tick what you noticed. Leave alone what went well. This is for seeing, never for blame.</p>
        <div className="mt-4 flex items-center gap-4 rounded-3xl bg-[var(--done-accent-soft)] px-5 py-3">
          <b className="font-serif text-4xl font-semibold leading-none">{nights}</b>
          <p className="m-0">{nights === 1 ? 'night' : 'nights'} checked in this month<br />This week’s virtue: <b>{virtueOfWeek().name}</b></p>
        </div>
      </div>
      {!user && <p role="status">Sign in to keep your diary.</p>}
      <ul className="m-0 grid list-none gap-3 p-0">
        {DIARY_CATEGORIES.map((c) => {
          const marks = day?.diary?.[c.key], n = categoryCount(marks), good = c.polarity === 'good', isOpen = open === c.key;
          return (
            <li key={c.key} className="overflow-hidden rounded-3xl border bg-[var(--bg-surface)]" style={{ borderColor: n ? 'var(--done-accent-line)' : 'var(--border-default)' }}>
              <h2 className="m-0"><button type="button" aria-expanded={isOpen} aria-controls={`ed-${c.key}`} onClick={() => setOpen(isOpen ? null : c.key)} className="flex min-h-[72px] w-full cursor-pointer items-center gap-3 px-5 py-3 text-left">
                <span className="flex-1"><b className="block text-xl font-semibold">{c.label}</b>
                  <span className="font-sans text-base text-[var(--text-secondary)]">{n ? `${n} ${good ? (n === 1 ? 'kindness' : 'kindnesses') : 'noticed'}` : good ? 'Any kindness today?' : 'Nothing noticed'}</span></span>
                <ChevronDown size={24} aria-hidden="true" className="shrink-0 transition-transform motion-reduce:transition-none" style={{ transform: isOpen ? 'rotate(180deg)' : undefined }} />
              </button></h2>
              {isOpen && (
                <div id={`ed-${c.key}`} className="grid gap-2 px-3 pb-4">
                  {c.sublines.map(([key, label]) => {
                    const on = !!marks?.[key];
                    return (
                      <button key={key} type="button" aria-pressed={on} disabled={loading} onClick={() => save({ diary: { ...day?.diary, [c.key]: { ...marks, [key]: !on } } })}
                        className="flex min-h-[56px] cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-left" style={{ background: on ? 'var(--done-accent-soft)' : undefined }}>
                        <i aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2" style={{ borderColor: on ? 'var(--text-primary)' : 'var(--text-muted)', background: on ? 'var(--text-primary)' : undefined, color: 'var(--bg-primary)' }}>{on && <Check size={18} strokeWidth={3} />}</i>
                        {label}
                      </button>
                    );
                  })}
                  <p className="m-0 px-3 pt-1 text-base text-[var(--text-secondary)]">{c.why}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {failed && <p role="alert">That couldn’t be saved. Check your connection and try again.</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={loading} onClick={() => { save({ diaryDone: true }); nightDone(); onDone(); }} className={`${pill} cursor-pointer bg-[var(--text-primary)] text-[var(--bg-primary)]`}>Done for today</button>
        <button type="button" onClick={() => setMonth(true)} className={`${pill} cursor-pointer border border-[var(--border-default)]`}>See my month</button>
      </div>
      <AnimatePresence>{month && <MonthMirror uid={user?.uid} history={days} onClose={() => setMonth(false)} />}</AnimatePresence>
    </div>
  );
}
