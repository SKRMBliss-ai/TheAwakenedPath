import { useEffect, useState } from 'react';

export interface Pip { key: string; text: string; /** Which of the four paint colours. */ corner: number }
export interface Rolled<T extends Pip> { pool: T[]; got: T }

/** Each die stops a beat after the one before. */
const TICK = 85, FIRST_STOP = 900, BEAT = 320;

/** One die per third, so no two can land on the same idea. */
export const inThirds = <T extends Pip>(items: T[]): T[][] => [0, 1, 2].map((d) => items.filter((_, i) => i % 3 === d));

export function useDice<T extends Pip>() {
  const [rows, setRows] = useState<Rolled<T>[] | null>(null);
  const [step, setStep] = useState(0);
  const landed = rows ? Math.max(0, Math.min(rows.length, Math.floor((step * TICK - FIRST_STOP) / BEAT) + 1)) : 0;
  const rolling = !!rows && landed < rows.length;
  useEffect(() => {
    if (!rolling) return;
    const id = window.setInterval(() => setStep((s) => s + 1), TICK);
    return () => window.clearInterval(id);
  }, [rolling]);

  const roll = (pools: T[][]) => {
    setRows(pools.filter((p) => p.length).map((pool) => ({ pool, got: pool[Math.floor(Math.random() * pool.length)] })));
    // With motion turned off the dice are simply already down.
    setStep(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 999 : 0);
  };
  return { rows, step, landed, rolling, roll, close: () => setRows(null) };
}
