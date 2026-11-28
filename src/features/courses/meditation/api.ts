import { httpsCallable } from 'firebase/functions';
import { functions } from '../../../firebase';
import type { ActionName, ActionResult, ItemDetail, Snapshot } from './types';

const callable = httpsCallable<Record<string, unknown>, unknown>(functions, 'meditationCourse');

const tz = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; }
};

export async function getCourse(): Promise<Snapshot> {
  const res = await callable({ action: 'get', tz: tz() });
  return res.data as Snapshot;
}

export async function getItem(itemId: string): Promise<ItemDetail> {
  const res = await callable({ action: 'item', itemId });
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
