import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CalendarDays, Info, Sparkle } from 'lucide-react';
import { Field, Screen } from '../kit';
import { Drawer, GotIt } from '../GameGuide';
import type { Gym, Mark } from '../store';
import { BADGES, GROUPS, TURN_POINTS, addDays, dateOf, dayFor, logOf, needsCare, nightRun, noticed, pointsOf, saveMark, short, totalPoints, trait } from './log';
import { DayRing, History } from './History';
import { Reminders } from './Reminders';
import './honest.css';

/** Where a link or reminder came from. There is one check-in screen, so they all open it. */
export type HonestStart = 'home' | 'hour' | 'night';
type Step = 'look' | 'turn' | 'after' | 'history';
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

export function HonestCheck({ gym, safe, onSupport, onWin, onLeave }: Props) {
  const [step, setStep] = useState<Step>('look');
  const [day, setDay] = useState(dayFor);
  const [picked, setPicked] = useState<number[]>([]);
  const [turnOf, setTurnOf] = useState<number | null>(null);
  const [turnTo, setTurnTo] = useState('');
  const [mark, setMark] = useState<Mark | null>(null);
  const [won, setWon] = useState(0);
  const [good, setGood] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [about, setAbout] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } top.current?.scrollIntoView({ block: 'start' }); top.current?.focus({ preventScroll: true }); }, [step]);

  const go = (to: Step) => {
    setNote(null);
    if (to === 'look') { setDay(dayFor()); setPicked([]); setTurnOf(null); setTurnTo(''); setGood(''); setMark(null); }
    setStep(to);
  };
  const tap = (n: number) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));

  /** Each look is kept with its time, and added to the day as a whole. */
  const save = (traits: number[], turn?: Mark['turn']) => {
    const was = logOf(gym.data, day), at = Date.now();
    const next: Mark = { at, traits: [...traits].sort((a, b) => a - b), ...(turn && { turn }) };
    const whole: Mark = { ...was.night, at: was.night?.at ?? at + 1, traits: [...new Set([...(was.night?.traits ?? []), ...next.traits])].sort((a, b) => a - b) };
    if (!saveMark(gym, day, 'hour', next) || !saveMark(gym, day, 'night', whole)) { setNote('This device is out of room, so that couldn’t be saved.'); return; }
    setMark(next); setWon(Math.max(0, pointsOf({ ...was, hours: [...was.hours, next], night: whole }) - pointsOf(was))); setNote(null); setStep('after');
    onWin();
  };
  const ready = () => {
    if (!picked.length) { save([]); return; }
    if (turnOf === null || !picked.includes(turnOf)) { setTurnOf(picked[0]); setTurnTo(trait(picked[0])?.to ?? ''); }
    setNote(null); setStep('turn');
  };
  const keepTurn = () => {
    if (turnOf === null) return;
    if (!turnTo.trim()) { setNote('A word or two is plenty.'); return; }
    if (safe(turnTo)) save(picked, { trait: turnOf, to: turnTo.trim() });
  };
  const keepGood = (text: string) => {
    if (!mark || !text.trim() || !safe(text)) return;
    const next = { ...mark, good: text.trim() };
    if (saveMark(gym, day, 'hour', next)) { setMark(next); setNote(null); } else setNote('This device is out of room, so that couldn’t be saved.');
  };

  const today = logOf(gym.data, day), earlier = noticed(today).length;

  return (
    <div ref={top} tabIndex={-1} className="hc">
      {/* `ag-now-row` also tells the panel not to close on Escape in the middle of this. */}
      <div className="ag-now-row"><p className="ag-now">Hourly Self-Analysis</p>
        {step === 'look' && <button type="button" className="ag-info" aria-label="About Hourly Self-Analysis: why and how" aria-haspopup="dialog" onClick={() => setAbout(true)}><Info size={20} strokeWidth={1.6} aria-hidden="true" /></button>}
        {step !== 'look' && <button type="button" className="hc-back" onClick={() => go('look')}><ArrowLeft size={18} aria-hidden="true" /> Habits</button>}</div>

      {about && (
        <Drawer name="About Hourly Self-Analysis" onClose={() => setAbout(false)}>
          <section><h3>Why this matters</h3><p>The mind gets comfortable with its habits, even the ones that hurt us, and they stay until we work on them. <b>To change one, you first have to see it.</b> This isn’t about guilt. It’s how the spirit builds muscle.</p></section>
          <section><h3>How to do it</h3><p>Tap any habit you noticed, then Next. If there were none, tap All clear. Check in every hour if you can: each time is added to your day.</p></section>
          <section><h3>Be gentle</h3><p>Noticing is the whole practice. Nobody sees this but you, and nobody is keeping score against you.</p></section>
          <p className="ag-timer">Based on the Self Analysis Sheet in <i>The Laws of the Spirit World</i>.</p>
          <div className="ag-guide-go"><GotIt main /></div>
        </Drawer>
      )}

      {step === 'look' && (
        <Screen title="Which habits showed up this past hour?" lead={earlier ? `${earlier} noticed earlier today. Tap anything new.` : 'Tap what you noticed. Nobody sees this but you.'}>
          {GROUPS.map((g) => (
            <section key={g.name} aria-label={g.name}><h3 className="ag-sub">{g.name}</h3>
              <div className="hc-grid">{g.traits.map((t) => <button key={t.n} type="button" aria-pressed={picked.includes(t.n)} title={t.name} onClick={() => tap(t.n)}>{short(t.n)}</button>)}</div></section>
          ))}
          <p className="ag-nudge" role="status">{note}</p>
          <button type="button" className="ag-soft" onClick={() => go('history')}><CalendarDays size={20} aria-hidden="true" /> My calendar and patterns</button>
          {/* Always in reach: one tap saves a clear look, or carries on with what was noticed. */}
          <div className="ag-chosen"><p role="status"><b>{picked.length}</b>noticed</p>
            <button type="button" className="ag-main" onClick={ready}>{picked.length ? 'Next' : <><Sparkle size={20} aria-hidden="true" /> All clear</>}</button></div>
        </Screen>
      )}

      {step === 'turn' && (
        <Screen title="Choose one to turn around." lead={`It took courage to see that. What would you like in its place? +${TURN_POINTS} points for honesty.`}>
          <div className="ag-chips">{picked.map((n) => <button key={n} type="button" aria-pressed={turnOf === n} onClick={() => { setTurnOf(n); setTurnTo(trait(n)?.to ?? ''); }}>{short(n)}</button>)}</div>
          {turnOf !== null && <Field label={`Instead of ${short(turnOf).toLowerCase()}, next time`} rows={1} max={120} value={turnTo} onChange={setTurnTo} nudge={note} onEnter={keepTurn} />}
          <button type="button" className="ag-main" onClick={keepTurn}>That’s my intention</button>
          <button type="button" className="ag-link" onClick={() => save(picked)}>Save without one</button>
        </Screen>
      )}

      {step === 'after' && mark && (
        <Screen title={mark.traits.length ? 'That was honest. Well done.' : 'All clear. Lovely.'}
          lead={mark.turn ? <>Next time: <b>{mark.turn.to}</b>. Seeing it was the hard part.</> : mark.traits.length ? 'You saw it, and seeing it is how it starts to loosen.' : 'Thank you for stopping to look.'}>
          <p className="hc-won" role="status"><b>+{won}</b> {won ? 'brownie points' : 'this time. This one was already counted'}<small>{totalPoints(gym.data)} in all</small></p>
          {needsCare(mark.traits) && <p className="hc-care">Some of these are heavy, and they’re not failings. If you’re struggling, or anyone is being hurt, please don’t carry it alone. <button type="button" className="ag-inline" onClick={onSupport}>Talk to a real person</button></p>}
          <p className="ag-ask">What good did you see in yourself today?</p>
          <div className="ag-chips">{GOOD.map((g) => <button key={g} type="button" aria-pressed={mark.good === g} onClick={() => { setGood(''); keepGood(g); }}>{g}</button>)}</div>
          <Field label="Or in your own words" rows={1} max={120} value={good} onChange={setGood} nudge={note} onEnter={() => keepGood(good)} />
          {good.trim() && good.trim() !== mark.good && <button type="button" className="ag-soft" onClick={() => keepGood(good)}>Keep it</button>}
          {mark.good && <p role="status">Draw strength from it: <b>{mark.good}</b>.</p>}
          <p className="hc-grateful">Instead of feeling great, feel grateful.</p>
          <div className="ag-actions"><button type="button" className="ag-main" onClick={onLeave}>Done</button><button type="button" className="ag-soft" onClick={() => go('history')}>See my calendar</button></div>
          <p className="ag-timer">Points count turning up and being honest. They never make anyone better than anyone else.</p>
        </Screen>
      )}

      {step === 'history' && <><History gym={gym} onLog={() => go('look')} /><Week gym={gym} /><Reminders /></>}
    </div>
  );
}
