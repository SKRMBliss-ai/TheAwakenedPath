import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { PenLine, RefreshCw, Search } from 'lucide-react';
import { CONTENTMENT, GAMES, LOWEST, OPTIMISM, isOpen, wordCount, type GameId, type LadderThought } from '../scale';
import { AiNote } from '../Better';
import { thoughtsAbout, useAi } from '../better';
import { useWritten } from '../useWritten';
import { rollThoughts, rungColour, rungName, rungThoughts, rungsLike } from '../rungs';
import { LEVELS, climbTime, rungIn, still, useClimber } from '../climb';
import { MiniLadder, SunFace } from '../Ladder';
import { Field, Screen, type GameProps } from '../kit';

const LIGHTER_GAMES: GameId[] = ['reality', 'aspects', 'workshop'];
const shortRung = (l: number) => rungName(l).split(' / ')[0];
type Phase = 'pick' | 'reach' | 'climb' | 'pause' | 'high';

/** Twenty-two rungs, heaviest at the bottom. A thought that feels lighter carries them up; nothing ever pushes. */
export function ReliefLadder({ level, safe, onQuiet, onRelief, onFinish, onNext }: GameProps) {
  const [phase, setPhase] = useState<Phase>('reach');
  const [now, setNow] = useState(level);
  const [start, setStart] = useState(level);
  /** The thought being tried, on the rung it leads to. */
  const [trying, setTrying] = useState<LadderThought | null>(null);
  const [bother, setBother] = useState('');
  /** An upper rung they tapped, to see only its thoughts. */
  const [aim, setAim] = useState<number>();
  const [roll, setRoll] = useState(0);
  const [seen, setSeen] = useState<string[]>([]);
  const [tried, setTried] = useState<string[]>([]);
  const [relief, setRelief] = useState(0);
  const [note, setNote] = useState('');
  const [word, setWord] = useState('');
  const [ai, setAi] = useAi();
  const list = useRef<HTMLOListElement>(null);
  const sun = useRef<HTMLElement>(null);
  const panel = useRef<HTMLLIElement>(null);
  const like = phase === 'pick' ? rungsLike(word) : [];
  const at = trying && (phase === 'climb' || phase === 'pause') ? trying.level : now;

  const rungEl = (l: number) => rungIn(list.current, l);

  useClimber(list, sun, phase === 'pick' ? null : at);

  useEffect(() => {
    onQuiet(phase === 'climb' || phase === 'pause');
    const behavior = still() ? 'auto' as const : 'smooth' as const;
    if (phase === 'climb') { rungEl(at)?.scrollIntoView({ block: 'center', behavior }); return; }
    if (phase === 'pick') { list.current?.parentElement?.scrollIntoView({ block: 'start' }); return; }
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: phase === 'pause' ? 'center' : 'start', behavior });
    // Only a new phase or a new rung moves the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, now]);

  useEffect(() => {
    if (phase !== 'climb') return;
    const timer = window.setTimeout(() => setPhase('pause'), climbTime(Math.abs(now - at)) + 150);
    return () => window.clearTimeout(timer);
  }, [phase, now, at]);

  const stand = (l: number) => { setNow(l); setStart(l); setAim(undefined); setWord(''); setNote(''); setPhase('reach'); };
  const tap = (l: number) => {
    if (phase === 'pick') stand(l);
    else if (phase === 'reach' && l < now) { setAim(l); panel.current?.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' }); }
  };
  const tryOn = (t: LadderThought) => { if (!safe(`${bother} ${t.text}`)) return; setTrying(t); setNote(''); setPhase('climb'); };
  const lighter = () => {
    if (!trying) return;
    setNow(trying.level); setTried([...tried, trying.text]); setRelief(relief + 1); setAim(undefined); setTrying(null);
    setNote(`You climbed up to ${shortRung(trying.level)}.`); onRelief();
    setPhase(trying.level <= CONTENTMENT ? 'high' : 'reach');
  };
  const notReally = () => {
    if (!trying) return;
    setTried([...tried, trying.text]); setTrying(null); setRoll(roll + 1);
    setNote('That’s fine. That one just wasn’t yours. Here are some others.'); setPhase('reach');
  };
  const done = () => onFinish(relief ? `From ${shortRung(start)} to ${shortRung(now)}, in ${relief === 1 ? 'one relief step' : `${relief} relief steps`}.` : 'You showed up and looked. That counts too.', now);

  const standing = <p className="ag-you">You’re on <b>{shortRung(now)}</b>. <button type="button" className="ag-inline" onClick={() => setPhase('pick')}>I’m on a different level</button></p>;
  let inside: ReactNode = null;
  if (phase === 'reach') {
    inside = now === 1 ? <><h3 className="ag-reach-title">You’re at the top.</h3><p>Nothing to reach for. Enjoy the view.</p>{standing}</> : (
      <Reach key={now} level={now} aim={aim} onAim={setAim} bother={bother} onBother={setBother} roll={roll} seen={seen} tried={tried} ai={ai} onAi={setAi} note={note} standing={standing} safe={safe} onTry={tryOn}
        onRoll={(shown) => { setSeen([...seen, ...shown]); setRoll(roll + 1); setNote(''); }} />
    );
  } else if (phase === 'pause' && trying) {
    inside = <Pause thought={trying.text} onYes={lighter} onNo={notReally} />;
  } else if (phase === 'high') {
    inside = (
      <>
        <p className="ag-step-won" role="status">{note}</p>
        <h3 className="ag-reach-title">{shortRung(now)}. You climbed here yourself.</h3>
        <p>You didn’t force it. You can stay on the ladder, or take this feeling into something playful.</p>
        {now > 1 && <button type="button" className="ag-main" onClick={() => { setNote(''); setPhase('reach'); }}>Keep climbing</button>}
        <div className="ag-list is-quiet">{LIGHTER_GAMES.filter((g) => isOpen(g, now)).map((g) => (
          <button key={g} type="button" className="ag-game" onClick={() => onNext(g, undefined, now)}><strong>{GAMES[g].name}</strong><span>{GAMES[g].line}</span></button>))}</div>
        {now > OPTIMISM && <p className="ag-timer">The Creative Workshop opens at Optimism, {now - OPTIMISM === 1 ? 'one level' : `${now - OPTIMISM} levels`} up.</p>}
      </>
    );
  }

  return (
    <Screen title={phase === 'pick' ? 'Which level are you on?' : 'One lighter thought at a time.'}
      lead={phase === 'pick' ? 'Tap the one that feels closest. Any level is a fine place to start.' : 'You never have to reach for joy. Only for the next slightly better-feeling thought.'}>
      {phase === 'pick' ? (
        <div className="ag-find-rung">
          <label><Search size={20} aria-hidden="true" /><input type="text" autoComplete="off" value={word} maxLength={60} aria-label="Find a feeling" placeholder="Can’t see your word? Try “sad”"
            onChange={(e) => { if (safe(e.target.value)) setWord(e.target.value); }} /></label>
          <div role="status">{like.length > 0 ? <p>Closest levels</p> : word.trim().length > 2 && <p>No close match. Try another word, or look down the ladder.</p>}</div>
          {like.length > 0 && <div className="ag-likes">{like.map((l) => <button key={l} type="button" onClick={() => { rungEl(l)?.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' }); rungEl(l)?.focus({ preventScroll: true }); }}>{shortRung(l)} <span>{l}</span></button>)}</div>}
        </div>
      ) : (
        <p className="ag-you">Started at <b>{shortRung(start)}</b>{relief > 0 && <> · <b>{relief}</b> relief {relief === 1 ? 'step' : 'steps'}</>}</p>
      )}
      <ol ref={list} className="ag-ladder" aria-label="The ladder, lightest at the top">
        {LEVELS.map((l) => {
          const here = phase !== 'pick' && l === at;
          return [
            here && inside && <li key="panel" ref={panel} className="ag-reachbox" tabIndex={-1}>{inside}</li>,
            <li key={l}>
              <button type="button" data-rung={l} style={rungColour(l)} aria-current={here ? 'step' : undefined}
                className={`${like.includes(l) ? 'is-like' : ''}${like.length && !like.includes(l) ? ' is-far' : ''}${aim === l ? ' is-aim' : ''}`}
                aria-disabled={phase === 'climb' || phase === 'pause' || phase === 'high' || (phase === 'reach' && l > now) || undefined} onClick={() => tap(l)}>
                <span>{l}</span><b>{rungName(l)}</b>
                {phase === 'pick' ? l === level && <small>Your check-in</small> : here ? <small>You are here</small> : l === start && <small>Started here</small>}
              </button>
            </li>,
          ];
        })}
        <li className="ag-climber" aria-hidden="true" hidden={phase === 'pick'}><i ref={sun}><SunFace /></i></li>
      </ol>
      <button type="button" className="ag-soft" onClick={done}>That’s enough for now</button>
    </Screen>
  );
}

/** Three or four thoughts for the rungs above, a way to roll for more, and room for one of their own. */
function Reach({ level, aim, onAim, bother, onBother, roll, seen, tried, ai, onAi, note, standing, safe, onTry, onRoll }: {
  level: number; aim?: number; onAim: (level?: number) => void; bother: string; onBother: (t: string) => void;
  roll: number; seen: string[]; tried: string[]; ai: boolean; onAi: (on: boolean) => void; note: string; standing: ReactNode;
  safe: (text: string) => boolean; onTry: (t: LadderThought) => void; onRoll: (shown: string[]) => void;
}) {
  const [own, setOwn] = useState('');
  const [ownTo, setOwnTo] = useState<number>();
  const [nudge, setNudge] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [telling, setTelling] = useState(false);
  const pick = useId();
  const { asks, waiting, written } = useWritten({ ai, level, bother, thought: '', skip: tried, round });
  // What the AI wrote first; until it comes, the lines on this device about the same subject.
  const about = thoughtsAbout(bother).filter((t) => t.level < level && t.level >= level - 8 && !seen.includes(t.text)).sort((a, b) => b.level - a.level);
  const cards = rollThoughts(level, roll, written.length ? written : about, seen, tried, aim);
  const to = ownTo ?? aim ?? level - 1;
  const span = Math.max(level - to, ...cards.map((t) => level - t.level));
  const mine = () => {
    if (wordCount(own) < 2) { setNudge('A few words is plenty.'); return; }
    onTry({ level: to, text: own.trim() });
  };
  return (
    <>
      {note && <p className="ag-step-won" role="status">{note}</p>}
      <h3 className="ag-reach-title">Reach for Relief</h3>
      {standing}
      {level === LOWEST && <p>“{rungThoughts(LOWEST)[roll % rungThoughts(LOWEST).length].text}”</p>}
      {level >= 21 && <p className="ag-timer">If you’d rather talk to a person, Tele-MANAS is free, any time: <a href="tel:14416">14416</a>.</p>}
      {telling ? (
        <div ref={(el) => el?.querySelector('textarea')?.focus({ preventScroll: true })} onBlur={() => { if (bother.trim()) safe(bother); }}>
          <Field label="What’s on your mind?" max={600} value={bother} onChange={onBother} />
          <AiNote on={ai} onChange={onAi} />
        </div>
      ) : (
        <button type="button" className="ag-tell" onClick={() => setTelling(true)}><PenLine size={20} aria-hidden="true" />
          <span>{bother.trim() ? <>About “{bother.trim()}”</> : 'Tell us what’s on your mind, for thoughts about that'}</span></button>
      )}
      <p className="ag-timer" role="status">{aim ? `Thoughts from ${rungName(aim)}.` : waiting ? 'Finding some for your exact words…' : written.length ? 'Written for what you said.' : asks ? 'The AI can’t be reached just now, so these are from us.' : 'Does one of these feel even 5% lighter? Tap it.'}
        {aim && <> <button type="button" className="ag-inline" onClick={() => onAim(undefined)}>Show nearer levels too</button></>}</p>
      <div className="ag-thoughts" key={`${roll}-${aim ?? ''}`} aria-busy={waiting}>{cards.map((t) => (
        <button key={t.text} type="button" className="ag-climbs" onClick={() => onTry(t)}><MiniLadder from={level} to={t.level} span={span} /><small>up to <b>{shortRung(t.level)}</b></small><span>{t.text}</span></button>))}</div>
      <button type="button" className="ag-soft" onClick={() => { if (!safe(bother)) return; if (asks && !aim) setRound(round + 1); onRoll(cards.map((c) => c.text)); }}><RefreshCw size={20} aria-hidden="true" /> Show More Thoughts</button>
      <details className="ag-own">
        <summary>Write my own thought</summary>
        <Field label="A slightly better-feeling thought" value={own} onChange={(t) => { setOwn(t); setNudge(null); }} nudge={nudge} onEnter={mine} />
        <div className="ag-own-to"><MiniLadder key={to} from={level} to={to} span={span} /><div className="ag-field"><label htmlFor={pick}>It feels closest to</label>
          <select id={pick} value={to} onChange={(e) => setOwnTo(Number(e.target.value))}>{LEVELS.filter((l) => l < level).reverse().map((l) => <option key={l} value={l}>{shortRung(l)}</option>)}</select></div></div>
        <button type="button" className="ag-main" onClick={mine}>Try my thought</button>
      </details>
    </>
  );
}

/** Two quiet seconds before the answer is asked for. */
function Pause({ thought, onYes, onNo }: { thought: string; onYes: () => void; onNo: () => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setReady(true), 2000); return () => window.clearTimeout(t); }, []);
  return (
    <>
      <p className="ag-lead">“{thought}”</p>
      <i className="ag-pause-breath" aria-hidden="true" />
      <h3 className="ag-reach-title">Pause and notice: did that thought feel slightly lighter than where you were?</h3>
      <button type="button" className="ag-main" disabled={!ready} onClick={onYes}>Yes, I feel relief — Keep Climbing</button>
      <button type="button" className="ag-soft" disabled={!ready} onClick={onNo}>Not really — Let me try another thought</button>
    </>
  );
}
