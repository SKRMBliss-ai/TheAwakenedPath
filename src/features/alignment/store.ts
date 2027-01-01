import { useCallback, useState } from 'react';
import { todayKey } from '../practice-path/dailyRhythm';
import { pushChanges, useAccountSync } from './sync';

/**
 * Kept from a session: how the person felt when they checked in, their honest
 * check-ins (the 51 points, which exist to be looked back on), which games they
 * played and when, and what they pictured (visions, scenes, box cards, pages of
 * their Book, and things they saved on purpose). Reasons, thoughts and other answers are never stored.
 * What is kept is copied to their account when signed in (see sync.ts) and
 * nobody else sees it. Friends can learn only which exercises were done
 * (sharing.ts).
 */
export const AREAS = ['My Body', 'My Home', 'My Relationships', 'My Work'] as const;
export type Area = (typeof AREAS)[number];

export interface BoxCard { id: string; day: string; text: string; image?: string }
export interface Want {
  id: string; day: string; area: Area; want: string; because: string[];
  /** Earlier wordings, oldest first. */
  past?: { day: string; want: string }[];
  /** Times held for the full 68 seconds. */
  held?: number;
}
/** Something liked during the day, waiting to be brought into the workshop. */
export interface Like { id: string; day: string; text: string }
export interface Page { id: string; day: string; desire: string; want: string[]; believe: string[] }
export interface Segment { id: string; day: string; moment: string; intention: string }

/** Something pictured: a Virtual Reality scene, or what they would prefer to see. */
export interface Session { id: string; day: string; game: 'reality' | 'lens'; title: string; lines: string[] }

/** One check-in on the 22-level scale. */
export interface State { id: string; day: string; level: number }

/** One page of the Book of Positive Aspects. */
export interface BookPage { id: string; day: string; kind: string; subject: string; aspects: string[] }

/** One honest look: after an hour, or over the whole day at night. `traits` are numbers on the 51-point sheet. */
export interface Mark { at: number; traits: number[]; /** What they would like in place of one of them. */ turn?: { trait: number; to: string }; /** Something good they saw in themselves. */ good?: string }
/** Everything honest about one day, in one entry, so hourly checks stay one document a day. */
export interface DayLog { id: string; day: string; hours: Mark[]; night?: Mark; plays?: { at: number; game: string }[] }

export interface GymData {
  log: DayLog[];
  book: BookPage[];
  /** True when friends may know which exercises were done. */
  tell?: boolean;
  states: State[];
  /** Counts per day: relief moments gained and segments prepaved. */
  days: Record<string, { relief: number; segments: number }>;
  likes: Like[];
  box: BoxCard[];
  wants: Want[];
  pages: Page[];
  /** From before answers stopped being kept. Never added to, never uploaded. */
  segments: Segment[];
  sessions: Session[];
}

export const EMPTY: GymData = { log: [], book: [], states: [], days: {}, likes: [], box: [], wants: [], pages: [], segments: [], sessions: [] };
const keyFor = (uid?: string | null) => `mg-alignment-gym:${uid || 'guest'}`;

function read(key: string): GymData {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<GymData> | null;
    return saved && typeof saved === 'object' ? { ...EMPTY, ...saved } : EMPTY;
  } catch { return EMPTY; }
}

export const newId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export function useGymData(uid?: string | null) {
  const key = keyFor(uid);
  const [data, setData] = useState<GymData>(() => read(key));

  /** Returns false when the device has no room left; nothing changes in that case. */
  const update = useCallback((change: (d: GymData) => GymData): boolean => {
    const before = read(key);
    const next = change(before);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { return false; }
    setData(next);
    if (uid) pushChanges(uid, before, next);
    return true;
  }, [key, uid]);

  useAccountSync(uid, key, setData);

  const count = useCallback((what: 'relief' | 'segments') => {
    const day = todayKey();
    update((d) => {
      const at = d.days[day] ?? { relief: 0, segments: 0 };
      return { ...d, days: { ...d.days, [day]: { ...at, [what]: at[what] + 1 } } };
    });
  }, [update]);

  return { data, update, count };
}
export type Gym = ReturnType<typeof useGymData>;

export const keepSession = (gym: Gym, game: Session['game'], title: string, lines: string[]): boolean =>
  gym.update((d) => ({ ...d, sessions: [...d.sessions, { id: newId(), day: todayKey(), game, title, lines }].slice(-100) }));

/** A photo small enough to keep on the device. */
export async function shrinkImage(file: File, max = 640): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.72);
}
