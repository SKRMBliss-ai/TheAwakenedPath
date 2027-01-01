import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { ArrowLeft, BookHeart, Brain, BookOpen, Eye, Gauge, Gift, Glasses, Heart, Leaf, ListChecks, Palette, Signpost, Sparkle, Target, TrendingUp, Trees, type LucideIcon } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { todayKey } from '../practice-path/dailyRhythm';
import { isCrisis } from '../daily/safety';
import { GAMES, LOWEST, OPTIMISM, gentlerThan, isOpen, lifterFor, opensAt, practicesAt, routeFor, shortEmotion, streak, type GameId } from './scale';
import { newId, useGymData, type Gym } from './store';
import { GRADUAL, UNIVERSAL, evidenceFor } from './evidence';
import { Behind, Screen, type GameProps } from './kit';
import { Collect } from './Collect';
import { Door } from './honest/Door';
import { HonestCheck, type HonestStart } from './honest/HonestCheck';
import { notePlay } from './honest/log';
import { OPEN_EVENT, tookCheck, wantedCheck } from './honest/reminders';
import { FeelingFinder } from './FeelingFinder';
import { Invite, Keeps } from './Keeps';
import { pendingInvite } from './invite';
import { BookGuide, GameGuide, InfoButton, PracticeGuide } from './GameGuide';
import { isPractice, type PracticeId } from './teachings';
import { Rampage } from './games/Rampage';
import { CreationBox } from './games/CreationBox';
import { Workshop } from './games/Workshop';
import { WantBelievePages } from './games/WantBelievePages';
import { VirtualReality } from './games/VirtualReality';
import { Segments } from './games/Segments';
import { ReliefLadder } from './games/ReliefLadder';
import { Meditation } from './games/Meditation';
import { Vision } from './games/Vision';
import { Focus } from './games/Focus';
import { Lens } from './games/Lens';
import { Priority } from './games/Priority';
import { Tuner } from './games/Tuner';
import { Sift } from './games/Sift';
import { Aspects } from './games/Aspects';
import { ThoughtLab } from './games/ThoughtLab';
import { takeBack, tellFriends } from './sharing';
import { DailySoundToggle } from '../daily/DailySoundToggle';
import { Sparkles } from './Sparkles';
import { victoryChime } from './victory';
import './alignment.css';

const PLAY: Record<GameId, ComponentType<GameProps>> = {
  rampage: Rampage, box: CreationBox, workshop: Workshop, pages: WantBelievePages,
  reality: VirtualReality, segments: Segments, ladder: ReliefLadder, meditation: Meditation,
  vision: Vision, focus: Focus, lens: Lens, priority: Priority, tuner: Tuner, sift: Sift, aspects: Aspects, thoughts: ThoughtLab,
};

/** A picture for each game, so the hub can be scanned and not read. */
const ICONS: Record<GameId, LucideIcon> = {
  rampage: Heart, box: Gift, workshop: Palette, pages: BookOpen, reality: Trees, segments: Signpost, ladder: TrendingUp, meditation: Leaf,
  vision: Eye, focus: Target, lens: Glasses, priority: Sparkle, tuner: Gauge, sift: ListChecks, aspects: BookHeart, thoughts: Brain,
};

/** The relief check comes after two and a half minutes, waits for a pause in typing, and never later than three. */
const CHECK_AFTER = 150_000, CHECK_BY = 180_000, TYPING_PAUSE = 4_000;
/** These ask about relief as they go, or take thirty seconds: neither needs a second question. */
const NO_END_CHECK: GameId[] = ['ladder', 'segments', 'tuner', 'lens', 'priority', 'vision', 'aspects', 'thoughts'];

type Feeling = 'better' | 'same' | 'worse';
type View =
  | { at: 'checkin' }
  | { at: 'hub' }
  | { at: 'honest'; start: HonestStart; run: number }
  | { at: 'keeps'; tab: 'mine' | 'friends' }
  | { at: 'game'; game: GameId; run: number; seed?: string }
  | { at: 'gentle'; from: GameId }
  | { at: 'done'; summary: string; feeling?: Feeling; /** Missing when they stopped because it felt worse. */ game?: GameId }
  | { at: 'support' };

/** What the gym can be opened straight into, from the Today page. */
export type GymStart = 'mirror' | 'thoughts';

export default function AlignmentGym({ uid, start, onExit }: { uid?: string | null; start?: GymStart; onExit?: () => void }) {
  const gym = useGymData(uid);
  const [level, setLevel] = useState<number | null>(null);
  /** After "worse" the old answer no longer holds: no hub, and no wanting games, until they check in again. */
  const [stale, setStale] = useState(true);
  const [view, setView] = useState<View>(() => { return wantedCheck() === 'hour' ? { at: 'honest', start: 'hour', run: 0 } : start === 'mirror' ? { at: 'honest', start: 'home', run: 0 } : start === 'thoughts' ? { at: 'game', game: 'thoughts', run: 1 } : { at: 'checkin' }; });
  /** The relief check on top of a game; `then` holds the finished game's summary, if it has finished. */
  const [check, setCheck] = useState<null | { then?: string }>(null);
  /** The game whose "why and when" is open. */
  const [guide, setGuide] = useState<GameId | PracticeId | null>(null);
  /** Counts the victories, so each one bursts afresh. */
  const [won, setWon] = useState(0);
  const reading = useRef(false);
  useEffect(() => { reading.current = guide !== null; }, [guide]);
  const asked = useRef(false);
  const lastKey = useRef(0);
  const quiet = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  const go = useCallback((next: View) => {
    setCheck(null);
    setGuide(null);
    setView(next);
    top.current?.scrollIntoView({ block: 'start' });
    top.current?.focus({ preventScroll: true });
  }, []);

  /** A reminder was tapped: open that check, unless they are in the middle of a game. */
  const busy = view.at === 'game' || view.at === 'honest' || view.at === 'support';
  useEffect(() => {
    // Bedtime's check-in is the virtues page, which the app itself opens.
    if (wantedCheck() === 'hour') tookCheck();
    const open = () => { if (wantedCheck() !== 'hour') return; tookCheck(); if (!busy) go({ at: 'honest', start: 'hour', run: Date.now() }); };
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, [busy, go]);
  const honest = () => go({ at: 'honest', start: 'home', run: Date.now() });

  const play = (game: GameId, seed?: string) => {
    asked.current = false; quiet.current = false; lastKey.current = 0;
    go({ at: 'game', game, run: Date.now(), seed });
  };

  const run = view.at === 'game' ? view.run : 0;
  const game = view.at === 'game' ? view.game : null;
  useEffect(() => {
    // Meditation lasts exactly three minutes and is asked about when it ends, not through the silence.
    if (!run || game === 'meditation') return;
    let poll = 0;
    const start = window.setTimeout(() => {
      const latest = Date.now() + CHECK_BY - CHECK_AFTER;
      poll = window.setInterval(() => {
        if (asked.current) { window.clearInterval(poll); return; }
        if (reading.current) return;
        if (Date.now() < latest && (quiet.current || Date.now() - lastKey.current < TYPING_PAUSE)) return;
        window.clearInterval(poll);
        asked.current = true;
        setCheck({});
      }, 500);
    }, CHECK_AFTER);
    return () => { window.clearTimeout(start); window.clearInterval(poll); };
  }, [run, game]);

  /** Visions shared before friends saw only the exercise are taken back, once. */
  useEffect(() => {
    if (!uid) return;
    const done = `mg-words-back:${uid}`;
    if (localStorage.getItem(done)) return;
    takeBack(uid, true).then(() => localStorage.setItem(done, '1')).catch(() => { /* tried again next time */ });
  }, [uid]);

  /** Counts as practice for the app's streak. The game's name only, never a word anyone wrote. */
  const log = (played: GameId) => {
    notePlay(gym, played);
    if (!uid) return;
    addDoc(collection(db, 'users', uid, 'journey'), { type: 'alignment', game: played, createdAt: serverTimestamp() })
      .catch((err) => console.warn('Could not log the alignment game', err));
    if (gym.data.tell) tellFriends(uid, played).catch((err) => console.warn('Could not let friends know', err));
  };

  /** They feel lighter: count it, and make something of it. */
  const relief = () => { gym.count('relief'); setWon((n) => n + 1); victoryChime(); };

  const finish = (summary: string, landedAt?: number, feeling?: 'same') => {
    if (!game) return;
    log(game);
    if (landedAt) { setLevel(landedAt); setStale(false); }
    if (!asked.current && !NO_END_CHECK.includes(game)) { asked.current = true; setCheck({ then: summary }); return; }
    go({ at: 'done', summary, feeling, game });
  };

  const answer = (feeling: Feeling) => {
    if (!game || !check) return;
    if (feeling === 'worse') { setStale(true); go({ at: 'gentle', from: game }); return; }
    if (feeling === 'better') relief();
    if (check.then !== undefined) go({ at: 'done', summary: check.then, feeling, game });
    else setCheck(null);
  };

  const safe = (text: string): boolean => {
    if (!isCrisis(text)) return true;
    go({ at: 'support' });
    return false;
  };

  const Game = game ? PLAY[game] : null;
  /** Someone who feels better may have moved into games that were closed a minute ago. */
  const recheck = stale || (view.at === 'done' && view.feeling === 'better' && (level ?? LOWEST) > OPTIMISM);
  return (
    <div className={`ag${game === 'workshop' ? ' is-wide' : view.at === 'hub' ? ' is-hub' : ''}`} ref={top} tabIndex={-1} onInput={() => { lastKey.current = Date.now(); }}>
      <header className="ag-top">
        <h1 className={view.at === 'game' || view.at === 'honest' ? 'sr-only' : undefined}>Emotional Scale Games</h1>
        {/* Opened straight into one tool: the way back is the window's own button. */}
        {(view.at === 'game' || view.at === 'honest') && !(start && level === null) && <button type="button" className="ag-back" onClick={() => go(stale ? { at: 'checkin' } : { at: 'hub' })}><ArrowLeft size={20} aria-hidden="true" />{stale ? 'Check in' : 'All games'}</button>}
        <span className="ag-sound"><DailySoundToggle /></span>
      </header>

      {/* An invitation is answered first, whatever the mood. */}
      {view.at === 'checkin' && uid && pendingInvite() && <Invite gym={gym} uid={uid} onJoined={() => go({ at: 'keeps', tab: 'friends' })} />}
      {view.at === 'keeps' && uid && <Keeps gym={gym} uid={uid} start={view.tab} onBack={() => go(stale ? { at: 'checkin' } : { at: 'hub' })} />}
      {view.at === 'checkin' && <Door data={gym.data} onOpen={honest} />}
      {view.at === 'honest' && <HonestCheck key={view.run} gym={gym} start={view.start} safe={safe} onSupport={() => go({ at: 'support' })} onWin={() => { setWon((n) => n + 1); victoryChime(); }} onLeave={() => { if (start === 'mirror' && onExit) { onExit(); return; } go(stale ? { at: 'checkin' } : { at: 'hub' }); }} />}
      {view.at === 'checkin' && <FeelingFinder onFound={(l) => { setLevel(l); gym.update((d) => ({ ...d, states: [...d.states, { id: newId(), day: todayKey(), level: l }].slice(-200) })); setStale(false); go({ at: 'hub' }); }} onSupport={() => go({ at: 'support' })} />}
      {view.at === 'hub' && level !== null && <Hub level={level} gym={gym} safe={safe} onPlay={play} onHonest={honest} onGuide={setGuide} onKeeps={uid ? (tab) => go({ at: 'keeps', tab }) : undefined} onMove={() => go({ at: 'checkin' })} />}

      {view.at === 'game' && Game && (
        <div inert={!!check} className={check ? 'is-behind' : undefined}>
          <div className="ag-now-row"><p className="ag-now">{GAMES[view.game].name}</p><InfoButton game={view.game} onClick={() => setGuide(view.game)} /></div>
          <p className="ag-does">{GAMES[view.game].line}</p>
          <Game key={view.run} gym={gym} level={level ?? LOWEST} paused={!!check || guide !== null} safe={safe}
            onQuiet={(q) => { quiet.current = q; }} onRelief={relief} onFinish={finish}
            seed={view.seed} onInfo={setGuide} onNext={(next, seed, landedAt) => { log(view.game); if (landedAt) { setLevel(landedAt); setStale(false); } play(next, seed); }}
            onWorse={() => { log(view.game); setStale(true); go({ at: 'gentle', from: view.game }); }} />
        </div>
      )}
      {check && <ReliefCheck onAnswer={answer} />}

      {view.at === 'gentle' && (
        <Screen title="Then let’s put that one down." lead="Good to notice. Nothing to push through, and nothing went wrong. Something softer:">
          <div className="ag-list">
            {gentlerThan(view.from).map((g) => <GameButton key={g} id={g} onClick={() => play(g)} onGuide={setGuide} />)}
          </div>
          <button type="button" className="ag-link" onClick={() => go({ at: 'done', summary: 'You noticed what didn’t help and stopped. That’s the whole skill.' })}>That’s enough for now</button>
          <button type="button" className="ag-link" onClick={() => go({ at: 'support' })}>I’d rather talk to someone</button>
        </Screen>
      )}

      {view.at === 'done' && (
        <Screen title={view.feeling === 'same' ? 'Same is fine.' : 'Lovely.'} lead={view.summary}>
          <div className="ag-actions">
            <button type="button" className="ag-main" onClick={() => go(recheck ? { at: 'checkin' } : { at: 'hub' })}>
              {!recheck ? 'Play another' : level === null ? 'Find my level' : 'Check in again'}
            </button>
            {onExit && <button type="button" className="ag-soft" onClick={onExit}>That’s enough for today</button>}
          </div>
          <Tally gym={gym} />
          {view.game && view.game !== 'thoughts' && <Behind of={view.feeling === 'same' && evidenceFor(view.game) === UNIVERSAL ? GRADUAL : evidenceFor(view.game)} />}
          {view.game && view.game !== 'thoughts' && view.feeling !== 'same' && evidenceFor(view.game) !== UNIVERSAL && <p className="ag-behind-foot">“{UNIVERSAL.quote}”</p>}
        </Screen>
      )}

      {view.at === 'support' && <Support onBack={() => go({ at: 'checkin' })} />}

      {guide && isPractice(guide) && <PracticeGuide key={guide} id={guide} onClose={() => setGuide(null)} />}
      {guide === 'aspects' && <BookGuide playing={view.at === 'game'} onStart={play} onClose={() => setGuide(null)} />}
      {guide && guide !== 'aspects' && !isPractice(guide) && <GameGuide key={guide} game={guide} level={level} playing={view.at === 'game'} onStart={play} onClose={() => setGuide(null)} />}

      {won > 0 && <Sparkles key={won} />}

      <footer className="ag-credit">
        Inspired by processes described in <i>Ask and It Is Given</i> and <i>The Law of Attraction</i> by Esther and Jerry Hicks. Not affiliated with or endorsed by the authors. Hourly Self-Analysis is based on the Self Analysis Sheet in <i>The Laws of the Spirit World</i>. How you felt at each check-in, your Hourly Self-Analysis, which games you played, and what you pictured or chose to keep are saved to your account. Your other answers are not. Friends you invite can see which exercises you do, if you let them, and never your words.
      </footer>
    </div>
  );
}

function GameButton({ id, onClick, onGuide, closed, first }: { id: GameId; onClick: () => void; onGuide: (g: GameId) => void; closed?: boolean; /** The one to start with. */ first?: boolean }) {
  const g = GAMES[id], Icon = ICONS[id];
  return (
    <div className={`ag-tile${first ? ' is-first' : ''}`}>
    <button type="button" className={`ag-game${closed ? ' is-closed' : ''}`} onClick={onClick}>
      <i className="ag-icon" aria-hidden="true"><Icon size={22} /></i>{first && <em>Start here</em>}
      <strong>{g.name}</strong><span>{g.does}</span><small>{closed ? `Opens at level ${opensAt(id)}` : g.time}</small>
    </button>
    <InfoButton game={id} onClick={() => onGuide(id)} />
    </div>
  );
}

/** Scrolls a note that has just appeared fully into view. */
const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest' });

function Hub({ level, gym, safe, onPlay, onHonest, onGuide, onKeeps, onMove }: { level: number; gym: Gym; safe: (text: string) => boolean; onPlay: (g: GameId, seed?: string) => void; onHonest: () => void; onGuide: (g: GameId) => void; onKeeps?: (tab: 'mine' | 'friends') => void; onMove: () => void }) {
  const [tapped, setTapped] = useState<GameId | null>(null);
  const route = routeFor(level);
  const open = [...route.recommended, ...route.alsoOpen, ...practicesAt(level)];
  const lifter = GAMES[lifterFor(level)];
  const visions = gym.data.wants;
  const last = isOpen('vision', level) ? visions[visions.length - 1] : undefined;
  return (
    <Screen title="Pick a game" lead="Each one helps you feel a little better. Not sure? Take the gold one.">
      <section className="ag-here" aria-label="Where you are now">
        <p>You are here: <b>{shortEmotion(level)}</b><small>Level {level} of {LOWEST}{level > 1 && <> · next one up: {shortEmotion(level - 1)}</>}</small></p>
        <button type="button" className="ag-soft" onClick={onMove}>Change</button>
        <div aria-hidden="true">{Array.from({ length: LOWEST }, (_, i) => LOWEST - i).map((l) => <i key={l} className={l === level ? 'is-now' : undefined} />)}</div>
      </section>
      <div className="ag-list is-grid">{open.map((g, i) => <GameButton key={g} id={g} first={i === 0} onClick={() => onPlay(g)} onGuide={onGuide} />)}</div>
      {route.closed.length > 0 && (
        <details className="ag-all">
          <summary>{route.closed.length} more games open as you move up</summary>
          <div className="ag-list is-grid">{route.closed.map((g) => (
            <div key={g} className={tapped === g ? 'is-asked' : undefined}>
              <GameButton id={g} closed onClick={() => !isOpen(g, level) && setTapped(g)} onGuide={onGuide} />
              {/* The answer opens under the card that was tapped, where the eyes already are. */}
              <div role="status">{tapped === g && (
                <p className="ag-note" ref={reveal}>
                  {GAMES[g].name} works best once you already feel good. Try a mood-lifter first?{' '}
                  <button type="button" className="ag-inline" onClick={() => onPlay(lifter.id)}>Play {lifter.name}</button>
                  {' '}or, if you already feel lighter,{' '}
                  <button type="button" className="ag-inline" onClick={onMove}>check in again</button>.
                </p>
              )}</div>
            </div>
          ))}</div>
        </details>
      )}
      <Door data={gym.data} onOpen={onHonest} />
      {last && (
        <section className="ag-vision" aria-label="Your living vision">
          <div className="ag-now-row"><p className="ag-keep-kind">Last time you wanted · v{(last.past?.length ?? 0) + 1}</p><InfoButton game="vision" onClick={() => onGuide('vision')} /></div>
          <p className="ag-keep-title">{last.want}</p>
          <button type="button" className="ag-soft" onClick={() => onPlay('vision', last.id)}>See how it feels today</button>
        </section>
      )}
      {onKeeps && <div className="ag-actions is-pair">
        <button type="button" className="ag-soft" onClick={() => onKeeps('mine')}>My state and visions</button>
        <button type="button" className="ag-soft" onClick={() => onKeeps('friends')}>Friends</button>
      </div>}
      {/* Not at the heavy end: nobody down there should be asked to find things to like. */}
      {level <= 8 && <Collect gym={gym} safe={safe} />}
      <Tally gym={gym} />
      <Behind of={UNIVERSAL} />
    </Screen>
  );
}

function Tally({ gym }: { gym: Gym }) {
  const days = Object.entries(gym.data.days);
  const relief = days.reduce((n, [, d]) => n + d.relief, 0);
  const segments = days.reduce((n, [, d]) => n + d.segments, 0);
  if (!relief && !segments) return null;
  const run = streak(days.filter(([, d]) => d.relief + d.segments > 0).map(([k]) => k), todayKey());
  return (
    <dl className="ag-tally">
      {relief > 0 && <div><dt>{relief === 1 ? 'Relief moment' : 'Relief moments'} gained</dt><dd>{relief}</dd></div>}
      {segments > 0 && <div><dt>{segments === 1 ? 'Segment' : 'Segments'} prepaved</dt><dd>{segments}</dd></div>}
      {run > 1 && <p>{run} days of play in this run. A day off doesn’t break it.</p>}
    </dl>
  );
}

function ReliefCheck({ onAnswer }: { onAnswer: (f: Feeling) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.focus(); }, []);
  return (
    <div className="ag-check" role="dialog" aria-modal="true" aria-labelledby="ag-check-q">
      <div ref={box} tabIndex={-1}>
        <h2 id="ag-check-q" className="ag-title">Do you feel the same, better, or worse?</h2>
        <div className="ag-three">
          <button type="button" onClick={() => onAnswer('better')}>Better</button>
          <button type="button" onClick={() => onAnswer('same')}>The same</button>
          <button type="button" onClick={() => onAnswer('worse')}>Worse</button>
        </div>
        <p className="ag-lead">Any answer is a good answer. If it’s “worse”, we’ll switch to something softer.</p>
      </div>
    </div>
  );
}

/** The same people to call as the daily session. */
function Support({ onBack }: { onBack: () => void }) {
  return (
    <Screen title="Let’s stop the game here." lead="What you’re feeling matters, and you deserve support from a real person right now.">
      <div className="ag-help">
        <p>Tele-MANAS (India), free, any time:</p>
        <p className="ag-number"><a href="tel:14416">14416</a></p>
        <p>or <a href="tel:18008914416">1-800-891-4416</a>. If you are in immediate danger, call <a href="tel:112">112</a>. Outside India, contact your local emergency number.</p>
      </div>
      <button type="button" className="ag-soft" onClick={onBack}>Back to the check-in</button>
    </Screen>
  );
}
