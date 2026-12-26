import { useCallback, useEffect, useState } from 'react';
import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../firebase';
import { useAuth } from '../../auth/AuthContext';
import type { ItemSummary } from './types';

// A person's own daily result for an exercise ("I counted down to 30 today").
// Stored in users/{uid}/meditationResults, which the owner-only `users/{uid}/{coll}`
// rule already allows. It is NOT part of the server's progress: the unlock rule
// (10 flawless rounds in a row, checked in the `meditationCourse` Cloud Function)
// is unchanged and never reads these.

export type Mind = 'Restless' | 'Busy' | 'Settled' | 'Still';

export interface DayResult {
  id: string;
  itemId: string;
  /** Count exercises: the number counted down to (0 = all the way). Session exercises: minutes held. */
  value: number;
  /** Reached the end of the count, or held the whole session. */
  full: boolean;
  note: string;
  /** How the mind felt, if tapped. Older entries have none. */
  mind?: Mind;
  /** Local calendar day, YYYY-MM-DD. */
  day: string;
  at: number;
}

export type ResultKind = 'count' | 'minutes';
export const resultKind = (it: Pick<ItemSummary, 'roundKind'>): ResultKind => (it.roundKind === 'count' ? 'count' : 'minutes');

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Count: lower is further. Minutes: higher is further. */
export const isBetter = (kind: ResultKind, a: number, b: number) => (kind === 'count' ? a < b : a > b);

export function describeResult(kind: ResultKind, r: Pick<DayResult, 'value' | 'full'>): string {
  if (kind === 'count') return r.full ? 'All the way down' : `Reached ${r.value}`;
  return r.full ? 'The whole session' : `${r.value} min`;
}

export function bestOf(kind: ResultKind, rs: DayResult[]): DayResult | undefined {
  return rs.reduce<DayResult | undefined>((b, r) => (!b || isBetter(kind, r.value, b.value) ? r : b), undefined);
}

/** Consecutive days with a result, counting back from today (or yesterday, if today is not logged yet). */
export function dayStreak(rs: DayResult[]): number {
  const days = new Set(rs.map((r) => r.day));
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) { n += 1; d.setDate(d.getDate() - 1); }
  return n;
}

export function useResults() {
  const { user } = useAuth();
  const uid = user?.uid;
  const [results, setResults] = useState<DayResult[]>([]);

  useEffect(() => {
    if (!uid) { setResults([]); return; }
    const q = query(collection(db, 'users', uid, 'meditationResults'), orderBy('at', 'desc'), limit(300));
    return onSnapshot(q, (s) => {
      setResults(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DayResult, 'id'>) })));
    }, () => undefined);
  }, [uid]);

  const save = useCallback(async (item: ItemSummary, value: number, full: boolean, note: string, alsoJournal: boolean, summary: string, mind?: Mind) => {
    if (!uid) throw new Error('Please sign in to save your result.');
    const now = new Date();
    await addDoc(collection(db, 'users', uid, 'meditationResults'), {
      itemId: item.id, value, full, note: note.trim().slice(0, 280), day: dayKey(now), at: now.getTime(), ...(mind ? { mind } : {}),
    });
    if (alsoJournal) {
      // Same fields the Journal reads, with a plain note; neutral so it does not tilt the love/fear trend.
      await addDoc(collection(db, 'users', uid, 'journal'), {
        date: now.toLocaleDateString(), time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), duration: '',
        thoughts: '', emotions: mind ?? '', bodyArea: '', bodySensations: '', cognitiveDistortion: '', guidance: '', polarity: 'neutral',
        reflections: `Meditation Course, ${item.title}: ${summary}.${note.trim() ? ' ' + note.trim() : ''}`,
        source: 'meditation-course', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
    }
  }, [uid]);

  return { results, save, signedIn: !!uid };
}
