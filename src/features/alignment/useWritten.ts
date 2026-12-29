import { useEffect, useState } from 'react';
import { isCrisis } from '../daily/safety';
import { askOnce, wasAsked } from './better';
import { wordCount, type LadderThought } from './scale';

/** Long enough that it is a pause and not a breath between words. */
const PAUSE = 1200;

/**
 * Thoughts the AI writes from someone's own words once they pause. Words that
 * suggest someone is at risk are never sent. `round` asks for another three.
 */
export function useWritten({ ai, level, bother, thought, skip, round }: { ai: boolean; level: number; bother: string; thought: string; skip: string[]; round: number }) {
  const words = `${bother} ${thought}`.trim();
  const key = JSON.stringify([level, bother.trim(), thought.trim(), round]);
  const [got, setGot] = useState<{ key: string; lines: LadderThought[] | null }>({ key: '', lines: null });
  const asks = ai && level > 1 && wordCount(words) >= 3 && !isCrisis(words);
  useEffect(() => {
    if (!asks) return;
    let live = true;
    const timer = window.setTimeout(() => {
      void askOnce(key, level, bother, thought, skip).then((lines) => { if (live) setGot({ key, lines }); });
    }, round || wasAsked(key) ? 0 : PAUSE);
    return () => { live = false; window.clearTimeout(timer); };
    // `skip` only colours the next request; a thought being used is no reason to ask again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asks, key]);
  return { asks, waiting: asks && got.key !== key, written: (asks && got.key === key ? got.lines : null) ?? [] };
}
