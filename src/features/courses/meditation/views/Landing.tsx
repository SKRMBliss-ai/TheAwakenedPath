import { ArrowRight, Lock } from 'lucide-react';
import { Artwork } from '../components/Artwork';
import { Ring } from '../components/Ring';
import { UPGRADE_HREF, continueTarget, itemLabel, phaseState } from '../helpers';
import type { Snapshot } from '../types';

interface Props {
  snap: Snapshot;
  onBegin: () => void;
  onOpenRoadmap: () => void;
  busy: boolean;
}

/** Course landing — the same page for members (Begin/Continue) and for the locked preview (Unlock). */
export function Landing({ snap, onBegin, onOpenRoadmap, busy }: Props) {
  const { course } = snap;
  const full = snap.access === 'full';
  const exercises = snap.items.filter((i) => i.kind === 'exercise');
  const p1 = exercises.filter((i) => i.phase === 'phase1');
  const p2 = exercises.filter((i) => i.phase === 'phase2');
  const sum = snap.summary;
  const target = continueTarget(snap);
  const started = full && snap.enrolled && (sum?.doneCount ?? 0) + (snap.items.some((i) => (i.progress?.attempts ?? 0) > 0) ? 1 : 0) > 0;
  const phase1Done = p1.filter((i) => i.status === 'done').length;
  const currentRing = p1.findIndex((i) => i.status === 'open');
  const phase2Open = p2.some((i) => i.status === 'open' || i.status === 'done');
  const bootcampDays = snap.items.filter((i) => i.phase === 'bootcamp').length;

  return (
    <div className="mc-appear">
      {/* Hero */}
      <header className="mc-hero">
        <div>
          <span className="mc-premium"><Lock size={11} aria-hidden="true" /> Premium</span>
          <h1 className="mc-h1">{course.title}</h1>
          <p className="mc-h2" style={{ color: 'var(--mc-champ)', fontStyle: 'italic', fontWeight: 300 }}>{course.subtitle}</p>
          <p className="mc-lead" style={{ marginTop: 18 }}>{course.intro[0]}</p>
          <p className="mc-p" style={{ marginTop: 12 }}>{course.intro[1]}</p>

          <div className="mc-hero__meta">
            <span className="mc-chip">{bootcampDays}-day bootcamp</span>
            <span className="mc-chip">{p1.length} exercises in Phase 1</span>
            <span className="mc-chip">{p2.length} Phase 2 modules planned</span>
            <span className="mc-chip">{course.duration}</span>
          </div>

          {full ? (
            <>
              {started && sum && (
                <div className="mc-strip" aria-label="Your progress">
                  <Ring value={sum.doneCount} total={sum.total} size={72} sub="done" />
                  <div className="mc-strip__txt">
                    <span className="mc-kicker">Up next</span>
                    <strong>{target ? `${itemLabel(target)}${target.kind === 'exercise' ? ': ' : ' · '}${target.title}` : 'You have completed the course so far'}</strong>
                  </div>
                  <div className="mc-strip__stats">
                    <div className="mc-stat"><b>{sum.exercisesDone}/{sum.exercisesTotal}</b><span>Exercises</span></div>
                    <div className="mc-stat"><b>{sum.streakDays}</b><span>Day streak</span></div>
                  </div>
                </div>
              )}
              <div className="mc-hero__cta">
                <button className="mc-btn" onClick={onBegin} disabled={busy}>
                  {started ? 'Continue training' : 'Begin the course'} <ArrowRight size={18} aria-hidden="true" />
                </button>
                <button className="mc-btn mc-btn--ghost" onClick={onOpenRoadmap}>See the roadmap</button>
              </div>
            </>
          ) : (
            <div className="mc-locked-bar">
              <Lock size={22} color="#dcc9a8" aria-hidden="true" />
              <p><strong>This is a premium course.</strong> It is included with Mind Gym membership. Unlock it to begin training.</p>
              <a className="mc-btn mc-btn--champ" href={UPGRADE_HREF}>Unlock the course <ArrowRight size={18} aria-hidden="true" /></a>
            </div>
          )}
        </div>
        <div className="mc-hero__art" aria-hidden={false}>
          <Artwork done={phase1Done} current={currentRing} phase2Open={phase2Open} />
        </div>
      </header>

      {/* What it is */}
      <section className="mc-section" aria-labelledby="mc-what">
        <p className="mc-kicker">The course</p>
        <h2 className="mc-h2" id="mc-what">What this is</h2>
        <p className="mc-p" style={{ maxWidth: '62ch' }}>{course.whatItIs}</p>
        <p className="mc-lead" style={{ marginTop: 18, maxWidth: '62ch', fontFamily: 'var(--mc-serif)', fontSize: '1.4rem', lineHeight: 1.5, color: 'var(--mc-champ)' }}>
          {course.philosophy}
        </p>
      </section>

      {/* Learn */}
      <section className="mc-section" aria-labelledby="mc-learn">
        <p className="mc-kicker">Outcomes of the training</p>
        <h2 className="mc-h2" id="mc-learn">What you will train</h2>
        <ul className="mc-list">{course.learn.map((l) => <li key={l}>{l}</li>)}</ul>
      </section>

      {/* System */}
      <section className="mc-section" aria-labelledby="mc-sys">
        <p className="mc-kicker">How it works</p>
        <h2 className="mc-h2" id="mc-sys">The Mind Gym system</h2>
        <div className="mc-grid-3">
          {course.system.map((s, i) => (
            <div className="mc-rule" key={s.title}>
              <div className="mc-rule__n" aria-hidden="true">{i + 1}</div>
              <h3 className="mc-h3">{s.title}</h3>
              <p className="mc-p">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Phases */}
      <section className="mc-section" aria-labelledby="mc-ph">
        <p className="mc-kicker">The journey</p>
        <h2 className="mc-h2" id="mc-ph">Phase progression</h2>
        <div className="mc-grid-3">
          {snap.phases.map((ph) => {
            const state = full ? phaseState(snap, ph) : 'locked';
            const count = snap.items.filter((i) => i.phase === ph.id).length;
            return (
              <article className="mc-phase-card" data-state={full ? state : 'preview'} key={ph.id}>
                <span className="mc-kicker mc-kicker--champ">{ph.kicker}</span>
                <h3 className="mc-h3" style={{ fontSize: '1.2rem' }}>{ph.title}</h3>
                <p className="mc-p" style={{ fontSize: '0.94rem' }}>{ph.blurb}</p>
                <div style={{ marginTop: 'auto', paddingTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="mc-chip">{count} {{ welcome: 'lessons', foundations: 'practices', bootcamp: 'days', phase1: 'exercises', phase2: 'modules planned' }[ph.id] ?? 'steps'}</span>
                  {full && state === 'done' && <span className="mc-chip mc-chip--ok">Complete</span>}
                  {full && state === 'current' && <span className="mc-chip mc-chip--lav">In progress</span>}
                  {(!full || state === 'locked') && <span className="mc-chip"><Lock size={11} aria-hidden="true" /> {ph.id === 'phase2' ? 'Opens after Phase 1' : 'Premium'}</span>}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Roadmap preview */}
      <section className="mc-section" aria-labelledby="mc-road">
        <p className="mc-kicker">The path</p>
        <h2 className="mc-h2" id="mc-road">Your roadmap</h2>
        <p className="mc-p">Each exercise is earned. The next one opens only when you complete the one before it.</p>
        <div className="mc-mini" role="img" aria-label={`Roadmap: ${p1.length} exercises in Phase 1, then ${p2.length} planned modules in Phase 2`}>
          {p1.map((i) => <span key={i.id} className="mc-mini__dot" data-s={full ? i.status : 'locked'} aria-hidden="true">{i.number}</span>)}
          <span className="mc-mini__gap" aria-hidden="true" />
          {p2.map((i) => <span key={i.id} className="mc-mini__dot" data-s={full ? i.status : 'locked'} aria-hidden="true">{i.number}</span>)}
        </div>
        {full && <div style={{ marginTop: 18 }}><button className="mc-btn mc-btn--ghost mc-btn--sm" onClick={onOpenRoadmap}>Open the full roadmap <ArrowRight size={16} aria-hidden="true" /></button></div>}
      </section>

      {/* Expectations */}
      <section className="mc-section" aria-labelledby="mc-exp">
        <p className="mc-kicker">Before you begin</p>
        <h2 className="mc-h2" id="mc-exp">What to expect</h2>
        <ul className="mc-list">{course.expectations.map((l) => <li key={l}>{l}</li>)}</ul>
      </section>

      {/* Honest framing */}
      <section className="mc-section" aria-labelledby="mc-honest">
        <div className="mc-panel">
          <p className="mc-kicker mc-kicker--champ">An honest note</p>
          <h2 className="mc-h3" id="mc-honest" style={{ marginTop: 6 }}>About the language in this course</h2>
          <p className="mc-p" style={{ marginTop: 10 }}>{course.evidenceNote}</p>
        </div>
      </section>

      {!full && (
        <div className="mc-locked-bar" style={{ marginTop: 40 }}>
          <Lock size={22} color="#dcc9a8" aria-hidden="true" />
          <p>The exercise instructions, videos and your progress tracker are available to members.</p>
          <a className="mc-btn mc-btn--champ" href={UPGRADE_HREF}>Unlock the course</a>
        </div>
      )}
    </div>
  );
}
