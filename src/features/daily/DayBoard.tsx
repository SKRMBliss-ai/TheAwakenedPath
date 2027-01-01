import { useEffect, useRef, useState, type ReactNode } from 'react';
import { collection, getDocs, limit, orderBy, query, type Timestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { BookHeart, BookOpen, Brain, Check, Flower2, RotateCcw, RotateCw, ScanFace, TrendingUp, type LucideIcon } from 'lucide-react';
import { useGymData } from '../alignment/store';
import { addDays, dateOf, dayFor, logOf } from '../alignment/honest/log';
import { shortEmotion } from '../alignment/scale';
import { diaryDone, nightsThisMonth } from '../practice-path/diaryModel';
import { todayKey } from '../practice-path/dailyRhythm';
import { usePracticeDay, usePracticeHistory } from '../practice-path/usePracticeDay';
import { CARDS, TOOLS, type Tool, type ToolId } from './dayPlan';
import './board.css';

const ICONS: Record<ToolId, LucideIcon> = { mirror: ScanFace, gym: TrendingUp, thoughts: Brain, journal: BookOpen, diary: BookHeart, meditation: Flower2 };

/** The one way in: everything to do today, and what has been done. */
export function DayBoard({ uid, journalToday, onOpen, onSitting }: {
  uid?: string | null; journalToday: boolean; onOpen: (id: ToolId) => void; onSitting: (ids: ToolId[]) => void;
}) {
  const { data } = useGymData(uid);
  const { day } = usePracticeDay(uid);
  const history = usePracticeHistory(uid), wrote = useJournalDays(uid);
  const log = logOf(data, dayFor()), looks = log.hours.length || (log.night ? 1 : 0);
  const plays = (log.plays ?? []).map((p) => p.game);
  const games = plays.filter((g) => g !== 'thoughts' && g !== 'meditation').length;
  const thoughts = plays.filter((g) => g === 'thoughts').length;
  const felt = data.states.filter((s) => s.day === todayKey()).pop();
  const times = (n: number) => (n === 1 ? 'Once today' : `${n} times today`);

  /** What today's line says once there is something to say. */
  const did: Record<ToolId, string | null> = {
    mirror: looks ? `${times(looks)}` : null,
    gym: games ? `${games} ${games === 1 ? 'game' : 'games'} today${felt ? `, at ${shortEmotion(felt.level)}` : ''}` : felt ? `You were at ${shortEmotion(felt.level)}` : null,
    thoughts: thoughts ? times(thoughts) : null,
    journal: journalToday ? 'You wrote today' : null,
    diary: diaryDone(day) ? 'Done for today' : null,
    meditation: day?.sat || day?.minutes ? (day.minutes ? `${day.minutes} min today` : 'You sat today') : plays.includes('meditation') ? 'You sat today' : null,
  };
  const nights = nightsThisMonth(day ? [day, ...history.filter((h) => h.date !== day.date)] : history, todayKey());
  const active = new Set([
    ...data.log.filter((l) => l.hours.length || l.night || l.plays?.length).map((l) => l.day), ...data.states.map((s) => s.day),
    ...history.filter((h) => h.sat || h.minutes || diaryDone(h)).map((h) => h.date), ...wrote, ...exerciseDays(),
    ...(Object.values(did).some(Boolean) ? [todayKey()] : []),
  ]);
  const left = TOOLS.filter((t) => !did[t.id]).map((t) => t.id);
  const done = TOOLS.length - left.length;
  return (
    <section className="db" aria-labelledby="db-title">
      <div className="db-head"><h2 id="db-title">Your mind gym</h2><p>{done === 0 ? 'One now, or all in one sitting' : done === TOOLS.length ? 'Everything done today. Beautiful.' : `${done} of ${TOOLS.length} today, with your journal`}</p></div>
      <div className="db-dots" aria-hidden="true">{TOOLS.map((t) => <i key={t.id} className={did[t.id] ? 'is-done' : undefined} />)}</div>
      <ul>{CARDS.map((t) => <ToolCard key={t.id} tool={t} did={did[t.id]} count={t.id === 'diary' && nights ? `${nights} ${nights === 1 ? 'night' : 'nights'} this month` : undefined} wrote={!!did.journal} onStart={() => onOpen(t.id)} onJournal={() => onOpen('journal')} />)}
        {left.length > 1 && <li className="db-sit"><button type="button" className="db-all" onClick={() => onSitting(left)}>{done ? 'Do the rest in one sitting' : 'Do them all in one sitting'}</button></li>}
      </ul>
      <Week active={active} />
    </section>
  );
}

/** The days they have journalled lately. */
function useJournalDays(uid?: string | null): string[] {
  const [days, setDays] = useState<string[]>([]);
  useEffect(() => {
    if (!uid) return;
    let gone = false;
    getDocs(query(collection(db, 'users', uid, 'journal'), orderBy('createdAt', 'desc'), limit(30)))
      .then((s) => { if (!gone) setDays(s.docs.flatMap((d) => { const at = (d.data().createdAt as Timestamp | undefined)?.toDate?.(); return at ? [todayKey(at)] : []; })); })
      .catch(() => { /* the week simply shows the rest */ });
    return () => { gone = true; };
  }, [uid]);
  return days;
}
/** The days of the 5-minute exercise, which keeps its own record on this device. */
const exerciseDays = (): string[] => { try { return (JSON.parse(localStorage.getItem('mind-gym-daily-v2') ?? '{}') as { days?: string[] }).days ?? []; } catch { return []; } };

/** Monday to Sunday: any activity on a day fills it. */
function Week({ active }: { active: Set<string> }) {
  const today = todayKey(), monday = addDays(today, -((dateOf(today).getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i)), n = days.filter((d) => active.has(d)).length;
  return (
    <section className="db-week" aria-labelledby="db-week">
      <h3 id="db-week">My practice week <small>{n} {n === 1 ? 'day' : 'days'} so far. Any activity counts.</small></h3>
      <ol>{days.map((d) => <li key={d} className={`${active.has(d) ? 'is-done' : ''}${d === today ? ' is-now' : ''}`}><span aria-hidden="true">{dateOf(d).toLocaleDateString('en-GB', { weekday: 'short' })}</span>
        <i aria-hidden="true">{active.has(d) && <Check size={16} strokeWidth={3} />}</i><span className="sr-only">{dateOf(d).toLocaleDateString('en-GB', { weekday: 'long' })}: {active.has(d) ? 'practised' : d > today ? 'to come' : 'nothing yet'}</span></li>)}</ol>
    </section>
  );
}

/** One tool. The front says what it is, the back how it works; both can start it or open the journal. */
function ToolCard({ tool: t, did, count, wrote, onStart, onJournal }: { tool: Tool; did: string | null; /** A running total, under the name. */ count?: string; wrote: boolean; onStart: () => void; onJournal: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const front = useRef<HTMLButtonElement>(null), back = useRef<HTMLButtonElement>(null);
  const Icon = ICONS[t.id];
  const flip = (to: boolean) => {
    setFlipped(to);
    // The button just pressed is on the hidden side now, so the keyboard follows to the other one.
    window.setTimeout(() => (to ? back : front).current?.focus({ preventScroll: true }), 60);
  };
  const foot = (turn: ReactNode) => (
    <div className="db-foot">
      <button type="button" className="db-start" aria-label={`Start ${t.name}`} onClick={onStart}>Start</button>
      {turn}
      <button type="button" className="db-journal" aria-label={wrote ? 'My Journal, written today' : 'My Journal'} onClick={onJournal}>{wrote ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : <BookOpen size={18} aria-hidden="true" />} <span>Journal</span></button>
    </div>
  );
  return (
    <li className={`db-card is-${t.id}${flipped ? ' is-flipped' : ''}${did ? ' is-done' : ''}`}>
      <div className="db-turn">
        <div className="db-face" inert={flipped}>
          <div className="db-top"><i aria-hidden="true"><Icon size={26} strokeWidth={1.8} />{did && <b><Check size={14} strokeWidth={3.5} /></b>}</i>
            <div><h3>{t.name}</h3><small>{did ?? t.time}{count && <b>{count}</b>}</small></div></div>
          <p>{t.line}</p>
          {foot(<button ref={front} type="button" className="db-flip" aria-label={`More about ${t.name}`} onClick={() => flip(true)}><RotateCw size={18} aria-hidden="true" /> More</button>)}
        </div>
        <div className="db-face is-back" inert={!flipped}>
          <h3>{t.name}</h3><p>{t.about}</p>
          <ol>{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          {foot(<button ref={back} type="button" className="db-flip" aria-label={`Turn ${t.name} back over`} onClick={() => flip(false)}><RotateCcw size={18} aria-hidden="true" /> Back</button>)}
        </div>
      </div>
    </li>
  );
}
