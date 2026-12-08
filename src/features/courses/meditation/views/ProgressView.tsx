import { ArrowRight, Check } from 'lucide-react';
import { Ring } from '../components/Ring';
import { continueTarget, itemById, itemLabel, phaseOf, progressNow, relativeDay, requirementText } from '../helpers';
import { useResults } from '../results';
import { ResultHistory } from './ResultLog';
import type { HistoryEvent, Snapshot } from '../types';

function describe(ev: HistoryEvent, snap: Snapshot): string {
  const it = itemById(snap, ev.itemId);
  const name = it ? itemLabel(it) : 'Practice';
  if (ev.type === 'round') {
    const unit = it?.requirement === 'sessions' ? 'session' : 'flawless round';
    const base = `${name}: ${unit} completed (${ev.progress}/${ev.required})`;
    return ev.completedItem ? `${base}. ${name} complete.` : base;
  }
  if (ev.type === 'reset') return `${name}: a thought intruded, round reset`;
  if (ev.type === 'lesson') return `${name} completed: ${it?.title ?? ''}`;
  return `${name}: round begun`;
}

/** A calm dashboard: where you are, what is next, and recent training. */
export function ProgressView({ snap, onOpen }: { snap: Snapshot; onOpen: (id: string) => void }) {
  const sum = snap.summary;
  const { results } = useResults();
  if (!sum) return null;
  const target = continueTarget(snap);
  const phase = target ? phaseOf(snap, target.phase) : undefined;
  const need = target?.roundsRequired ?? 0;
  const now = target ? progressNow(target) : 0;
  const completed = snap.items.filter((i) => i.status === 'done');
  const events = snap.history.filter((h) => h.type !== 'start');
  const lockedCount = snap.items.filter((i) => i.status === 'locked').length;

  return (
    <div className="mc-appear">
      <p className="mc-kicker">Your training</p>
      <h1 className="mc-h2" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>Progress</h1>

      <div className="mc-dash" style={{ marginTop: 22 }}>
        <section className="mc-panel" aria-labelledby="pg-overall">
          <h2 className="mc-kicker" id="pg-overall">Overall</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <Ring value={sum.doneCount} total={sum.total} size={104} />
            <div>
              <p className="mc-h3">{sum.doneCount} of {sum.total} complete</p>
              <p className="mc-small" style={{ marginTop: 4 }}>{sum.exercisesDone} of {sum.exercisesTotal} exercises · {lockedCount} still locked</p>
            </div>
          </div>
          <hr className="mc-divider" style={{ margin: '8px 0' }} />
          <div className="mc-strip__stats" style={{ justifyContent: 'space-between' }}>
            <div className="mc-stat"><b>{sum.streakDays}</b><span>Day streak</span></div>
            <div className="mc-stat"><b>{sum.lastPracticeAt ? relativeDay(sum.lastPracticeAt) : '—'}</b><span>Last practice</span></div>
          </div>
        </section>

        <section className="mc-panel" aria-labelledby="pg-next">
          <h2 className="mc-kicker" id="pg-next">{target ? 'Continue with' : 'Status'}</h2>
          {target ? (
            <>
              <p className="mc-h3" style={{ fontSize: '1.25rem' }}>{itemLabel(target)}{target.kind === 'exercise' ? `: ${target.title}` : ` · ${target.title}`}</p>
              {phase && <p className="mc-small">{phase.title}</p>}
              {target.kind === 'exercise' && need > 0 && (
                <>
                  <p className="mc-count" aria-live="polite">{now}<small> / {need}</small></p>
                  <div className="mc-dots" role="progressbar" aria-valuemin={0} aria-valuemax={need} aria-valuenow={now} aria-label={requirementText(target)}>
                    {Array.from({ length: need }).map((_, i) => <i key={i} data-on={i < now ? '1' : '0'} />)}
                  </div>
                  <p className="mc-small">{requirementText(target)} opens the next step.</p>
                </>
              )}
              <div style={{ marginTop: 'auto', paddingTop: 12 }}>
                <button className="mc-btn mc-btn--block" onClick={() => onOpen(target.id)}>Continue training <ArrowRight size={18} aria-hidden="true" /></button>
              </div>
            </>
          ) : (
            <p className="mc-p">You have completed everything currently in the course. New modules will appear here.</p>
          )}
        </section>
      </div>

      <section className="mc-section" aria-labelledby="pg-done" style={{ marginTop: 40 }}>
        <h2 className="mc-h3" id="pg-done">Completed</h2>
        {completed.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
            {completed.map((i) => (
              <button key={i.id} className="mc-chip mc-chip--ok" style={{ cursor: 'pointer', minHeight: 44 }} onClick={() => onOpen(i.id)}>
                <Check size={12} aria-hidden="true" /> {itemLabel(i)}{i.kind === 'exercise' ? '' : ': ' + i.title}
              </button>
            ))}
          </div>
        ) : <p className="mc-p" style={{ marginTop: 10 }}>Nothing completed yet. Your first step is waiting.</p>}
      </section>

      {snap.items.some((i) => i.kind === 'exercise' && results.some((r) => r.itemId === i.id)) && (
        <section className="mc-section" aria-labelledby="pg-res" style={{ marginTop: 40 }}>
          <h2 className="mc-h3" id="pg-res">Your daily results</h2>
          {snap.items.filter((i) => i.kind === 'exercise' && results.some((r) => r.itemId === i.id)).map((i) => (
            <div key={i.id} style={{ marginTop: 18 }}>
              <p className="mc-kicker">{itemLabel(i)}: {i.title}</p>
              <ResultHistory item={i} results={results} />
            </div>
          ))}
        </section>
      )}

      <section className="mc-section" aria-labelledby="pg-hist" style={{ marginTop: 40 }}>
        <h2 className="mc-h3" id="pg-hist">Recent training</h2>
        {events.length ? (
          <ol className="mc-history">
            {events.map((ev, i) => (
              <li key={`${ev.at}-${i}`}>
                <time dateTime={new Date(ev.at).toISOString()}>{relativeDay(ev.at)}</time>
                <div>{describe(ev, snap)}{ev.note && <em>“{ev.note}”</em>}</div>
              </li>
            ))}
          </ol>
        ) : <div className="mc-empty" style={{ marginTop: 14 }}>Your training history will appear here after your first round.</div>}
      </section>
    </div>
  );
}
