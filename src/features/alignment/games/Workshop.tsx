import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { todayKey } from '../../practice-path/dailyRhythm';
import { Atelier } from '../atelier/Atelier';
import type { Example } from '../examples';
import { MoodBoard } from '../Sparks';
import { DiceTray, InspireButton } from '../Dice';
import { useDice } from '../dice';
import { sparksFor, type Spark } from '../ideas';
import { WHY_NOT_HOW, isHowOrWhen, wordCount } from '../scale';
import { AREAS, newId, type Area } from '../store';
import { Field, SoftTimer, type GameProps } from '../kit';
import { useSeconds } from '../time';
import { Coach } from '../Coach';
import { WorkshopWalk } from './WorkshopWalk';

const HINT: Record<Area, string> = {
  'My Body': 'to feel strong on the stairs', 'My Home': 'a quiet corner to read in',
  'My Relationships': 'easy, laughing dinners', 'My Work': 'to do the part I’m best at',
};
const ENOUGH = 2, MOST = 3;
const DAB = 'M8 24C4 10 18 2 30 6c14-2 16 14 11 23-4 12-20 13-27 8C6 36 10 30 8 24Z';

/**
 * Four corners of one room, each a pencil sketch until a want is painted into
 * it. The want starts the colour, every "because" spreads it. The room is a
 * fresh sketch each day; the sheets keep everything.
 */
export function Workshop({ gym, paused, safe, onFinish, onInfo, onNext }: GameProps) {
  const [corner, setCorner] = useState<number | null>(null);
  const [step, setStep] = useState<'want' | 'why' | 'painted'>('want');
  const [want, setWant] = useState('');
  const [reasons, setReasons] = useState<string[]>([]);
  const [own, setOwn] = useState('');
  /** The borrowed example, so its reasons can be offered. */
  const [spark, setSpark] = useState<Example | null>(null);
  const [nudge, setNudge] = useState<string | null>(null);
  const [made, setMade] = useState(0);
  const [walking, setWalking] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const seconds = useSeconds(!paused);
  const dice = useDice<Spark>();
  const roll = () => dice.roll(AREAS.map((_, i) => sparksFor(i)));

  const { wants, likes } = gym.data;
  const today = AREAS.map((a) => wants.filter((w) => w.area === a && w.day === todayKey()).length);
  const spread = step === 'why' ? 0.42 + reasons.length * 0.15 : want.trim() ? 0.3 : 0;
  const paint = today.map((n, i) => (n ? 1 : i === corner ? spread : 0));

  const clear = () => { setStep('want'); setWant(''); setReasons([]); setOwn(''); setSpark(null); setNudge(null); };
  const show = () => { top.current?.scrollIntoView({ block: 'start' }); top.current?.focus({ preventScroll: true }); };
  const visit = (i: number | null) => { clear(); setCorner(i); show(); };

  const name = (text: string, from: Example | null) => {
    const clean = text.trim().replace(/^i want\s+/i, '');
    if (!clean) { setNudge('Start small. What would be nice?'); return; }
    if (isHowOrWhen(clean)) { setNudge(WHY_NOT_HOW); return; }
    if (!safe(clean)) return;
    setWant(clean); setSpark(from); setNudge(null); setStep('why'); show();
  };
  const toggle = (reason: string) => { setReasons((r) => (r.includes(reason) ? r.filter((x) => x !== reason) : [...r, reason])); setNudge(null); };

  /** The reasons with the one still in the box, or null if that one needs another look. */
  const withOwn = (): string[] | null => {
    const mine = own.trim().replace(/^\W*because\s+/i, '');
    if (!mine) return reasons;
    if (isHowOrWhen(mine)) { setNudge(WHY_NOT_HOW); return null; }
    if (wordCount(mine) < 2) { setNudge('A few more words. What would you love about it?'); return null; }
    if (!safe(mine)) return null;
    return reasons.includes(mine) ? reasons : [...reasons, mine];
  };
  const add = () => {
    if (!own.trim()) { setNudge('What would you love about it?'); return; }
    const all = withOwn();
    if (all) { setReasons(all); setOwn(''); setNudge(null); }
  };
  const paintIt = () => {
    const all = withOwn();
    if (!all || corner === null) return;
    if (all.length < ENOUGH) { setReasons(all); setOwn(''); setNudge(all.length ? 'One more reason and it comes to life. What else would you love about it?' : 'Two reasons bring it to life. What would you love about it?'); return; }
    const kept = gym.update((d) => ({ ...d, wants: [...d.wants, { id: newId(), day: todayKey(), area: AREAS[corner], want, because: all.slice(0, MOST) }] }));
    if (!kept) { setNudge('This device is out of room. Remove an older entry and try again.'); return; }
    setReasons(all.slice(0, MOST)); setOwn(''); setNudge(null); setMade((n) => n + 1); setStep('painted'); show();
  };
  const close = () => onFinish(`${made === 1 ? 'One want' : `${made} wants`}, with good reasons. Tomorrow there’s a fresh sketch waiting. Bring in anything you like the look of on the way.`);

  if (walking) return <WorkshopWalk onDone={() => setWalking(false)} />;

  if (corner === null) {
    const done = today.filter(Boolean).length;
    return (
      <div className="ag-screen" ref={top} tabIndex={-1}>
        <h2 className="ag-title">{done === 4 ? 'Look what you made.' : done ? 'It’s coming to life.' : 'It’s only a sketch, until you say what you want.'}</h2>
        <Atelier paint={paint} visitors={today} names={AREAS} onPick={visit} />
        <div className="ag-paints" role="group" aria-label="Pick a corner to paint">
          {AREAS.map((a, i) => (
            <button key={a} type="button" className={`ag-tube-${i}${today[i] ? ' is-painted' : ''}`} onClick={() => visit(i)}>
              <svg viewBox="0 0 48 44" aria-hidden="true"><path d={DAB} /></svg>
              <span><strong>{a}</strong><small>{today[i] ? `${today[i]} painted today` : 'Still a sketch'}</small></span>
            </button>
          ))}
        </div>
        {dice.rows
          ? <DiceTray dice={dice} onAgain={roll} label={(s) => AREAS[s.corner]} onPick={(s) => { visit(s.corner); name(s.value, s.example ?? null); }} />
          : <InspireButton onClick={roll} />}
        <div className="ag-actions">
          {made > 0 && <button type="button" className="ag-main" onClick={close}>Close the workshop</button>}
          <button type="button" className="ag-soft" onClick={() => setWalking(true)}>See the whole life first (1 min)</button>
        </div>
        <SoftTimer seconds={seconds} of={900} over="That’s a full workshop. Leave while it’s still fun." />
      </div>
    );
  }

  const area = AREAS[corner];
  const mine = wants.filter((w) => w.area === area);
  const offered = [...(spark?.because ?? []), ...reasons.filter((r) => !spark?.because.includes(r))];
  const full = reasons.length >= MOST;
  return (
    <div className="ag-screen" ref={top} tabIndex={-1}>
      {step !== 'painted' && <button type="button" className="ag-link" onClick={() => visit(null)}>Back to the whole room</button>}
      <div className={`ag-corner ag-tube-${corner}`}>
        <Atelier paint={paint} focus={corner} visitors={today} />
        <section key={step} className="ag-paper" aria-label={`${area} sheet`}>
          <p className="ag-area">{area}</p>
          {step === 'want' && <>
            <h2 className="ag-title">I want…</h2>
            <Field label="What would be lovely?" rows={2} max={160} value={want} onChange={(t) => { setWant(t); setNudge(null); }} placeholder={HINT[area]} nudge={nudge} onEnter={() => name(want, null)} />
            <Coach text={want} onChange={(t) => { setWant(t); setNudge(null); }} onInfo={onInfo} />
            <button type="button" className="ag-main" onClick={() => name(want, null)}>Now, why?</button>
            {likes.length > 0 && <>
              <p className="ag-timer" id="ag-liked">Something you liked:</p>
              <div className="ag-chips" role="group" aria-labelledby="ag-liked">{likes.slice(-5).reverse().map((l) => <button key={l.id} type="button" onClick={() => { setWant(`something like this: ${l.text}`); setNudge(null); }}>{l.text}</button>)}</div>
            </>}
            <p className="ag-timer" id="ag-ideas">Or let a picture start you off:</p>
            <MoodBoard labelledBy="ag-ideas" items={sparksFor(corner)} onUse={(s) => name(s.value, s.example ?? null)} />
            {mine.length > 0 && <details className="ag-all"><summary>Everything on this sheet ({mine.length})</summary>
              <ul className="ag-sheet">{[...mine].reverse().map((w) => (
                <li key={w.id}><p><b>I want {w.want}</b></p>{w.because.map((b) => <p key={b}>…because {b}</p>)}
                  <button type="button" aria-label={`Remove: ${w.want}`} onClick={() => gym.update((d) => ({ ...d, wants: d.wants.filter((x) => x.id !== w.id) }))}><X size={18} /></button></li>
              ))}</ul></details>}
          </>}
          {step === 'why' && <>
            <h2 className="ag-title">I want {want}</h2>
            <p className="ag-lead">…because? {spark ? 'Pick two or three that are true for you.' : 'Two or three reasons. Each one adds colour.'}</p>
            {offered.length > 0 && <div className="ag-slips" role="group" aria-label="Reasons">{offered.map((b) => {
              const on = reasons.includes(b);
              return <button key={b} type="button" aria-pressed={on} disabled={full && !on} onClick={() => toggle(b)}><i aria-hidden="true" />{b}</button>;
            })}</div>}
            {!full && <Field label={spark ? 'Or in your own words, because…' : '…because'} rows={1} max={200} value={own} onChange={(t) => { setOwn(t); setNudge(null); }} onEnter={add} nudge={nudge} />}
            <div className="ag-actions">
              <button type="button" className="ag-main" onClick={paintIt}>Paint it in</button>
              {!full && own.trim() && <button type="button" className="ag-soft" onClick={add}>Add this reason</button>}
            </div>
            <button type="button" className="ag-link" onClick={() => { setStep('want'); setReasons([]); setSpark(null); setOwn(''); setNudge(null); }}>Change what I want</button>
          </>}
          {step === 'painted' && <>
            <h2 className="ag-title">I want {want}</h2>
            {reasons.map((r) => <p key={r} className="ag-lead">…because {r}</p>)}
            <div className="ag-actions">
              <button type="button" className="ag-main" onClick={() => visit(null)}>See the whole room</button>
              <button type="button" className="ag-soft" onClick={() => onNext('focus', wants[wants.length - 1]?.id)}>Hold it for 68 seconds</button>
              <button type="button" className="ag-soft" onClick={() => { clear(); show(); }}>Another for {area}</button>
            </div>
          </>}
        </section>
      </div>
    </div>
  );
}
