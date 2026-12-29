import { useLayoutEffect, useRef, type RefObject } from 'react';
import { LOWEST } from './scale';

/** What every ladder in the gym shares: where its rungs are, and how the small sun climbs them. */

export const LEVELS = Array.from({ length: LOWEST }, (_, i) => i + 1);
export const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Unhurried: a longer climb takes a little longer. */
export const climbTime = (rungs: number) => (still() ? 200 : Math.min(2600, 900 + rungs * 220));

export const rungIn = (list: HTMLElement | null, l: number) => list?.querySelector<HTMLElement>(`[data-rung="${l}"]`);
/** The middle of a rung, down from the top of the ladder. */
const middleOf = (list: HTMLElement | null, l: number) => { const li = rungIn(list, l)?.parentElement; return li ? li.offsetTop + li.offsetHeight / 2 : 0; };

/** Keeps the sun beside rung `at`, wherever a panel has pushed that to, and climbs when it changes. Null while nobody is on the ladder. */
export function useClimber(list: RefObject<HTMLElement | null>, sun: RefObject<HTMLElement | null>, at: number | null) {
  const last = useRef(at);
  useLayoutEffect(() => {
    sun.current?.getAnimations().forEach((a) => a.cancel());
    const before = last.current;
    last.current = at;
    if (at === null) return;
    const put = () => { sun.current?.style.setProperty('transform', `translateY(${middleOf(list.current, at)}px)`); };
    put();
    if (before !== null && before !== at) {
      const from = middleOf(list.current, before), to = middleOf(list.current, at), n = Math.abs(before - at);
      sun.current?.animate(Array.from({ length: n * 2 + 1 }, (_, i) => ({ transform: `translateY(${from + ((to - from) * i) / (n * 2)}px) rotate(${i % 2 ? (i % 4 === 1 ? 7 : -7) : 0}deg)` })), { duration: climbTime(n), easing: 'ease-in-out' });
    }
    const watch = new ResizeObserver(put);
    if (list.current) watch.observe(list.current);
    return () => watch.disconnect();
  }, [at, list, sun]);
}
