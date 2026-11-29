import type { ItemSummary, Phase, Snapshot } from './types';

// Lands on checkout with a note that the visitor is unlocking this course.
export const UPGRADE_HREF = '/pricing?select=membership_monthly&from=meditation-course';

/** "Exercise 3", "Module 12" or "Lesson". */
export function itemLabel(it: Pick<ItemSummary, 'kind' | 'number' | 'phase'>): string {
  if (it.kind === 'lesson' || it.number == null) return 'Lesson';
  return it.phase === 'phase2' ? `Module ${it.number}` : `Exercise ${it.number}`;
}

export function requirementText(it: Pick<ItemSummary, 'requirement' | 'roundsRequired'>): string {
  if (!it.roundsRequired) return '';
  return it.requirement === 'sessions'
    ? `${it.roundsRequired} completed sessions`
    : `${it.roundsRequired} flawless rounds in a row`;
}

export function progressNow(it: ItemSummary): number {
  const p = it.progress;
  if (!p) return 0;
  return it.requirement === 'sessions' ? p.sessions : p.streak;
}

export function fmtClock(totalSec: number): string {
  const s = Math.max(0, Math.ceil(totalSec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function roundLength(sec?: number | null): string {
  if (!sec) return '';
  if (sec < 60) return `${sec} sec`;
  const m = Math.floor(sec / 60); const r = sec % 60;
  return r ? `${m} min ${r} sec` : `${m} min`;
}

export function relativeDay(ms: number, now = Date.now()): string {
  const d = new Date(ms); const n = new Date(now);
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(n) - start(d)) / 86400000);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return `${diff} days ago`;
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export type PhaseState = 'done' | 'current' | 'locked';
export function phaseState(snap: Snapshot, phase: Phase): PhaseState {
  const items = snap.items.filter((i) => i.phase === phase.id);
  if (items.length && items.every((i) => i.status === 'done')) return 'done';
  const cur = snap.items.find((i) => i.status === 'open' && i.id === snap.summary?.currentId);
  if (cur && cur.phase === phase.id) return 'current';
  if (snap.access === 'full' && items.some((i) => i.status !== 'locked')) return 'current';
  return 'locked';
}

export const itemById = (snap: Snapshot, id: string | null | undefined) =>
  (id ? snap.items.find((i) => i.id === id) : undefined) ?? undefined;

export function phaseOf(snap: Snapshot, id: string): Phase | undefined {
  return snap.phases.find((p) => p.id === id);
}

/** The thing "Continue" should open. */
export function continueTarget(snap: Snapshot): ItemSummary | undefined {
  return itemById(snap, snap.summary?.currentId) ?? undefined;
}

export function previousOf(snap: Snapshot, id: string): ItemSummary | undefined {
  const i = snap.items.findIndex((x) => x.id === id);
  return i > 0 ? snap.items[i - 1] : undefined;
}
export function nextOf(snap: Snapshot, id: string): ItemSummary | undefined {
  const i = snap.items.findIndex((x) => x.id === id);
  return i >= 0 ? snap.items[i + 1] : undefined;
}
