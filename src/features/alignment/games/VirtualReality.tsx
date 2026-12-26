import { useEffect, useState } from 'react';
import { isFixing } from '../scale';
import { Field, Screen, Sun, type GameProps } from '../kit';
import { clock, useSeconds } from '../time';

const STEPS = [
  { ask: 'Where are you?', label: 'The place', hint: 'A warm beach, early' },
  { ask: 'What’s the loveliest thing you can see or hear?', label: 'I notice', hint: 'Small waves, one after another' },
  { ask: 'Who’s with you, and what are you doing?', label: 'We are, or I am', hint: 'On my own, feet in the water' },
  { ask: 'How does it feel to be there?', label: 'It feels', hint: 'Slow and easy' },
];
const SCENES = ['A warm beach, early', 'A long table with friends', 'A cabin while it rains', 'A garden in the evening'];
const SCENE_SECONDS = 60;

/** A pleasant scene for its own sake. Nothing in it needs fixing. */
export function VirtualReality({ paused, safe, onQuiet, onFinish }: GameProps) {
  const [at, setAt] = useState(0);
  const [scene, setScene] = useState<string[]>(['', '', '', '']);
  const [nudge, setNudge] = useState<string | null>(null);
  const inside = at === STEPS.length;
  const seconds = useSeconds(inside && !paused);
  const over = seconds >= SCENE_SECONDS;
  useEffect(() => { onQuiet(inside && !over); }, [inside, over, onQuiet]);

  const set = (v: string) => setScene((s) => s.map((x, i) => (i === at ? v : x)));
  const next = () => {
    const now = scene[at].trim();
    if (!now) { setNudge('The first thing that comes is perfect.'); return; }
    if (isFixing(now)) { setNudge('No repairs in here. Leave the problem outside and pick something that’s simply nice.'); return; }
    if (!safe(now)) return;
    setNudge(null); setAt(at + 1);
  };

  if (inside) {
    const line = scene[Math.min(3, Math.floor(seconds / 15))];
    return (
      <Screen title={over ? 'Bring the feeling back with you.' : 'You’re there. Just enjoy it.'} lead={over ? 'The scene can stay where it is. The feeling is yours.' : 'Close your eyes if you like. There’s nothing to do here.'}>
        <Sun warm={0.55 + Math.min(1, seconds / SCENE_SECONDS) * 0.45} />
        <p key={line} className="ag-scene">{line}</p>
        {!over && <p className="ag-timer" aria-hidden="true">{clock(SCENE_SECONDS - seconds)}</p>}
        <button type="button" className={over ? 'ag-main' : 'ag-soft'} onClick={() => onFinish(`You spent a while here: ${scene[0].trim()}. Go back any time, it costs nothing.`)}>{over ? 'Come back' : 'Come back early'}</button>
      </Screen>
    );
  }
  const step = STEPS[at];
  return (
    <Screen title={step.ask} lead={at === 0 ? 'Anywhere at all, real or made up. We’re only here to enjoy it.' : `${at + 1} of ${STEPS.length}`}>
      {at === 0 && <div className="ag-chips" role="group" aria-label="Scenes to borrow">{SCENES.map((s) => <button key={s} type="button" aria-pressed={scene[0] === s} onClick={() => { set(s); setNudge(null); }}>{s}</button>)}</div>}
      <Field key={at} label={step.label} max={160} value={scene[at]} onChange={set} placeholder={step.hint} nudge={nudge} onEnter={next} />
      <div className="ag-actions">
        <button type="button" className="ag-main" onClick={next}>{at === STEPS.length - 1 ? 'Step inside' : 'Next'}</button>
        {at > 0 && <button type="button" className="ag-soft" onClick={() => { setAt(at - 1); setNudge(null); }}>Back</button>}
      </div>
    </Screen>
  );
}
