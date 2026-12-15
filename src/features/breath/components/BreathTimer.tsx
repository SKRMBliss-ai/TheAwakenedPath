import { useEffect } from 'react';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../../../firebase';
import { todayKey } from '../../practice-path/dailyRhythm';

/**
 * The /breathwork timer inside Mind Gym. It is the same page (embed mode, no
 * site header or footer), so there is only one timer to maintain. A finished
 * session is logged like other practice: a `journey` entry (counts towards the
 * app streak) and today's `breath` tick.
 */
export default function BreathTimer({ uid }: { uid?: string | null }) {
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== 'breath-done' || !uid) return;
      const date = todayKey();
      Promise.all([
        addDoc(collection(db, 'users', uid, 'journey'), { type: 'breathing', seconds: Number(e.data.seconds) || 0, createdAt: serverTimestamp() }),
        setDoc(doc(db, 'users', uid, 'practiceDays', date), { date, breath: true, updatedAt: Date.now() }, { merge: true }),
      ]).catch((err) => console.warn('Could not log the breathing session', err));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [uid]);

  return <iframe src="/breathwork?embed=1" title="Guided breathing timer" allow="screen-wake-lock" className="block w-full rounded-2xl border-0" style={{ height: 'calc(100dvh - 140px)', minHeight: 520 }} />;
}
