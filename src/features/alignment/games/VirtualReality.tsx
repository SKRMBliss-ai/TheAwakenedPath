import { useEffect, useRef, useState } from 'react';
import { isFixing } from '../scale';
import { newId } from '../store';
import { todayKey } from '../../practice-path/dailyRhythm';
import { Sparks } from '../Sparks';
import { SCENE_SPARKS } from '../ideas';
import { ideasFor, writeIdeas } from '../scene';
import { useAi } from '../better';
import { isCrisis } from '../../daily/safety';
import { AiNote } from '../Better';
import { Field, Screen, Sun, type GameProps } from '../kit';
import { clock, useSeconds } from '../time';

const STEPS = [
  { ask: 'Where are you?', label: 'The place', hint: 'A warm beach, early', then: 'You’re here' },
  { ask: 'What’s the loveliest thing you can see or hear?', label: 'I notice', hint: 'Or in your own words', then: 'You notice' },
  { ask: 'Who’s with you, and what are you doing?', label: 'We are, or I am', hint: 'Or in your own words', then: 'And there you are' },
  { ask: 'How does it feel to be there?', label: 'It feels', hint: 'Or in your own words', then: 'It feels' },
];
const SHOWN = 4;
const SCENE_SECONDS = 60;

/** A pleasant scene for its own sake. Nothing in it needs fixing. */
export function VirtualReality({ gym, paused, safe, onQuiet, onFinish }: GameProps) {
  const [at, setAt] = useState(0);
  const [scene, setScene] = useState<string[]>(['', '', '', '']);
  /** Which lines they wrote themselves. Borrowed ones make way if the scene changes under them. */
  const [own, setOwn] = useState([false, false, false, false]);
  const [ai, setAi] = useAi();
  const [roll, setRoll] = useState(0);
  const [got, setGot] = useState<{ key: string; lines: string[] | null }>({ key: '', lines: null });
  const [nudge, setNudge] = useState<string | null>(null);
  const inside = at === STEPS.length;
  const seconds = useSeconds(inside && !paused);
  const over = seconds >= SCENE_SECONDS;
  useEffect(() => { onQuiet(inside && !over); }, [inside, over, onQuiet]);

  const before = scene.slice(0, at);
  // Ideas on this device already fit a scene made of our own lines, so the AI is only asked about theirs.
  const asks = ai && at > 0 && !inside && own.slice(0, at).some(Boolean) && !before.some(isCrisis);
  const key = JSON.stringify([before, roll]);
  const pool = at > 0 && !inside ? ideasFor(scene, at) : [];
  useEffect(() => {
    if (!asks) return;
    let live = true;
    void writeIdeas(before, at, roll, pool.slice(0, SHOWN)).then((lines) => { if (live) setGot({ key, lines }); });
    return () => { live = false; };
    // The key holds the whole scene so far.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asks, key]);
  const waiting = asks && got.key !== key;
  const written = asks && got.key === key ? got.lines ?? [] : [];
  const rolled = pool.map((_, i) => pool[(i + roll * SHOWN) % pool.length]);
  const ideas = [...new Set([...written, ...rolled])].slice(0, SHOWN);

  /** Lines borrowed for the old scene are cleared when an earlier one changes; their own words always stay. */
  const put = (i: number, v: string, mine: boolean) => {
    const changed = scene[i].trim() !== v.trim();
    setScene(scene.map((x, n) => (n === i ? v : n > i && changed && !own[n] ? '' : x)));
    setOwn(own.map((x, n) => (n === i ? mine : x)));
  };
  const top = useRef<HTMLDivElement>(null);
  /** Each step opens at its top, with the scene so far in sight. */
  const shown = useRef(at);
  useEffect(() => { if (shown.current !== at) top.current?.scrollIntoView({ block: 'start' }); shown.current = at; }, [at]);
  const go = (to: number) => { setAt(to); setRoll(0); setNudge(null); };
  /** Taking a card goes straight on to the next question: the place is settled. */
  const enter = (value: string) => { put(0, value, false); go(1); };
  const next = () => {
    const now = scene[at].trim();
    if (!now) { setNudge('The first thing that comes is perfect.'); return; }
    if (isFixing(now)) { setNudge('No repairs in here. Leave the problem outside and pick something that’s simply nice.'); return; }
    if (!safe(now)) return;
    go(at + 1);
    // Saved on the way in, so leaving early doesn't lose the scene.
    if (at === STEPS.length - 1) gym.update((d) => ({ ...d, sessions: [...d.sessions, { id: newId(), day: todayKey(), game: 'reality' as const, title: scene[0].trim(), lines: scene.slice(1).map((l) => l.trim()) }].slice(-100) }));
  };

  if (inside) {
    const upTo = Math.min(3, Math.floor(seconds / 15));
    return (
      <div ref={top} className="ag-vr"><Screen title={over ? 'Bring the feeling back with you.' : 'You’re there. Just enjoy it.'} lead={over ? 'The scene can stay where it is. The feeling is yours.' : 'Close your eyes if you like. There’s nothing to do here.'}>
        <Sun warm={0.55 + Math.min(1, seconds / SCENE_SECONDS) * 0.45} />
        <div className="ag-told">{scene.slice(0, upTo + 1).map((line, i) => (
          <p key={i} className={i === upTo ? 'is-now' : undefined}><small>{STEPS[i].then}</small>{line}</p>))}</div>
        {!over && <p className="ag-timer" aria-hidden="true">{clock(SCENE_SECONDS - seconds)}</p>}
        <button type="button" className={over ? 'ag-main' : 'ag-soft'} onClick={() => onFinish(`You spent a while here: ${scene[0].trim()}. Go back any time, it costs nothing.`)}>{over ? 'Come back' : 'Come back early'}</button>
      </Screen></div>
    );
  }
  const step = STEPS[at];
  return (
    <div ref={top} className="ag-vr"><Screen title={step.ask} lead={at === 0 ? 'Anywhere at all, real or made up. We’re only here to enjoy it.' : `${at + 1} of ${STEPS.length}. Stay in the picture and let the next bit come.`}>
      {at === 0
        ? <Sparks items={SCENE_SPARKS} ask="scene" use="Take me there" onUse={(s) => enter(s.value)} />
        : <>
          <section className="ag-told is-sofar" aria-label="Your scene so far">{before.map((line, i) => (
            <button key={i} type="button" onClick={() => go(i)} aria-label={`${STEPS[i].then}: ${line}. Change this`}><small>{STEPS[i].then}</small>{line}</button>))}</section>
          <p className="ag-timer" role="status">{waiting ? 'Finding ideas for your exact scene…' : written.length ? 'Written for your scene.' : 'Ideas that fit your scene'}</p>
          <div className="ag-chips is-long" role="group" aria-label="Ideas to borrow" aria-busy={waiting}>{ideas.map((line) => (
            <button key={line} type="button" aria-pressed={scene[at] === line} onClick={() => { put(at, line, false); setNudge(null); }}>{line}</button>))}</div>
          {(pool.length > SHOWN || asks) && <button type="button" className="ag-link" onClick={() => setRoll(roll + 1)}>Show me others</button>}
        </>}
      <Field key={at} label={step.label} max={160} value={scene[at]} onChange={(v) => put(at, v, true)} placeholder={step.hint} nudge={nudge} onEnter={next} />
      {at < STEPS.length - 1 && <AiNote on={ai} onChange={setAi} about="When you write your own line, your scene goes to our AI to find ideas that match. " />}
      <div className="ag-actions">
        <button type="button" className="ag-main" onClick={next}>{at === STEPS.length - 1 ? 'Step inside' : 'Next'}</button>
        {at > 0 && <button type="button" className="ag-soft" onClick={() => go(at - 1)}>Back</button>}
      </div>
    </Screen></div>
  );
}
