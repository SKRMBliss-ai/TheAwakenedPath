import { useCallback, useState } from 'react';
import { todayKey } from '../practice-path/dailyRhythm';
import { pushChanges, useAccountSync } from './sync';

/**
 * What a person writes is kept on the device and, when signed in, copied to
 * their own account (see sync.ts) so it is there next time. Friends see only
 * the single entries someone chooses to share (see sharing.ts).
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

/** What was written in a game that keeps no list of its own. */
export interface Session { id: string; day: string; game: 'rampage' | 'reality' | 'ladder' | 'lens' | 'sift'; title: string; lines: string[] }

export interface GymData {
  /** Counts per day: relief moments gained and segments prepaved. */
  days: Record<string, { relief: number; segments: number }>;
  likes: Like[];
  box: BoxCard[];
  wants: Want[];
  pages: Page[];
  segments: Segment[];
  sessions: Session[];
}

const EMPTY: GymData = { days: {}, likes: [], box: [], wants: [], pages: [], segments: [], sessions: [] };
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
