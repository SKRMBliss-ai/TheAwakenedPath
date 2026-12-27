import { collection, deleteDoc, doc, getDoc, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, type Timestamp } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import type { GymData } from './store';
import { dropInvite } from './invite';

/**
 * Sharing with friends. Each person has a circle: gymCircles/{uid}, holding a
 * secret invite code, the friends let in, and the entries chosen to be shown.
 * firestore.rules is what keeps it private; nothing here is trusted to.
 */
export interface Keep { id: string; day: string; kind: string; title: string; lines: string[] }
export interface Post extends Keep { from: string; name: string; at: number }
export interface Friend { uid: string; name: string; seesMine: boolean }

const KIND = { rampage: 'Appreciation', reality: 'Virtual Reality', ladder: 'Relief Ladder', lens: 'Visionary Lens', sift: 'Weekly sift' };
/** Everything saved, newest first, in one shape. Ladder climbs and weekly sifts are never offered for sharing. */
export function keepsOf(d: GymData): Keep[] {
  return [
    ...d.wants.map((w) => ({ id: w.id, day: w.day, kind: w.area, title: `I want ${w.want}`, lines: w.because.map((b) => `…because ${b}`) })),
    ...d.pages.map((p) => ({ id: p.id, day: p.day, kind: 'Want and Believe', title: p.desire, lines: [...p.want.map((x) => `I want this: ${x}`), ...p.believe.map((x) => `I believe: ${x}`)] })),
    ...d.box.filter((c) => c.text).map((c) => ({ id: c.id, day: c.day, kind: 'Creation Box', title: c.text, lines: [] })),
    ...d.segments.map((s) => ({ id: s.id, day: s.day, kind: `Intention: ${s.moment}`, title: `I intend ${s.intention}`, lines: [] })),
    ...d.sessions.map((s) => ({ id: s.id, day: s.day, kind: KIND[s.game], title: s.title, lines: s.lines })),
  ].sort((a, b) => b.id.localeCompare(a.id));
}
export const canShare = (k: Keep): boolean => k.kind !== KIND.ladder && k.kind !== KIND.sift;

const NAME = 'mg-friend-name';
const accountName = () => auth.currentUser?.displayName?.trim().split(/\s+/)[0] ?? '';
/** An email sign-up has no name, so those people are asked for one. */
export const needsName = (): boolean => !accountName();
export const typedName = (): string => { try { return localStorage.getItem(NAME) ?? ''; } catch { return ''; } };
export const keepName = (name: string): void => { try { localStorage.setItem(NAME, name); } catch { /* not kept */ } };
export const myName = (): string => (accountName() || typedName().trim() || 'A friend').slice(0, 40);

const circle = (uid: string) => doc(db, 'gymCircles', uid);
const friends = (uid: string) => collection(db, 'gymCircles', uid, 'friends');
const posts = (uid: string) => collection(db, 'gymCircles', uid, 'posts');
const following = (uid: string) => collection(db, 'users', uid, 'alignmentFollowing');

const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(36).padStart(2, '0')).join('');

/** My invite link, making my circle the first time. `fresh` retires the old link. */
export async function inviteLink(uid: string, fresh = false): Promise<string> {
  const had = fresh ? undefined : (await getDoc(circle(uid))).data()?.code as string | undefined;
  const code = had ?? newCode();
  await setDoc(circle(uid), { name: myName(), code });
  return `${location.origin}/mindgym?tab=alignment&friend=${uid}.${code}`;
}

/** Joins a friend's circle and, if wanted, lets them into mine. Fails when the link is out of date. */
export async function accept(me: string, them: { uid: string; code: string }, seeMine: boolean): Promise<string> {
  await setDoc(doc(friends(them.uid), me), { name: myName(), code: them.code });
  const name = ((await getDoc(circle(them.uid))).data()?.name as string | undefined) ?? 'A friend';
  await setDoc(doc(following(me), them.uid), { name });
  if (seeMine) {
    await inviteLink(me);
    await setDoc(doc(friends(me), them.uid), { name });
  }
  dropInvite();
  return name;
}

/** Everyone I can see or who can see me. */
export async function listFriends(me: string): Promise<Friend[]> {
  const [followed, allowed] = await Promise.all([getDocs(following(me)), getDocs(friends(me))]);
  const all = new Map<string, Friend>();
  followed.forEach((d) => all.set(d.id, { uid: d.id, name: d.data().name as string, seesMine: false }));
  allowed.forEach((d) => all.set(d.id, { uid: d.id, name: d.data().name as string, seesMine: true }));
  return [...all.values()];
}

/** Stops it both ways: they lose sight of mine, and I stop seeing theirs. */
export async function removeFriend(me: string, them: string): Promise<void> {
  await deleteDoc(doc(friends(me), them));
  await deleteDoc(doc(following(me), them));
  // My seat in their circle, if I have one.
  await deleteDoc(doc(friends(them), me)).catch(() => {});
}

/** The newest things my friends chose to show. Someone who hasn't let me in is simply skipped. */
export async function friendsFeed(list: Friend[]): Promise<Post[]> {
  const each = await Promise.all(list.map(async (f) => {
    try {
      const snap = await getDocs(query(posts(f.uid), orderBy('at', 'desc'), limit(20)));
      return snap.docs.map((d): Post => {
        const v = d.data() as Omit<Post, 'id' | 'from' | 'at'> & { at: Timestamp | null };
        return { ...v, name: f.name, id: d.id, from: f.uid, at: v.at?.toMillis() ?? 0 };
      });
    } catch { return []; }
  }));
  return each.flat().sort((a, b) => b.at - a.at).slice(0, 50);
}

export const share = (uid: string, k: Keep): Promise<void> => setDoc(doc(posts(uid), k.id), {
  name: myName(), day: k.day, kind: k.kind.slice(0, 60), title: k.title.slice(0, 300), lines: k.lines.slice(0, 12).map((l) => l.slice(0, 300)), at: serverTimestamp(),
});
export const unshare = (uid: string, id: string): Promise<void> => deleteDoc(doc(posts(uid), id));
export const watchShared = (uid: string, on: (ids: Set<string>) => void): (() => void) =>
  onSnapshot(posts(uid), (s) => on(new Set(s.docs.map((d) => d.id))), () => on(new Set()));
