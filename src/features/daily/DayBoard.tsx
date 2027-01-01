import { BookHeart, BookOpen, Brain, Check, Flower2, ScanFace, TrendingUp, type LucideIcon } from 'lucide-react';
import { useGymData } from '../alignment/store';
import { dayFor, logOf } from '../alignment/honest/log';
import { shortEmotion } from '../alignment/scale';
import { diaryDone } from '../practice-path/diaryModel';
import { todayKey } from '../practice-path/dailyRhythm';
import { usePracticeDay } from '../practice-path/usePracticeDay';
import { TOOLS, type ToolId } from './dayPlan';
import './board.css';

const ICONS: Record<ToolId, LucideIcon> = { mirror: ScanFace, gym: TrendingUp, thoughts: Brain, journal: BookOpen, diary: BookHeart, meditation: Flower2 };

/** The one way in: everything to do today, and what has been done. */
export function DayBoard({ uid, journalToday, onOpen, onSitting }: {
  uid?: string | null; journalToday: boolean; onOpen: (id: ToolId) => void; onSitting: (ids: ToolId[]) => void;
}) {
  const { data } = useGymData(uid);
  const { day } = usePracticeDay(uid);
  const log = logOf(data, dayFor()), looks = log.hours.length + (log.night ? 1 : 0);
  const plays = (log.plays ?? []).map((p) => p.game);
  const games = plays.filter((g) => g !== 'thoughts' && g !== 'meditation').length;
  const thoughts = plays.filter((g) => g === 'thoughts').length;
  const felt = data.states.filter((s) => s.day === todayKey()).pop();
  const times = (n: number) => (n === 1 ? 'Once today' : `${n} times today`);

  /** What today's line says once there is something to say. */
  const did: Record<ToolId, string | null> = {
    mirror: looks ? `${times(looks)}. Look again` : null,
    gym: games ? `${games} ${games === 1 ? 'game' : 'games'} today${felt ? `, at ${shortEmotion(felt.level)}` : ''}` : felt ? `You were at ${shortEmotion(felt.level)}` : null,
    thoughts: thoughts ? times(thoughts) : null,
    journal: journalToday ? 'You wrote today' : null,
    diary: diaryDone(day) ? 'Done for today' : null,
    meditation: day?.sat || day?.minutes ? (day.minutes ? `${day.minutes} min today` : 'You sat today') : plays.includes('meditation') ? 'You sat today' : null,
  };
  const left = TOOLS.filter((t) => !did[t.id]).map((t) => t.id);
  const done = TOOLS.length - left.length;
  return (
    <section className="db" aria-labelledby="db-title">
      <div className="db-head"><h2 id="db-title">Your mind gym</h2><p>{done === 0 ? 'One now, or all in one sitting' : done === TOOLS.length ? 'All six today. Beautiful.' : `${done} of ${TOOLS.length} today`}</p></div>
      <div className="db-dots" aria-hidden="true">{TOOLS.map((t) => <i key={t.id} className={did[t.id] ? 'is-done' : undefined} />)}</div>
      <ul>
        {TOOLS.map(({ id, name, line, time }) => {
          const Icon = ICONS[id];
          return (
            <li key={id}><button type="button" className={`db-tool is-${id}${did[id] ? ' is-done' : ''}`} onClick={() => onOpen(id)}>
              <i aria-hidden="true"><Icon size={26} strokeWidth={1.8} />{did[id] && <b><Check size={14} strokeWidth={3.5} /></b>}</i>
              <strong>{name}</strong><span>{did[id] ?? line}</span>{!did[id] && <small>{time}</small>}
            </button></li>
          );
        })}
      </ul>
      {left.length > 1 && <button type="button" className="db-all" onClick={() => onSitting(left)}>{done ? `Do the other ${left.length} in one sitting` : 'Do all six in one sitting'}</button>}
    </section>
  );
}
