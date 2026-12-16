import { httpsCallable } from 'firebase/functions';
import { functions } from '../../../firebase';
import type { ActionName, ActionResult, ItemDetail, Snapshot } from './types';

const callable = httpsCallable<Record<string, unknown>, unknown>(functions, 'meditationCourse');

const tz = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; }
};

// A blocked or slow sign-in check can leave a call waiting with no answer, so
// reads give up after a while and the screen can offer "Try again".
function inTime<T>(call: Promise<T>, ms = 20000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject({ code: 'functions/deadline-exceeded' }), ms);
    call.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

export async function getCourse(): Promise<Snapshot> {
  const res = await inTime(callable({ action: 'get', tz: tz() }));
  return res.data as Snapshot;
}

export async function getItem(itemId: string): Promise<ItemDetail> {
  const res = await inTime(callable({ action: 'item', itemId }));
  return (res.data as { item: ItemDetail }).item;
}

export async function act(action: ActionName, payload: { itemId?: string; slotId?: string; note?: string } = {}): Promise<ActionResult> {
  const res = await callable({ action, tz: tz(), ...payload });
  return res.data as ActionResult;
}

/** A calm, plain-language message for any failure. */
export function friendlyError(e: unknown): { code: string; message: string } {
  const err = e as { code?: string; message?: string };
  const code = (err?.code || '').replace('functions/', '');
  if (code === 'unauthenticated') return { code, message: 'Please sign in to open the course.' };
  if (code === 'permission-denied') return { code, message: err.message || 'This part of the course is not available yet.' };
  if (code === 'failed-precondition') return { code, message: err.message || 'That step is not available right now.' };
  if (code === 'unavailable' || code === 'deadline-exceeded') return { code, message: 'We could not reach the course. Check your connection and try again.' };
  return { code: code || 'unknown', message: 'Something went wrong. Please try again in a moment.' };
}
