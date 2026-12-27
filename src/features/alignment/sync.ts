import { useEffect } from 'react';
import { collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { EMPTY, type GymData } from './store';
import { unshare } from './sharing';

/**
 * One document per entry under users/{uid}/alignment, which only that account
 * may read or write. One each, so a box full of pictures never outgrows the
 * size limit of a single document.
 */
const LISTS = ['states', 'likes', 'box', 'wants', 'pages', 'sessions'] as const;
type Kind = (typeof LISTS)[number] | 'days';
interface Entry { kind: Kind; value: unknown }

/** Older entries on a device may still hold reasons. Those stay on that device. */
const visionOnly = (d: GymData): GymData => ({
  ...d, wants: d.wants.map((w) => ({ ...w, because: [] })), pages: d.pages.map((p) => ({ ...p, want: [], believe: [] })),
});

function flatten(full: GymData): Map<string, Entry> {
  const d = visionOnly(full);
  const all = new Map<string, Entry>();
  for (const kind of LISTS) for (const item of d[kind]) all.set(item.id, { kind, value: item });
  for (const [day, counts] of Object.entries(d.days)) all.set(`day-${day}`, { kind: 'days', value: { day, ...counts } });
  return all;
}

function rebuild(entries: [string, Entry][], local: GymData): GymData {
  const out: GymData = { states: [], days: {}, likes: [], box: [], wants: [], pages: [], segments: local.segments, sessions: [] };
  // Ids begin with the time they were made, so sorting by id keeps the order.
  for (const [, { kind, value }] of [...entries].sort(([a], [b]) => a.localeCompare(b))) {
    if (kind === 'days') {
      const { day, relief, segments } = value as { day: string; relief: number; segments: number };
      out.days[day] = { relief, segments };
    } else if (LISTS.includes(kind)) (out[kind] as unknown[]).push(value);
  }
  out.wants = out.wants.map((w) => ({ ...w, because: local.wants.find((x) => x.id === w.id)?.because ?? [] }));
  out.pages = out.pages.map((p) => { const l = local.pages.find((x) => x.id === p.id); return l ? { ...p, want: l.want, believe: l.believe } : p; });
  return out;
}

const mine = (uid: string) => collection(db, 'users', uid, 'alignment');
const warn = (what: string) => (err: unknown) => console.warn(what, err);

function write(uid: string, id: string, entry: Entry) {
  // Firestore refuses `undefined`, which a card without a picture has.
  void setDoc(doc(mine(uid), id), JSON.parse(JSON.stringify(entry)) as Entry).catch(warn('Could not save to your account'));
}

/** Copies just what changed. Writes made offline are queued and sent later. */
export function pushChanges(uid: string, before: GymData, after: GymData): void {
  const was = flatten(before);
  const is = flatten(after);
  for (const [id, entry] of is) if (JSON.stringify(was.get(id)) !== JSON.stringify(entry)) write(uid, id, entry);
  for (const [id, entry] of was) {
    if (is.has(id)) continue;
    void deleteDoc(doc(mine(uid), id)).catch(warn('Could not remove from your account'));
    // Something taken back must not stay on show to friends.
    if (entry.kind !== 'days' && entry.kind !== 'states') void unshare(uid, id).catch(warn('Could not stop sharing'));
  }
}

/**
 * Brings the account's copy to this device. The first time, whatever was only
 * on this device is sent up; after that the account is the truth, so something
 * removed on one device stays removed on the others.
 */
export function useAccountSync(uid: string | null | undefined, key: string, setData: (d: GymData) => void): void {
  useEffect(() => {
    if (!uid) return;
    const flag = `${key}:synced`;
    return onSnapshot(mine(uid), { includeMetadataChanges: true }, (snap) => {
      // A cached answer may be incomplete: wait for the server before trusting it.
      if (snap.metadata.fromCache) return;
      const remote = snap.docs.map((d): [string, Entry] => [d.id, d.data() as Entry]);
      let local: GymData;
      try { local = { ...EMPTY, ...JSON.parse(localStorage.getItem(key) ?? '{}') as Partial<GymData> }; }
      catch { return; }
      if (!localStorage.getItem(flag)) {
        const have = new Set(remote.map(([id]) => id));
        for (const [id, entry] of flatten(local)) if (!have.has(id)) { write(uid, id, entry); remote.push([id, entry]); }
      }
      const next = rebuild(remote, local);
      try { localStorage.setItem(key, JSON.stringify(next)); localStorage.setItem(flag, '1'); } catch { /* full: show it anyway */ }
      setData(next);
    }, warn('Could not load your saved answers'));
  }, [uid, key, setData]);
}
