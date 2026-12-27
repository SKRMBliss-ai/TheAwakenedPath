import { collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, type Timestamp } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { todayKey } from '../practice-path/dailyRhythm';
import { GAMES, type GameId } from './scale';
import type { GymData } from './store';
import { dropInvite } from './invite';

/**
 * Sharing with friends. Each person has a circle: gymCircles/{uid}, holding a
 * secret invite code, the friends let in, and which exercises were done.
 * firestore.rules is what keeps it private; nothing here is trusted to.
 */
export interface Keep { id: string; day: string; kind: string; title: string; lines: string[] }
export interface Post { id: string; from: string; name: string; day: string; kind: string; at: number }
export interface Friend { uid: string; name: string; seesMine: boolean }

const KIND = { reality: 'Virtual Reality', lens: 'Visionary Lens' };
/** Everything pictured, newest first, in one shape. */
export function keepsOf(d: GymData): Keep[] {
  return [
    ...d.book.map((p) => ({ id: p.id, day: p.day, kind: GAMES.aspects.name, title: p.subject, lines: p.aspects })),
    ...d.wants.map((w) => ({ id: w.id, day: w.day, kind: w.area, title: `I want ${w.want}`, lines: w.because.map((b) => `…because ${b}`) })),
    ...d.pages.map((p) => ({ id: p.id, day: p.day, kind: 'Want and Believe', title: p.desire, lines: [...p.want.map((x) => `I want this: ${x}`), ...p.believe.map((x) => `I believe: ${x}`)] })),
    ...d.box.filter((c) => c.text).map((c) => ({ id: c.id, day: c.day, kind: 'Creation Box', title: c.text, lines: [] })),
    ...d.sessions.map((s) => ({ id: s.id, day: s.day, kind: KIND[s.game], title: s.title, lines: s.lines })),
  ].sort((a, b) => b.id.localeCompare(a.id));
}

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

/** What my friends have been doing lately. Someone who hasn't let me in is simply skipped. */
export async function friendsFeed(list: Friend[]): Promise<Post[]> {
  const each = await Promise.all(list.map(async (f) => {
    try {
      const snap = await getDocs(query(posts(f.uid), orderBy('at', 'desc'), limit(20)));
      return snap.docs.filter((d) => !d.data().title).map((d): Post => {
        // Only the name of the exercise is ever taken from here.
        const v = d.data() as { day: string; kind: string; at: Timestamp | null };
        return { id: d.id, from: f.uid, name: f.name, day: v.day, kind: v.kind, at: v.at?.toMillis() ?? 0 };
      });
    } catch { return []; }
  }));
  return each.flat().sort((a, b) => b.at - a.at).slice(0, 50);
}

/** These are for hard moments. Naming them would tell friends how someone is feeling. */
const QUIET: GameId[] = ['ladder', 'tuner', 'priority', 'lens', 'sift'];
/** Lets friends know an exercise was done today: its name, and never a word written in it. */
export function tellFriends(uid: string, game: GameId): Promise<void> {
  const quiet = QUIET.includes(game);
  const day = todayKey();
  // The empty title and lines are required by firestore.rules, which refuses anything else.
  return setDoc(doc(posts(uid), `${day}-${quiet ? 'quiet' : game}`), {
    name: myName(), day, kind: quiet ? 'A quiet practice' : GAMES[game].name, title: '', lines: [], at: serverTimestamp(),
  });
}
/** Takes back what friends can see: all of it, or only entries from when words could be shared. */
export async function takeBack(uid: string, onlyWords = false): Promise<void> {
  const mine = await getDocs(posts(uid));
  await Promise.all(mine.docs.filter((d) => !onlyWords || d.data().title).map((d) => deleteDoc(d.ref)));
}
