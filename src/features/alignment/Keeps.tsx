import { useCallback, useEffect, useState } from 'react';
import { Screen } from './kit';
import type { Gym } from './store';
import { LOWEST, emotion, predominant, shortEmotion, warmth } from './scale';
import { accept, friendsFeed, inviteLink, keepName, keepsOf, listFriends, needsName, removeFriend, typedName, share, unshare, watchShared, type Friend, type Keep, type Post } from './sharing';
import { dropInvite, pendingInvite } from './invite';

const Entry = ({ k, by, children }: { k: Keep; by?: string; children?: React.ReactNode }) => (
  <li className="ag-keep">
    <p className="ag-keep-kind">{by ? `${by} · ` : ''}{k.kind} · {k.day}</p>
    <p className="ag-keep-title">{k.title}</p>
    {k.lines.map((l, i) => <p key={i}>{l}</p>)}
    {children}
  </li>
);

function NameBox() {
  const [name, setName] = useState(typedName);
  if (!needsName()) return null;
  return <label className="ag-name">Your first name, as friends see it
    <input className="ag-link-box" value={name} maxLength={40} autoComplete="given-name" onChange={(e) => { setName(e.target.value); keepName(e.target.value); }} /></label>;
}

/** A friend's invitation, waiting for a yes. */
export function Invite({ uid, onJoined }: { uid: string; onJoined: () => void }) {
  const [invite, setInvite] = useState(() => { const p = pendingInvite(); return p && p.uid !== uid ? p : null; });
  const [seeMine, setSeeMine] = useState(true);
  const [note, setNote] = useState('');
  if (!invite) return null;
  const no = () => { dropInvite(); setInvite(null); };
  const yes = () => {
    setNote('Joining…');
    accept(uid, invite, seeMine).then(() => { setInvite(null); onJoined(); })
      .catch((err) => { console.warn('Could not join', err); setNote('That didn’t work. The link may be out of date, or you’re offline. Ask your friend for a new one.'); });
  };
  return (
    <section className="ag-invite" aria-label="Invitation from a friend">
      <p><b>A friend has invited you</b> to see what they share from the Alignment Gym.</p>
      <NameBox />
      <label><input type="checkbox" checked={seeMine} onChange={(e) => setSeeMine(e.target.checked)} /> Let them see what I choose to share too</label>
      <div className="ag-actions">
        <button type="button" className="ag-main" onClick={yes}>Join them</button>
        <button type="button" className="ag-link" onClick={no}>No thank you</button>
      </div>
      <p role="status">{note}</p>
    </section>
  );
}

/** How they have mostly felt lately, and each recent check-in as a small sun: higher is lighter. */
function MyState({ gym }: { gym: Gym }) {
  const recent = gym.data.states.slice(-14);
  const mostly = predominant(gym.data.states.map((s) => s.level));
  if (mostly === null) return null;
  return (
    <section className="ag-state" aria-label="My state">
      <p className="ag-keep-kind">{recent.length === 1 ? 'Your first check-in' : `Mostly, over your last ${recent.length} check-ins`}</p>
      <p className="ag-keep-title">{emotion(mostly)}</p>
      <ol aria-label="Recent check-ins, oldest first">{recent.map((s) => (
        <li key={s.id} title={`${s.day}: ${shortEmotion(s.level)}`}><i style={{ bottom: `${warmth(s.level) * 100}%` }} /><span className="sr-only">{s.day}: {shortEmotion(s.level)}, {s.level} of {LOWEST}</span></li>))}</ol>
      <p className="ag-timer">Only you see this. It can’t be shared.</p>
    </section>
  );
}

function Mine({ gym, uid }: { gym: Gym; uid: string }) {
  const [shared, setShared] = useState<Set<string>>(new Set());
  const [note, setNote] = useState('');
  useEffect(() => watchShared(uid, setShared), [uid]);
  const keeps = keepsOf(gym.data);
  const toggle = (k: Keep) => {
    setNote('');
    (shared.has(k.id) ? unshare(uid, k.id) : share(uid, k))
      .catch((err) => { console.warn('Could not change sharing', err); setNote('That didn’t save. Please check your connection and try again.'); });
  };
  if (!keeps.length) return <><MyState gym={gym} /><p className="ag-lead">No visions yet. Paint one in the Workshop, or picture a scene, and it will be here next time.</p></>;
  return (
    <>
      <MyState gym={gym} />
      <p className="ag-timer">Only you see your visions, unless you tap Share. Friends then see those words and your first name.</p>
      <NameBox />
      <p className="ag-nudge" role="status">{note}</p>
      <ul className="ag-keeps">{keeps.map((k) => (
        <Entry key={k.id} k={k}>
          <button type="button" className={shared.has(k.id) ? 'ag-main' : 'ag-soft'} aria-pressed={shared.has(k.id)} onClick={() => toggle(k)}>{shared.has(k.id) ? 'Shared · tap to stop' : 'Share with friends'}</button>
        </Entry>
      ))}</ul>
    </>
  );
}

function Friends({ uid }: { uid: string }) {
  const [state, setState] = useState<{ friends: Friend[]; feed: Post[] } | null>(null);
  const [link, setLink] = useState('');
  const [note, setNote] = useState('');
  const fail = (err: unknown) => { console.warn('Friends', err); setNote('Friends couldn’t be reached just now. Please try again shortly.'); };
  const load = useCallback(() => {
    listFriends(uid).then(async (friends) => setState({ friends, feed: await friendsFeed(friends) })).catch(fail);
  }, [uid]);
  useEffect(load, [load]);

  const invite = async (fresh = false) => {
    setNote('');
    try {
      const url = await inviteLink(uid, fresh);
      setLink(url);
      if (navigator.share) await navigator.share({ title: 'Join me in the Alignment Gym', url }).catch(() => {});
      else await navigator.clipboard.writeText(url).then(() => setNote('Link copied. Send it to a friend.')).catch(() => setNote('Copy the link below and send it to a friend.'));
    } catch (err) { fail(err); }
  };
  const remove = (f: Friend) => {
    if (!window.confirm(`Remove ${f.name}? You’ll stop seeing what each other shares.`)) return;
    removeFriend(uid, f.uid).then(load).catch(fail);
  };

  return (
    <>
      <Invite uid={uid} onJoined={load} />
      <NameBox />
      <button type="button" className="ag-main" onClick={() => void invite()}>Invite a friend</button>
      <p className="ag-nudge" role="status">{note}</p>
      {link && <>
        <input className="ag-link-box" readOnly value={link} aria-label="Your invite link" onFocus={(e) => e.target.select()} />
        <p className="ag-timer">Anyone with this link can see what you share. <button type="button" className="ag-inline" onClick={() => void invite(true)}>Make a new link</button> to retire this one.</p>
      </>}
      {!state && !note && <p role="status">Looking for your friends…</p>}
      {state && <>
        {state.feed.length
          ? <ul className="ag-keeps">{state.feed.map((p) => <Entry key={`${p.from}-${p.id}`} k={p} by={p.name} />)}</ul>
          : <p className="ag-lead">{state.friends.length ? 'Nothing shared yet. Yours could be the first.' : 'Invite someone, and what they share will appear here.'}</p>}
        {state.friends.length > 0 && <details className="ag-all"><summary>My friends ({state.friends.length})</summary>
          <ul className="ag-keeps">{state.friends.map((f) => <li key={f.uid} className="ag-keep"><p className="ag-keep-title">{f.name}</p><p>{f.seesMine ? 'Can see what you share' : 'You see theirs; they don’t see yours'}</p>
            <button type="button" className="ag-soft" onClick={() => remove(f)}>Remove</button></li>)}</ul></details>}
      </>}
    </>
  );
}

export function Keeps({ gym, uid, start, onBack }: { gym: Gym; uid: string; start: 'mine' | 'friends'; onBack: () => void }) {
  const [tab, setTab] = useState(start);
  return (
    <Screen title={tab === 'mine' ? 'My state and visions' : 'Friends'} lead={tab === 'mine' ? 'How you’ve been feeling, and what you’ve been picturing. Your other answers aren’t saved.' : 'What your friends chose to share, to keep you inspired.'}>
      <div className="ag-chips" role="group" aria-label="Show">
        <button type="button" aria-pressed={tab === 'mine'} onClick={() => setTab('mine')}>Mine</button>
        <button type="button" aria-pressed={tab === 'friends'} onClick={() => setTab('friends')}>Friends</button>
      </div>
      {tab === 'mine' ? <Mine gym={gym} uid={uid} /> : <Friends uid={uid} />}
      <button type="button" className="ag-link" onClick={onBack}>Back to the games</button>
    </Screen>
  );
}
