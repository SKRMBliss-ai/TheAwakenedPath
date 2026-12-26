import { useCallback, useState } from 'react';
import { todayKey } from '../practice-path/dailyRhythm';

/**
 * Everything a person writes in the Alignment Gym stays on their own device,
 * under their own account. Only the fact that a game was played is ever logged
 * to the server (see AlignmentGym's `log`), never the words.
 */
export const AREAS = ['My Body', 'My Home', 'My Relationships', 'My Work'] as const;
export type Area = (typeof AREAS)[number];

export interface BoxCard { id: string; day: string; text: string; image?: string }
export interface Want { id: string; day: string; area: Area; want: string; because: string[] }
/** Something liked during the day, waiting to be brought into the workshop. */
export interface Like { id: string; day: string; text: string }
export interface Page { id: string; day: string; desire: string; want: string[]; believe: string[] }
export interface Segment { id: string; day: string; moment: string; intention: string }

export interface GymData {
  /** Counts per day: relief moments gained and segments prepaved. */
  days: Record<string, { relief: number; segments: number }>;
  likes: Like[];
  box: BoxCard[];
  wants: Want[];
  pages: Page[];
  segments: Segment[];
}

const EMPTY: GymData = { days: {}, likes: [], box: [], wants: [], pages: [], segments: [] };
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
    const next = change(read(key));
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { return false; }
    setData(next);
    return true;
  }, [key]);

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
