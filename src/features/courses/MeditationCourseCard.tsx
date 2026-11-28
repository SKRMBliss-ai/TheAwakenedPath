import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { Lock } from 'lucide-react';
import { db } from '../../firebase';
import './meditation/meditation-course.css';

interface CardSummary { pct: number; currentTitle: string | null; doneCount: number; total: number }

/**
 * Sidebar course card. Shows PREMIUM, a lock for people without access, and a
 * progress bar for members. Progress comes from the owner-readable summary the
 * server keeps in Firestore; it is display only, and the course itself always
 * re-checks access on the server.
 */
export function MeditationCourseCard({ uid, member, active, onOpen }: { uid?: string | null; member: boolean; active: boolean; onOpen: () => void }) {
  const [sum, setSum] = useState<CardSummary | null>(null);

  useEffect(() => {
    if (!uid || !member) return;
    return onSnapshot(
      doc(db, 'users', uid, 'meditationCourse', 'state'),
      (snap) => setSum(snap.exists() ? ((snap.data().summary as CardSummary | undefined) ?? null) : null),
      () => setSum(null),
    );
  }, [uid, member]);

  const started = member && !!sum && sum.doneCount > 0;
  return (
    <button type="button" className="mc-card" data-active={active ? '1' : '0'} onClick={onOpen}
      aria-label={`The Meditation Course, premium${member ? (started ? `, ${sum!.pct} percent complete` : '') : ', locked'}`}>
      <span className="mc-card__row">
        <span className="mc-card__title">The Meditation Course</span>
        <span className="mc-card__badge">{!member && <Lock size={8} aria-hidden="true" />} Premium</span>
      </span>
      <span className="mc-card__sub" style={{ display: 'block' }}>
        {!member ? 'Train your mind like a muscle' : started ? (sum!.currentTitle ?? 'Course complete so far') : 'Train your mind like a muscle'}
      </span>
      {member && (
        <>
          <span className="mc-card__bar" style={{ display: 'block' }} aria-hidden="true"><i style={{ width: `${started ? sum!.pct : 0}%` }} /></span>
          <span className="mc-card__go" style={{ display: 'block' }}>{started ? `Continue · ${sum!.pct}%` : 'Begin'}</span>
        </>
      )}
      {!member && <span className="mc-card__go" style={{ display: 'block' }}>Preview · Unlock</span>}
    </button>
  );
}
