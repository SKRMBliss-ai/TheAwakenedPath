import { useEffect, useState } from 'react';

/** Seconds spent, counting only while `running`. */
export function useSeconds(running: boolean): number {
  const [s, setS] = useState(0);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setS((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  return s;
}

export const clock = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** What the workshop window shows. */
export type Sky = 'dawn' | 'day' | 'dusk' | 'night';
export const skyAt = (hour: number): Sky => (hour < 5 || hour >= 20 ? 'night' : hour < 9 ? 'dawn' : hour < 17 ? 'day' : 'dusk');
