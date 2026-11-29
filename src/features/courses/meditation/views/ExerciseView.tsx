import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import { VideoSlot } from '../components/VideoSlot';
import { itemById, itemLabel, nextOf, phaseOf, previousOf, progressNow, requirementText, roundNoun } from '../helpers';
import type { ActionName, ActionResult, ItemDetail, Snapshot } from '../types';

interface Props {
  snap: Snapshot;
  itemId: string;
  loadItem: (id: string) => Promise<ItemDetail>;
  run: (a: ActionName, p?: { itemId?: string; slotId?: string; note?: string }) => Promise<ActionResult>;
  go: { overview: () => void; roadmap: () => void; item: (id: string) => void; practice: (id: string) => void };
}

/**
 * One page for every kind of step: a lesson, a practice, a bootcamp day, an
 * exercise, or a module that is still being written. What it shows comes from
 * the source scripts, section by section.
 */
export function ExerciseView({ snap, itemId, loadItem, run, go }: Props) {
  const summary = itemById(snap, itemId);
  const phase = summary ? phaseOf(snap, summary.phase) : undefined;
  const [detail, setDetail] = useState<ItemDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [slot, setSlot] = useState<string>('explain');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    loadItem(itemId).then((d) => { if (live) { setDetail(d); setSlot(d.videos[0]?.id ?? 'explain'); } })
      .catch((e: { message: string }) => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [itemId, loadItem]);

  if (!summary) return null;
  const isExercise = summary.kind === 'exercise';
  const soon = !!summary.comingSoon;
  const prev = previousOf(snap, itemId);
  const next = nextOf(snap, itemId);
  const need = summary.roundsRequired ?? 0;
  const now = progressNow(summary);
  const done = summary.status === 'done';
  const related = summary.relatedExercise ? itemById(snap, summary.relatedExercise) : undefined;

  const complete = async () => {
    setBusy(true);
    try { await run('completeLesson', { itemId }); } catch (e) { setError((e as { message: string }).message); } finally { setBusy(false); }
  };

  const activeVideo = detail?.videos.find((v) => v.id === slot) ?? detail?.videos[0];

  const primary = soon ? (
    <button className="mc-btn mc-btn--block mc-btn--ghost" onClick={go.roadmap}>Back to the roadmap</button>
  ) : isExercise ? (
    <button className="mc-btn mc-btn--block" onClick={() => go.practice(itemId)}>
      {done ? 'Practise again' : now > 0 ? 'Continue practice' : 'Start practice'} <ArrowRight size={18} aria-hidden="true" />
    </button>
  ) : done ? (
    next && next.status !== 'locked' && next.status !== 'soon' ? (
      <button className="mc-btn mc-btn--block" onClick={() => go.item(next.id)}>Next: {itemLabel(next)} <ArrowRight size={18} aria-hidden="true" /></button>
    ) : <button className="mc-btn mc-btn--block mc-btn--ghost" onClick={go.roadmap}>Back to the roadmap</button>
  ) : (
    <button className="mc-btn mc-btn--block" onClick={complete} disabled={busy}>Mark as done <Check size={18} aria-hidden="true" /></button>
  );

  return (
    <div className="mc-appear">
      <div className="mc-top">
        <nav aria-label="Breadcrumb">
          <ol className="mc-crumbs">
            <li><button onClick={go.overview}>The Meditation Course</button></li>
            <li><button onClick={go.roadmap}>Roadmap</button></li>
            <li><span aria-current="page">{itemLabel(summary)}</span></li>
          </ol>
        </nav>
        <button className="mc-btn mc-btn--ghost mc-btn--sm" onClick={go.roadmap}><ArrowLeft size={16} aria-hidden="true" /> Back to roadmap</button>
      </div>

      <div className="mc-ex">
        <article>
          <header className="mc-ex__head">
            {summary.number != null && <div className="mc-ex__num" aria-hidden="true">{String(summary.number).padStart(2, '0')}</div>}
            <span className="mc-kicker mc-kicker--champ">{phase?.kicker}</span>
            <h1 className="mc-h1" style={{ fontSize: 'clamp(2rem, 5.2vw, 3.1rem)' }}>{summary.title}</h1>
            <div className="mc-hero__meta" style={{ marginTop: 16 }}>
              <span className="mc-chip">{itemLabel(summary)}</span>
              {summary.episode && <span className="mc-chip">{summary.episode}</span>}
              {soon ? <span className="mc-chip mc-chip--warn">Script in development</span>
                : done ? <span className="mc-chip mc-chip--ok"><Check size={12} aria-hidden="true" /> Completed</span>
                : <span className="mc-chip mc-chip--lav">In progress</span>}
              {isExercise && !soon && summary.roundKind === 'session' && <span className="mc-chip">{Math.round((summary.sessionSeconds || 600) / 60)}-minute sessions</span>}
              {isExercise && !soon && summary.roundKind === 'count' && <span className="mc-chip">10-minute app session</span>}
            </div>
          </header>

          {error && <div className="mc-error" role="alert">{error}</div>}
          {!detail && !error && <div className="mc-skeleton" aria-busy="true" aria-label="Loading" />}

          {detail && (
            <>
              <section aria-labelledby="ex-learn">
                <h2 className="mc-kicker" id="ex-learn">{isExercise ? 'The goal' : 'In this step'}</h2>
                <p className="mc-lead" style={{ marginTop: 12 }}>{detail.objective}</p>
                {detail.framingNote && <p className="mc-toast" style={{ marginTop: 16 }}>{detail.framingNote}</p>}
                {soon && (
                  <div className="mc-toast" role="status" style={{ marginTop: 16 }}>
                    This module’s script is still being written, so it can’t be started yet. It opens after you complete Exercise 10 and graduate Phase 1. Here is what it will cover.
                  </div>
                )}
              </section>

              {/* Watch */}
              <section className="mc-section" aria-labelledby="ex-watch" style={{ marginTop: 40 }}>
                <h2 className="mc-kicker" id="ex-watch">Watch</h2>
                <div style={{ marginTop: 14 }}>
                  {detail.videos.length > 1 && (
                    <div role="tablist" aria-label="Video" className="mc-vtabs">
                      {detail.videos.map((v) => (
                        <button key={v.id} role="tab" aria-selected={slot === v.id} onClick={() => setSlot(v.id)}>
                          {v.id === 'explain' ? 'The episode' : v.id === 'practice' ? 'Practice with me' : 'Video'}
                        </button>
                      ))}
                    </div>
                  )}
                  {activeVideo && (
                    <>
                      <VideoSlot
                        key={activeVideo.id + (activeVideo.videoId ?? '')}
                        videoId={activeVideo.videoId}
                        title={activeVideo.title}
                        onOpen={() => { void run('openVideo', { itemId, slotId: activeVideo.id }).catch(() => undefined); }}
                      />
                      <div className="mc-video__cap">
                        <span className="mc-small">{activeVideo.title}</span>
                        {activeVideo.opened && <span className="mc-small" style={{ color: 'var(--mc-ok)' }}>Watched</span>}
                      </div>
                    </>
                  )}
                </div>
              </section>

              {/* The lesson / explanation, in the source's own sections */}
              {detail.sections.map((s, i) => (
                <section key={i} className="mc-section" aria-labelledby={`sec-${i}`} style={{ marginTop: 40 }}>
                  <h2 className="mc-h3" id={`sec-${i}`} style={{ fontSize: '1.25rem' }}>{s.title}</h2>
                  <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
                    {s.paragraphs.map((p, j) => <p key={j} className="mc-p" style={{ color: 'var(--mc-text)', opacity: 0.92, fontSize: '1.04rem' }}>{p}</p>)}
                    {s.bullets.length > 0 && <ul className="mc-list" style={{ marginTop: 4 }}>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
                  </div>
                </section>
              ))}

              {/* Before you start */}
              {isExercise && !soon && detail.preparation && detail.preparation.length > 0 && (
                <section className="mc-section" aria-labelledby="ex-prep" style={{ marginTop: 40 }}>
                  <h2 className="mc-kicker" id="ex-prep">Before you start the timer</h2>
                  <ol className="mc-steps">{detail.preparation.map((s, i) => <li key={i}><span>{s}</span></li>)}</ol>
                </section>
              )}

              {/* How to practise */}
              {isExercise && !soon && detail.steps && detail.steps.length > 0 && (
                <section className="mc-section" aria-labelledby="ex-how" style={{ marginTop: 40 }}>
                  <h2 className="mc-kicker" id="ex-how">How to practise</h2>
                  <ol className="mc-steps">{detail.steps.map((s, i) => <li key={i}><span>{s}</span></li>)}</ol>
                </section>
              )}

              {/* Rules */}
              {isExercise && !soon && (
                <section className="mc-section" aria-labelledby="ex-rules" style={{ marginTop: 40 }}>
                  <h2 className="mc-kicker" id="ex-rules">The rules of this exercise</h2>
                  <div className="mc-panel" style={{ marginTop: 14 }}>
                    <dl className="mc-facts">
                      <div className="mc-fact"><dt>The Reset Rule</dt><dd>{detail.resetRule}</dd></div>
                      <div className="mc-fact"><dt>The unlock benchmark</dt><dd>{detail.unlockBenchmark}</dd></div>
                      {detail.unlocks && <div className="mc-fact"><dt>What opens next</dt><dd>{detail.unlocks}</dd></div>}
                    </dl>
                  </div>
                  <details className="mc-acc" style={{ marginTop: 12 }}>
                    <summary>{snap.course.reset.heading}</summary>
                    <div className="mc-acc__body">
                      {snap.course.reset.paragraphs.map((p, i) => <p key={i} className="mc-p" style={{ marginTop: i ? 10 : 0 }}>{p}</p>)}
                    </div>
                  </details>
                  {detail.tips && detail.tips.length > 0 && (
                    <details className="mc-acc">
                      <summary>Tips from the course</summary>
                      <div className="mc-acc__body"><ul>{detail.tips.map((d) => <li key={d}>{d}</li>)}</ul></div>
                    </details>
                  )}
                </section>
              )}

              {/* Completion */}
              {!soon && (
                <section className="mc-section" aria-labelledby="ex-done" style={{ marginTop: 40 }}>
                  <h2 className="mc-kicker" id="ex-done">What counts as complete</h2>
                  <p className="mc-p" style={{ marginTop: 10, color: 'var(--mc-text)', opacity: 0.92 }}>{detail.completion}</p>
                  {related && related.status !== 'locked' && (
                    <button className="mc-btn mc-btn--ghost mc-btn--sm" style={{ marginTop: 16 }} onClick={() => go.item(related.id)}>
                      Practise {itemLabel(related)}: {related.title} <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  )}
                </section>
              )}
            </>
          )}
          <div className="mc-ex-pad" />
        </article>

        {/* Aside: where you are + what to do */}
        <aside className="mc-aside" aria-label="Your progress on this step">
          <div className="mc-panel">
            {isExercise && !soon && need > 0 ? (
              <>
                <span className="mc-kicker">{done ? 'Completed' : 'Progress to unlock'}</span>
                <p className="mc-count" aria-live="polite" style={{ marginTop: 8 }}>{done ? need : now}<small> / {need}</small></p>
                <div className="mc-dots" role="progressbar" aria-valuemin={0} aria-valuemax={need} aria-valuenow={done ? need : now} aria-label={`${done ? need : now} of ${need} ${roundNoun(summary)}`}>
                  {Array.from({ length: need }).map((_, i) => <i key={i} data-on={done || i < now ? '1' : '0'} />)}
                </div>
                <p className="mc-small">{requirementText(summary)}</p>
                {summary.progress && summary.progress.resets > 0 && (
                  <p className="mc-small" style={{ marginTop: 6 }}>{summary.progress.resets} reset{summary.progress.resets > 1 ? 's' : ''} so far. Every student has them.</p>
                )}
              </>
            ) : (
              <span className="mc-kicker">{soon ? 'In development' : done ? 'Completed' : itemLabel(summary)}</span>
            )}
            <div style={{ marginTop: 16 }}>{primary}</div>
          </div>

          <div className="mc-panel" style={{ display: 'grid', gap: 8 }}>
            {prev && prev.status !== 'locked' && (
              <button className="mc-link" onClick={() => go.item(prev.id)}><ArrowLeft size={15} aria-hidden="true" /> Previous: {itemLabel(prev)}</button>
            )}
            {next && (next.status === 'locked'
              ? <span className="mc-small" style={{ display: 'flex', gap: 8, alignItems: 'center', minHeight: 44 }}><Lock size={14} aria-hidden="true" /> Next: {itemLabel(next)} is locked</span>
              : <button className="mc-link" onClick={() => go.item(next.id)}>Next: {itemLabel(next)} <ArrowRight size={15} aria-hidden="true" /></button>)}
            <button className="mc-link" onClick={go.roadmap}>Return to the roadmap</button>
          </div>
        </aside>
      </div>

      {/* Mobile: the one action that matters, always in reach */}
      <div className="mc-sticky">{primary}</div>
    </div>
  );
}
