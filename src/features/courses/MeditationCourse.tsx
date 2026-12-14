import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import './meditation/meditation-course.css';
import { PlaylistVideos } from '../videos/PlaylistVideos';
import { COURSE_PLAYLIST_ID } from '../../config/studios';
import { INTRO_VIDEO_ID } from './meditation/components/IntroVideo';
import { UPGRADE_HREF } from './meditation/helpers';
import { useMeditationCourse } from './meditation/useMeditationCourse';
import { Landing } from './meditation/views/Landing';
import { Home } from './meditation/views/Home';
import { JournalView } from './meditation/views/JournalView';
import { ExerciseView } from './meditation/views/ExerciseView';
import { PracticeView } from './meditation/views/PracticeView';
import { PathRail } from './meditation/views/PathRail';

type Route = { name: 'overview' } | { name: 'item'; id: string } | { name: 'practice'; id: string } | { name: 'journal' };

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

  // Start every screen at the top, without motion for people who prefer less.
  useEffect(() => {
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    top.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }, [route]);

  const go = useMemo(() => ({
    overview: () => setRoute({ name: 'overview' }),
    journal: () => setRoute({ name: 'journal' }),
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
    go.overview();
  };

  const full = snap?.access === 'full';
  // Members who have begun see the home screen; everyone else sees the course introduction.
  const member = !!snap && full && snap.enrolled;

  // "Your path" stays beside every screen except the timed practice, where a stray tap would lose the round.
  const rail = member && route.name !== 'practice';

  return (
    <div className="mc-root" ref={top} data-rail={rail ? '1' : '0'}>
      <div className="mc-wrap">
        {route.name === 'overview' && onReturn && (
          <div className="mc-top">
            <button className="mc-btn mc-btn--ghost mc-btn--sm" onClick={onReturn} aria-label="Back to Mind Gym"><ArrowLeft size={16} aria-hidden="true" /> Back</button>
          </div>
        )}

        {loading && !snap && (
          <div role="status">
            <p className="mc-p" style={{ marginBottom: 12, textAlign: 'center' }}>Opening your course…</p>
            <div className="mc-skeleton" />
          </div>
        )}

        {error && !snap && (
          <div className="mc-error" role="alert">
            <p className="mc-h3">{error.message}</p>
            <div style={{ marginTop: 14 }}><button className="mc-btn mc-btn--sm" onClick={() => void reload()}>Try again</button></div>
          </div>
        )}

        <div className={rail ? 'mc-shell' : undefined}>
        {snap && rail && <PathRail snap={snap} openId={route.name === 'item' ? route.id : null} onHome={go.overview} onOpen={go.item} />}
        <div className="mc-main">
        {/* A preview user can never be routed past the introduction. */}
        {snap && (!full || (route.name === 'overview' && !member)) && <Landing snap={snap} onBegin={begin} busy={busy} />}
        {snap && !full && (
          <PlaylistVideos playlistId={COURSE_PLAYLIST_ID} heading="Free videos: meditation for beginners" exclude={[INTRO_VIDEO_ID]} oldestFirst>
            <a className="mc-btn mc-btn--champ" href={UPGRADE_HREF}>Unlock the course</a>
          </PlaylistVideos>
        )}
        {snap && member && route.name === 'overview' && <Home snap={snap} onPractise={go.practice} onOpen={go.item} onJournal={go.journal} />}
        {snap && member && route.name === 'journal' && <JournalView onHome={go.overview} />}
        {snap && full && route.name === 'item' && (
          <ExerciseView key={route.id} snap={snap} itemId={route.id} loadItem={loadItem} run={run} go={go} />
        )}
        {snap && full && route.name === 'practice' && (
          <PracticeView
            key={route.id} snap={snap} clockOffset={clockOffset} itemId={route.id} loadItem={loadItem} run={run}
            go={{ home: go.overview, journal: go.journal }}
          />
        )}
        </div>
        </div>
      </div>
    </div>
  );
}

export default MeditationCourse;
