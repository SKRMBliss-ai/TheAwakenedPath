import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, CalendarDays, Clock, Moon, Search, Sparkle } from 'lucide-react';
import { Field, Screen, Sun } from '../kit';
import type { Gym, Mark } from '../store';
import { BADGES, GROUPS, HOUR_POINTS, NIGHT_POINTS, TRAITS, TURN_POINTS, addDays, dateOf, dayFor, handy, logOf, needsCare, nightRun, noticed, pointsOf, saveMark, short, totalPoints, trait } from './log';
import { DayRing, History } from './History';
import { Reminders } from './Reminders';
import { Sheet } from './Sheet';
import './honest.css';

export type HonestStart = 'home' | 'hour' | 'night';
type Step = 'home' | 'before' | 'hour' | 'night' | 'turn' | 'after' | 'history';
interface Props {
  gym: Gym; start: HonestStart;
  /** False means the support screen has opened. */
  safe: (text: string) => boolean;
  onSupport: () => void; onWin: () => void; onLeave: () => void;
}
const GOOD = ['Kindness', 'Patience', 'Courage', 'Selflessness', 'Honesty', 'A sense of humour'];

/** The last seven days as rings: part filled by hourly looks, glowing once the night is done. */
function Week({ gym }: { gym: Gym }) {
  const today = dayFor(), run = nightRun(gym.data), next = BADGES.find((b) => b.nights > run), have = BADGES.filter((b) => b.nights <= run).pop();
  return (
    <section className="hc-week" aria-label="Alignment clarity, last seven days">
      <div className="hc-rings">{Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((d) => (
        <div key={d}><DayRing log={logOf(gym.data, d)} /><small>{d === today ? 'Today' : dateOf(d).toLocaleDateString('en-GB', { weekday: 'short' })}</small></div>))}</div>
      <p><b>{totalPoints(gym.data)}</b> brownie points{run > 0 && <> · <b>{run}</b> {run === 1 ? 'night' : 'nights'} in a row</>}{have && <> · <span className="hc-badge">{have.name}</span></>}</p>
      {next && <p className="ag-timer">{next.nights - run} more {next.nights - run === 1 ? 'night' : 'nights'} to “{next.name}”. Each honest look makes the next one clearer.</p>}
    </section>
  );
}

function Home({ gym, onGo }: { gym: Gym; onGo: (s: Step) => void }) {
  const log = logOf(gym.data, dayFor());
  return (
    <Screen title="Be honest with yourself." lead="Notice the habits that showed up today, like anger, worry or ego. Nobody sees it but you.">
      <section className="hc-why" aria-labelledby="hc-why"><h3 id="hc-why">Why this matters</h3>
        <p>The mind gets comfortable with its habits, even the ones that hurt us, and they stay until we work on them. <b>To change one, you first have to see it.</b> This isn’t about guilt. It’s how the spirit builds muscle.</p></section>
      <div className="hc-two">
        <button type="button" className="hc-go" onClick={() => onGo('hour')}><Clock size={30} aria-hidden="true" /><strong>This past hour</strong><span>10 seconds</span><small>+{HOUR_POINTS} points{log.hours.length > 0 && ` · ${log.hours.length} today`}</small></button>
        <button type="button" className="hc-go is-night" onClick={() => onGo('before')}><Moon size={30} aria-hidden="true" /><strong>My whole day</strong><span>All 51 points</span><small>{log.night ? 'Done. Open again' : `+${NIGHT_POINTS} points`}</small></button>
      </div>
      <Week gym={gym} />
      <button type="button" className="ag-soft" onClick={() => onGo('history')}><CalendarDays size={22} aria-hidden="true" /> My calendar and patterns</button>
      <Reminders />
      <p className="ag-timer">Based on the Self Analysis Sheet in <i>The Laws of the Spirit World</i>.</p>
    </Screen>
  );
}

const Tick = ({ n, on, onTap, brief }: { n: number; on: boolean; onTap: (n: number) => void; brief?: boolean }) => (
  <button type="button" aria-pressed={on} onClick={() => onTap(n)}><i aria-hidden="true" />{brief ? short(n) : trait(n)?.name}</button>);

function Find({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <label className="hc-find"><Search size={20} aria-hidden="true" /><input type="text" autoComplete="off" value={value} maxLength={40} aria-label="Find one of the 51 points" placeholder="Find one of the 51" onChange={(e) => onChange(e.target.value)} /></label>;
}
const matching = (word: string) => TRAITS.filter((t) => t.name.toLowerCase().includes(word.trim().toLowerCase()));

/** Stays in reach while they tick. */
const Bar = ({ count, children }: { count: number; children: ReactNode }) => <div className="ag-chosen"><p role="status"><b>{count}</b>noticed</p>{children}</div>;

export function HonestCheck({ gym, start, safe, onSupport, onWin, onLeave }: Props) {
  const [step, setStep] = useState<Step>(start === 'night' ? 'before' : start);
  const [kind, setKind] = useState<'hour' | 'night'>('hour');
  const [day, setDay] = useState(dayFor);
  const [picked, setPicked] = useState<number[]>([]);
  const [word, setWord] = useState('');
  const [view, setView] = useState<'groups' | 'sheet'>('groups');
  const [turnOf, setTurnOf] = useState<number | null>(null);
  const [turnTo, setTurnTo] = useState('');
  const [mark, setMark] = useState<Mark | null>(null);
  const [won, setWon] = useState(0);
  const [good, setGood] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } top.current?.scrollIntoView({ block: 'start' }); top.current?.focus({ preventScroll: true }); }, [step]);

  const go = (to: Step) => {
    setWord(''); setNote(null);
    if (to === 'hour' || to === 'before') { setDay(dayFor()); setTurnOf(null); setTurnTo(''); setGood(''); setMark(null); setPicked([]); }
    setStep(to);
  };
  const tap = (n: number) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
  const openNight = () => {
    const log = logOf(gym.data, day);
    // What the hours already caught is ticked for them, and can be unticked.
    setPicked(log.night?.traits ?? noticed(log));
    if (log.night?.turn) { setTurnOf(log.night.turn.trait); setTurnTo(log.night.turn.to); }
    setGood(log.night?.good ?? '');
    setStep('night');
  };

  const save = (which: 'hour' | 'night', traits: number[], turn?: Mark['turn']) => {
    const was = logOf(gym.data, day);
    const next: Mark = { at: Date.now(), traits: [...traits].sort((a, b) => a - b), ...(turn && { turn }), ...(which === 'night' && was.night?.good && { good: was.night.good }) };
    if (!saveMark(gym, day, which, next)) { setNote('This device is out of room, so that couldn’t be saved.'); return; }
    const now = which === 'night' ? { ...was, night: next } : { ...was, hours: [...was.hours, next] };
    setKind(which); setMark(next); setWon(Math.max(0, pointsOf(now) - pointsOf(was))); setNote(null); setStep('after');
    onWin();
  };
  const ready = (which: 'hour' | 'night') => {
    if (!picked.length) { save(which, []); return; }
    setKind(which);
    if (turnOf === null || !picked.includes(turnOf)) { setTurnOf(picked[0]); setTurnTo(trait(picked[0])?.to ?? ''); }
    setStep('turn');
  };
  const keepTurn = () => {
    if (turnOf === null) return;
    if (!turnTo.trim()) { setNote('A word or two is plenty.'); return; }
    if (safe(turnTo)) save(kind, picked, { trait: turnOf, to: turnTo.trim() });
  };
  const keepGood = (text: string) => {
    if (!mark || !text.trim() || !safe(text)) return;
    const next = { ...mark, good: text.trim() };
    if (saveMark(gym, day, kind, next)) { setMark(next); setNote(null); } else setNote('This device is out of room, so that couldn’t be saved.');
  };

  const found = word.trim() ? matching(word) : null;
  const rows = (list: number[], brief?: boolean) => <div className="hc-ticks">{list.map((n) => <Tick key={n} n={n} on={picked.includes(n)} onTap={tap} brief={brief} />)}</div>;
  const none = found && !found.length && <p role="status">No point by that name. Try another word.</p>;

  return (
    <div ref={top} tabIndex={-1} className="hc">
      {/* `ag-now-row` also tells the panel not to close on Escape in the middle of this. */}
      <div className="ag-now-row"><p className="ag-now">Self-Analysis</p>
        {step !== 'home' && <button type="button" className="hc-back" onClick={() => go('home')}><ArrowLeft size={18} aria-hidden="true" /> Overview</button>}</div>

      {step === 'home' && <Home gym={gym} onGo={go} />}

      {step === 'before' && (
        <section className="hc-before"><Sun warm={0.3} />
          <div><h2 className="ag-title">Look with gentle eyes.</h2>
            <p>Don’t be harsh with yourself. You’re not on trial, and nobody is keeping score against you.</p>
            <p>Bring a humble, open mind. Seeing something honestly is how it starts to loosen, and how healing begins.</p>
            <p className="hc-breathe">Breathe in slowly. And let it go.</p>
            <button type="button" className="ag-main" onClick={openNight}>I’m ready to be honest with myself</button></div>
        </section>
      )}

      {step === 'hour' && (
        <Screen title="Which habits showed up this past hour?" lead="Be gentle. Noticing is the whole practice.">
          <button type="button" className="hc-clear" onClick={() => save('hour', [])} disabled={picked.length > 0}><Sparkle size={24} aria-hidden="true" /> All clear this hour</button>
          <p className="ag-ask">Or tap what you noticed</p>
          <Find value={word} onChange={setWord} />
          {rows(found ? found.map((t) => t.n) : [...new Set([...handy(gym.data), ...picked])], true)}{none}
          <p className="ag-nudge" role="status">{note}</p>
          {picked.length > 0 && <Bar count={picked.length}><button type="button" className="ag-main" onClick={() => ready('hour')}>Next</button></Bar>}
        </Screen>
      )}

      {step === 'night' && (
        <Screen title={day === dayFor() && new Date().getHours() >= 4 ? 'What showed up today?' : 'What showed up yesterday?'} lead={noticed(logOf(gym.data, day)).length ? 'What you noticed earlier is already ticked. Add anything else, in thought or in action.' : 'Tick anything you saw in your thoughts or your actions. Leave the rest.'}>
          <div className="ag-chips" role="group" aria-label="Show as">
            <button type="button" aria-pressed={view === 'groups'} onClick={() => setView('groups')}>List</button>
            <button type="button" aria-pressed={view === 'sheet'} onClick={() => setView('sheet')}>4-week sheet</button>
          </div>
          {view === 'sheet' ? <Sheet data={gym.data} today={day} picked={picked} onPick={tap} /> : <>
            <Find value={word} onChange={setWord} />{none}
            {found ? rows(found.map((t) => t.n)) : GROUPS.map((g) => <section key={g.name} aria-label={g.name}><h3 className="ag-sub">{g.name}</h3>{rows(g.traits.map((t) => t.n))}</section>)}
          </>}
          <p className="ag-nudge" role="status">{note}</p>
          <Bar count={picked.length}><button type="button" className="ag-main" onClick={() => ready('night')}>{picked.length ? 'Next' : 'Nothing today'}</button></Bar>
        </Screen>
      )}

      {step === 'turn' && (
        <Screen title="Choose one to turn around." lead={`It took courage to see that. What would you like in its place? +${TURN_POINTS} points for honesty.`}>
          <div className="ag-chips">{picked.map((n) => <button key={n} type="button" aria-pressed={turnOf === n} onClick={() => { setTurnOf(n); setTurnTo(trait(n)?.to ?? ''); }}>{short(n)}</button>)}</div>
          {turnOf !== null && <Field label={`Instead of ${short(turnOf).toLowerCase()}, next time`} rows={1} max={120} value={turnTo} onChange={setTurnTo} nudge={note} onEnter={keepTurn} />}
          <button type="button" className="ag-main" onClick={keepTurn}>That’s my intention</button>
          <button type="button" className="ag-link" onClick={() => save(kind, picked)}>Save without one</button>
        </Screen>
      )}

      {step === 'after' && mark && (
        <Screen title={mark.traits.length ? 'That was honest. Well done.' : kind === 'hour' ? 'A clear hour. Lovely.' : 'A clear day. Lovely.'}
          lead={mark.turn ? <>Next time: <b>{mark.turn.to}</b>. Seeing it was the hard part.</> : mark.traits.length ? 'You saw it, and seeing it is how it starts to loosen.' : 'Thank you for stopping to look.'}>
          <p className="hc-won" role="status"><b>+{won}</b> {won ? 'brownie points' : 'this time. This one was already counted'}<small>{totalPoints(gym.data)} in all</small></p>
          {needsCare(mark.traits) && <p className="hc-care">Some of these are heavy, and they’re not failings. If you’re struggling, or anyone is being hurt, please don’t carry it alone. <button type="button" className="ag-inline" onClick={onSupport}>Talk to a real person</button></p>}
          <p className="ag-ask">What good did you see in yourself {kind === 'hour' ? 'this hour' : 'today'}?</p>
          <div className="ag-chips">{GOOD.map((g) => <button key={g} type="button" aria-pressed={mark.good === g} onClick={() => { setGood(''); keepGood(g); }}>{g}</button>)}</div>
          <Field label="Or in your own words" rows={1} max={120} value={good} onChange={setGood} nudge={note} onEnter={() => keepGood(good)} />
          {good.trim() && good.trim() !== mark.good && <button type="button" className="ag-soft" onClick={() => keepGood(good)}>Keep it</button>}
          {mark.good && <p role="status">Draw strength from it: <b>{mark.good}</b>.</p>}
          <p className="hc-grateful">Instead of feeling great, feel grateful.</p>
          <div className="ag-actions"><button type="button" className="ag-main" onClick={onLeave}>Done</button><button type="button" className="ag-soft" onClick={() => go('history')}>See my calendar</button></div>
          <p className="ag-timer">Points count turning up and being honest. They never make anyone better than anyone else.</p>
        </Screen>
      )}

      {step === 'history' && <History gym={gym} onLog={() => go('hour')} />}
    </div>
  );
}
