import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import { VideoSlot } from '../components/VideoSlot';
import { itemById, itemLabel, nextOf, phaseOf, previousOf, progressNow, requirementText, roundLength } from '../helpers';
import type { ActionName, ActionResult, ItemDetail, Snapshot } from '../types';

interface Props {
  snap: Snapshot;
  itemId: string;
  loadItem: (id: string) => Promise<ItemDetail>;
  run: (a: ActionName, p?: { itemId?: string; slotId?: string; note?: string }) => Promise<ActionResult>;
  go: { overview: () => void; roadmap: () => void; item: (id: string) => void; practice: (id: string) => void };
}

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
  const prev = previousOf(snap, itemId);
  const next = nextOf(snap, itemId);
  const need = summary.roundsRequired ?? 0;
  const now = progressNow(summary);
  const done = summary.status === 'done';
  const unit = summary.requirement === 'sessions' ? 'sessions' : 'flawless rounds';

  const completeLesson = async () => {
    setBusy(true);
    try { await run('completeLesson', { itemId }); } catch (e) { setError((e as { message: string }).message); } finally { setBusy(false); }
  };

  const activeVideo = detail?.videos.find((v) => v.id === slot) ?? detail?.videos[0];

  const primary = isExercise ? (
    <button className="mc-btn mc-btn--block" onClick={() => go.practice(itemId)}>
      {done ? 'Practise again' : now > 0 ? 'Continue practice' : 'Start practice'} <ArrowRight size={18} aria-hidden="true" />
    </button>
  ) : done ? (
    next && next.status !== 'locked' ? (
      <button className="mc-btn mc-btn--block" onClick={() => go.item(next.id)}>Next <ArrowRight size={18} aria-hidden="true" /></button>
    ) : <button className="mc-btn mc-btn--block mc-btn--ghost" onClick={go.roadmap}>Back to the roadmap</button>
  ) : (
    <button className="mc-btn mc-btn--block" onClick={completeLesson} disabled={busy}>Mark lesson complete <Check size={18} aria-hidden="true" /></button>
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
              {isExercise && summary.roundSeconds && <span className="mc-chip">{roundLength(summary.roundSeconds)} per round</span>}
              {done ? <span className="mc-chip mc-chip--ok"><Check size={12} aria-hidden="true" /> Completed</span> : <span className="mc-chip mc-chip--lav">In progress</span>}
              {isExercise && summary.resetBehavior === 'gentle' && <span className="mc-chip">Observation practice</span>}
            </div>
          </header>

          {error && <div className="mc-error" role="alert">{error}</div>}
          {!detail && !error && <div className="mc-skeleton" aria-busy="true" aria-label="Loading exercise" />}

          {detail && (
            <>
              {/* 1 · Learn */}
              <section aria-labelledby="ex-learn">
                <h2 className="mc-kicker" id="ex-learn">Learn</h2>
                <dl className="mc-facts" style={{ marginTop: 14 }}>
                  <div className="mc-fact"><dt>Objective</dt><dd>{detail.objective}</dd></div>
                  {detail.skill && <div className="mc-fact"><dt>Skill you are training</dt><dd>{detail.skill}</dd></div>}
                  {detail.whyFollows && <div className="mc-fact"><dt>Why this comes now</dt><dd>{detail.whyFollows}</dd></div>}
                </dl>
              </section>

              {/* 2 · Watch */}
              <section className="mc-section" aria-labelledby="ex-watch" style={{ marginTop: 40 }}>
                <h2 className="mc-kicker" id="ex-watch">Watch</h2>
                <div style={{ marginTop: 14 }}>
                  {detail.videos.length > 1 && (
                    <div role="tablist" aria-label="Video" className="mc-vtabs">
                      {detail.videos.map((v) => (
                        <button key={v.id} role="tab" aria-selected={slot === v.id} onClick={() => setSlot(v.id)}>
                          {v.id === 'explain' ? 'Explained' : v.id === 'practice' ? 'Practice with me' : 'Video'}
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

              {/* Lesson body */}
              {detail.body && (
                <section className="mc-section" aria-labelledby="ex-body" style={{ marginTop: 40 }}>
                  <h2 className="mc-kicker" id="ex-body">The lesson</h2>
                  <div style={{ display: 'grid', gap: 16, marginTop: 16 }}>
                    {detail.body.map((p, i) => <p key={i} className="mc-lead" style={{ margin: 0, fontSize: '1.08rem' }}>{p}</p>)}
                  </div>
                  <p className="mc-small" style={{ marginTop: 18 }}>{detail.completion}</p>
                </section>
              )}

              {/* 3 · Practise */}
              {detail.steps && (
                <section className="mc-section" aria-labelledby="ex-how" style={{ marginTop: 40 }}>
                  <h2 className="mc-kicker" id="ex-how">How to practise</h2>
                  <ol className="mc-steps">{detail.steps.map((s, i) => <li key={i}><span>{s}</span></li>)}</ol>
                </section>
              )}

              {/* 4 · The rules of this exercise */}
              {isExercise && (
                <section className="mc-section" aria-labelledby="ex-rules" style={{ marginTop: 40 }}>
                  <h2 className="mc-kicker" id="ex-rules">The rules of this exercise</h2>
                  <div className="mc-panel" style={{ marginTop: 14 }}>
                    <dl className="mc-facts">
                      <div className="mc-fact"><dt>Round length</dt><dd>{detail.duration}</dd></div>
                      <div className="mc-fact"><dt>{detail.resetBehavior === 'gentle' ? 'If your attention leaves' : 'The Reset Rule'}</dt><dd>{detail.resetRule}</dd></div>
                      <div className="mc-fact"><dt>{detail.resetBehavior === 'gentle' ? 'A counted session' : 'A flawless round'}</dt><dd>{detail.flawless}</dd></div>
                      <div className="mc-fact"><dt>Progression</dt><dd>{detail.progression}</dd></div>
                      <div className="mc-fact"><dt>Completion</dt><dd>{detail.completion}</dd></div>
                      {detail.unlocks && <div className="mc-fact"><dt>What opens next</dt><dd>{detail.unlocks}</dd></div>}
                    </dl>
                  </div>
                </section>
              )}

              {/* 5 · Help */}
              {isExercise && (
                <section className="mc-section" aria-label="Help" style={{ marginTop: 28 }}>
                  {detail.difficulties && (
                    <details className="mc-acc">
                      <summary>Common difficulties</summary>
                      <div className="mc-acc__body"><ul>{detail.difficulties.map((d) => <li key={d}>{d}</li>)}</ul></div>
                    </details>
                  )}
                  {detail.whenLost && (
                    <details className="mc-acc">
                      <summary>When your concentration is lost</summary>
                      <div className="mc-acc__body"><ul>{detail.whenLost.map((d) => <li key={d}>{d}</li>)}</ul></div>
                    </details>
                  )}
                </section>
              )}

              {/* Phase 2: what is experienced vs established */}
              {detail.evidence && (
                <section className="mc-section" aria-labelledby="ex-ev" style={{ marginTop: 40 }}>
                  <h2 className="mc-kicker mc-kicker--champ" id="ex-ev">Experience, observation and evidence</h2>
                  <p className="mc-p" style={{ marginTop: 8 }}>So you always know what is personal experience and what is established, this module separates the two.</p>
                  <div className="mc-evidence">
                    <div><b>What you may experience</b><span>{detail.evidence.experienced}</span></div>
                    <div><b>What you observe and record</b><span>{detail.evidence.observed}</span></div>
                    <div><b>Hypothesis, not established fact</b><span>{detail.evidence.hypothesis}</span></div>
                    <div><b>What is scientifically established</b><span>{detail.evidence.established}</span></div>
                  </div>
                </section>
              )}
            </>
          )}
          <div className="mc-ex-pad" />
        </article>

        {/* Aside: where you are + what to do */}
        <aside className="mc-aside" aria-label="Your progress on this exercise">
          <div className="mc-panel">
            {isExercise && need > 0 ? (
              <>
                <span className="mc-kicker">{done ? 'Completed' : summary.requirement === 'sessions' ? 'Sessions toward completion' : 'Progress to unlock'}</span>
                <p className="mc-count" aria-live="polite" style={{ marginTop: 8 }}>{done ? need : now}<small> / {need}</small></p>
                <div className="mc-dots" role="progressbar" aria-valuemin={0} aria-valuemax={need} aria-valuenow={done ? need : now} aria-label={`${done ? need : now} of ${need} ${unit}`}>
                  {Array.from({ length: need }).map((_, i) => <i key={i} data-on={done || i < now ? '1' : '0'} />)}
                </div>
                <p className="mc-small">{requirementText(summary)}</p>
                {summary.progress && summary.progress.resets > 0 && (
                  <p className="mc-small" style={{ marginTop: 6 }}>{summary.progress.resets} reset{summary.progress.resets > 1 ? 's' : ''} so far. Every student has them.</p>
                )}
              </>
            ) : (
              <span className="mc-kicker">{done ? 'Lesson complete' : 'Lesson'}</span>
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
