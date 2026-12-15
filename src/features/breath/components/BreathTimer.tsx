import { useEffect, useRef, useState } from 'react';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../../../firebase';
import { todayKey } from '../../practice-path/dailyRhythm';

/**
 * The /breathwork timer inside Mind Gym. It is the same page in embed mode, so
 * there is only one timer to maintain. The frame grows to fit its content (the
 * app scrolls, never the frame) and covers the screen while a session runs. A
 * finished session is logged like other practice: a `journey` entry (counts
 * towards the app streak) and today's `breath` tick.
 */
export default function BreathTimer({ uid }: { uid?: string | null }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(520);
  const [running, setRunning] = useState(false);
  const watchers = useRef<(() => void)[]>([]);

  const stopWatching = () => { watchers.current.forEach((stop) => stop()); watchers.current = []; };
  useEffect(() => stopWatching, []);

  // Same origin, so the app can watch the page's size and whether a session is on.
  const onLoad = () => {
    stopWatching();
    const inner = frame.current?.contentDocument;
    const main = inner?.querySelector('main');
    const session = inner?.getElementById('session');
    if (!main || !session) return;
    const size = new ResizeObserver(() => setHeight(Math.ceil(main.getBoundingClientRect().height) + 8));
    size.observe(main);
    const state = new MutationObserver(() => setRunning(session.classList.contains('on')));
    state.observe(session, { attributes: true, attributeFilter: ['class'] });
    watchers.current = [() => size.disconnect(), () => state.disconnect()];
  };

  // The app's own bars must not sit on top of a running session.
  useEffect(() => {
    if (!running) return;
    document.body.classList.add('breath-session');
    return () => document.body.classList.remove('breath-session');
  }, [running]);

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

  return (
    <iframe ref={frame} onLoad={onLoad} src="/breathwork?embed=1" title="Guided breathing timer" allow="screen-wake-lock" scrolling="no"
      className={running ? 'fixed inset-0 z-[200] block h-[100dvh] w-full border-0' : 'mx-auto block w-full max-w-3xl border-0'}
      style={running ? undefined : { height }} />
  );
}
