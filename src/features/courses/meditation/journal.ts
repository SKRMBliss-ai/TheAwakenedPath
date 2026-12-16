import { useCallback, useEffect, useState } from 'react';
import { addDoc, collection, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore';
import { db } from '../../../firebase';
import { useAuth } from '../../auth/AuthContext';
import { dayKey } from './results';

// The course's self-discovery journal. Entries go into the person's one Journal
// (users/{uid}/journal), marked with `source` so this screen can list its own.

export const SOURCE = 'meditation-journal';

export interface Draft {
  feeling: string;
  body: string;
  thought: string;
  next: string;
  /** Everything written, ready to read back. */
  text: string;
}

export interface Entry { id: string; text: string; feeling: string; day: string; at: number }

export function useJournal() {
  const { user } = useAuth();
  const uid = user?.uid;
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    if (!uid) return;
    const q = query(collection(db, 'users', uid, 'journal'), where('source', '==', SOURCE));
    return onSnapshot(q, (s) => {
      setEntries(s.docs.map((d) => {
        const x = d.data();
        const at: number = x.createdAt?.toMillis?.() ?? Date.now();
        return { id: d.id, text: x.reflections || '', feeling: x.emotions || '', day: dayKey(new Date(at)), at };
      }).sort((a, b) => b.at - a.at));
    }, () => undefined);
  }, [uid]);

  const save = useCallback(async (d: Draft) => {
    if (!uid) throw new Error('Please sign in to save your entry.');
    const now = new Date();
    await addDoc(collection(db, 'users', uid, 'journal'), {
      date: now.toLocaleDateString(), time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), duration: '',
      thoughts: d.thought, emotions: d.feeling, bodyArea: '', bodySensations: d.body, cognitiveDistortion: '', guidance: d.next,
      reflections: d.text, polarity: 'neutral', source: SOURCE, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
  }, [uid]);

  return { entries, save };
}
