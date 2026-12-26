import { useCallback, useEffect, useRef, useState } from 'react';
import { act as callAct, friendlyError, getCourse, getItem } from './api';
import type { ActionName, ActionResult, ItemDetail, Snapshot } from './types';

/**
 * Loads the course outline and progress from the server, and runs progress
 * actions through it. Every action returns the new snapshot, so the screen
 * updates from one source of truth and nothing is re-fetched.
 */
export function useMeditationCourse() {
  const [snap, setSnapRaw] = useState<Snapshot | null>(null);
  // serverNow - local clock at the moment a snapshot arrived: lets timers follow the server's clock.
  const [clockOffset, setClockOffset] = useState(0);
  const setSnap = useCallback((s: Snapshot) => { setClockOffset(s.serverNow - Date.now()); setSnapRaw(s); }, []);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const alive = useRef(true);

  const fetchCourse = useCallback(async () => {
    try {
      const s = await getCourse();
      if (alive.current) setSnap(s);
    } catch (e) {
      if (alive.current) setError(friendlyError(e));
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [setSnap]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    await fetchCourse();
  }, [fetchCourse]);

  useEffect(() => {
    alive.current = true;
    getCourse()
      .then((s) => { if (alive.current) setSnap(s); })
      .catch((e) => { if (alive.current) setError(friendlyError(e)); })
      .finally(() => { if (alive.current) setLoading(false); });
    return () => { alive.current = false; };
  }, [setSnap]);

  /** Runs an action; resolves with the result, or throws a friendly error object. */
  const run = useCallback(async (
    action: ActionName,
    payload: { itemId?: string; slotId?: string; note?: string } = {},
  ): Promise<ActionResult> => {
    try {
      const res = await callAct(action, payload);
      if (alive.current) setSnap(res.snapshot);
      return res;
    } catch (e) {
      throw friendlyError(e);
    }
  }, [setSnap]);

  const loadItem = useCallback(async (id: string): Promise<ItemDetail> => {
    try { return await getItem(id); } catch (e) { throw friendlyError(e); }
  }, []);

  return { snap, clockOffset, loading, error, reload: load, run, loadItem };
}
