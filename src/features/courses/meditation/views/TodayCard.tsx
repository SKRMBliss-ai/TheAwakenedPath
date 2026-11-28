import { ArrowRight, Check } from 'lucide-react';
import { continueTarget, itemLabel, phaseOf, progressNow, relativeDay, requirementText } from '../helpers';
import type { Snapshot } from '../types';

/** The one thing to do today: where you are (phase > step), your streak, and one button. */
export function TodayCard({ snap, onOpen }: { snap: Snapshot; onOpen: (id: string) => void }) {
  const it = continueTarget(snap);
  const sum = snap.summary;
  if (!it || !sum) return null;
  const doneToday = !!sum.lastPracticeAt && relativeDay(sum.lastPracticeAt) === 'Today';
  const need = it.roundsRequired ?? 0;

  return (
    <section className="mc-today" aria-label="Today">
      <div className="mc-today__main">
        <span className="mc-kicker mc-kicker--champ">Today · {phaseOf(snap, it.phase)?.title} › {itemLabel(it)}</span>
        <h2 className="mc-h2">{it.title}</h2>
        <p className="mc-p">{it.objective}</p>
        {need > 0 && <p className="mc-small">{progressNow(it)} of {requirementText(it)}</p>}
      </div>
      <div className="mc-today__side">
        <p className="mc-today__stat"><strong>{sum.streakDays}</strong> day streak</p>
        <p className="mc-small">{doneToday ? <><Check size={13} aria-hidden="true" /> Practised today</> : 'Not practised yet today'}</p>
        <button type="button" className="mc-btn mc-btn--block" onClick={() => onOpen(it.id)}>
          {doneToday ? 'Practise again' : 'Start today’s practice'} <ArrowRight size={16} aria-hidden="true" />
        </button>
        <p className="mc-small">{sum.doneCount} of {sum.total} steps complete</p>
      </div>
    </section>
  );
}
