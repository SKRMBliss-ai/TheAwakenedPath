import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import './meditation/meditation-course.css';
import { useMeditationCourse } from './meditation/useMeditationCourse';
import { continueTarget } from './meditation/helpers';
import { Landing } from './meditation/views/Landing';
import { TodayCard } from './meditation/views/TodayCard';
import { RoadmapView } from './meditation/views/RoadmapView';
import { ProgressView } from './meditation/views/ProgressView';
import { ExerciseView } from './meditation/views/ExerciseView';
import { PracticeView } from './meditation/views/PracticeView';
import { Outline, OutlineButton, OutlineSheet } from './meditation/components/Outline';

type Route =
  | { name: 'overview' } | { name: 'roadmap' } | { name: 'progress' }
  | { name: 'item'; id: string } | { name: 'practice'; id: string };

const TOP: Route['name'][] = ['overview', 'roadmap', 'progress'];

/**
 * The Meditation Course. The server decides what this person may see: members
 * get the full course, everyone else gets the locked preview. The screens only
 * render what comes back.
 */
export function MeditationCourse({ onReturn }: { onReturn?: () => void }) {
  const { snap, clockOffset, loading, error, reload, run, loadItem } = useMeditationCourse();
  const [route, setRoute] = useState<Route>({ name: 'overview' });
  const [busy, setBusy] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const [sheet, setSheet] = useState(false);

  // The persistent outline rail needs room beside the content. Measure the space
  // the course really has (Mind Gym's own sidebar takes some), not the screen.
  useEffect(() => {
    const el = top.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 1120));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Start every screen at the top, without motion for people who prefer less.
  useEffect(() => {
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    top.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }, [route]);

  const go = useMemo(() => ({
    overview: () => setRoute({ name: 'overview' }),
    roadmap: () => setRoute({ name: 'roadmap' }),
    progress: () => setRoute({ name: 'progress' }),
    item: (id: string) => setRoute({ name: 'item', id }),
    practice: (id: string) => setRoute({ name: 'practice', id }),
  }), []);

  const begin = async () => {
    if (!snap) return;
    setBusy(true);
    try {
      if (!snap.enrolled) await run('enroll');
    } catch { /* enrolment also happens on the first round; carry on */ }
    setBusy(false);
    const t = continueTarget(snap);
    go.item(t ? t.id : snap.items[0].id);
  };

  const full = snap?.access === 'full';
  const activeId = route.name === 'item' || route.name === 'practice' ? route.id : null;
  const showRail = !!snap && full && wide && route.name !== 'practice';

  return (
    <div className="mc-root" ref={top} data-rail={showRail ? '1' : '0'}>
      <div className="mc-wrap">
        {route.name !== 'practice' && (
          <div className="mc-top">
            {onReturn ? (
              <button className="mc-btn mc-btn--ghost mc-btn--sm" onClick={onReturn} aria-label="Back to Mind Gym"><ArrowLeft size={16} aria-hidden="true" /> Back</button>
            ) : <span />}
            {snap && full && !showRail && <OutlineButton snap={snap} onClick={() => setSheet(true)} />}
            {full && (
              <nav aria-label="Course sections">
                <div className="mc-seg">
                  {TOP.map((n) => (
                    <button key={n} aria-current={route.name === n || (n === 'roadmap' && route.name === 'item') ? 'page' : undefined} onClick={() => setRoute({ name: n } as Route)}>
                      {n === 'overview' ? 'Overview' : n === 'roadmap' ? 'Roadmap' : 'Progress'}
                    </button>
                  ))}
                </div>
              </nav>
            )}
          </div>
        )}

        {loading && !snap && <div className="mc-skeleton" role="status" aria-label="Loading the course" />}

        {error && !snap && (
          <div className="mc-error" role="alert">
            <p className="mc-h3">{error.message}</p>
            <div style={{ marginTop: 14 }}><button className="mc-btn mc-btn--sm" onClick={() => void reload()}>Try again</button></div>
          </div>
        )}

        <div className={showRail ? 'mc-shell' : undefined}>
          {showRail && snap && <aside className="mc-rail"><Outline snap={snap} activeId={activeId} onOpen={go.item} /></aside>}
          <div className="mc-main">
        {snap && full && snap.enrolled && route.name === 'overview' && <div style={{ marginBottom: 28 }}><TodayCard snap={snap} onOpen={go.item} /></div>}
        {snap && route.name === 'overview' && <Landing snap={snap} onBegin={begin} onOpenRoadmap={go.roadmap} busy={busy} />}
        {snap && full && route.name === 'roadmap' && <RoadmapView snap={snap} onOpen={go.item} />}
        {snap && full && route.name === 'progress' && <ProgressView snap={snap} onOpen={go.item} />}
        {snap && full && route.name === 'item' && (
          <ExerciseView key={route.id} snap={snap} itemId={route.id} loadItem={loadItem} run={run} go={go} />
        )}
        {snap && full && route.name === 'practice' && (
          <PracticeView
            snap={snap} clockOffset={clockOffset} itemId={route.id} loadItem={loadItem} run={run}
            go={{ exercise: go.item, roadmap: go.roadmap, practice: go.practice }}
          />
        )}
          </div>
        </div>
        {/* A preview user can never be routed past the overview. */}
        {snap && !full && route.name !== 'overview' && <Landing snap={snap} onBegin={begin} onOpenRoadmap={go.roadmap} busy={busy} />}
      </div>
      {snap && full && <OutlineSheet snap={snap} activeId={activeId} open={sheet && !showRail} onClose={() => setSheet(false)} onOpen={go.item} />}
    </div>
  );
}

export default MeditationCourse;
