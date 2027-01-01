import { useEffect, useState } from 'react';
import { Coach } from '../Coach';
import { Field, Screen, type GameProps } from '../kit';
import { useSeconds } from '../time';

const STRETCH = 17, R = 88, ROUND = 2 * Math.PI * R;
const ALONG = ['Just the thought of it.', 'What do you love about it?', 'Who are you, with this in your life?', 'Let it feel easy.'];

/** Seventeen seconds, up to four in a row, with nothing pulling the other way. */
export function Focus({ gym, seed, paused, safe, onInfo, onQuiet, onFinish }: GameProps) {
  const from = gym.data.wants.find((w) => w.id === seed);
  const [text, setText] = useState(from ? from.want : '');
  const [picked, setPicked] = useState(from?.id);
  const [goal, setGoal] = useState<number | null>(null);
  const [nudge, setNudge] = useState<string | null>(null);

  const begin = (seconds: number) => {
    if (!text.trim()) { setNudge('One thing you love. A word will do.'); return; }
    if (!safe(text)) return;
    setNudge(null); setGoal(seconds);
  };
  const done = () => {
    if (goal === 68 && picked) gym.update((d) => ({ ...d, wants: d.wants.map((w) => (w.id === picked ? { ...w, held: (w.held ?? 0) + 1 } : w)) }));
    onFinish(`${goal} seconds of pure focus on ${text.trim()}.`);
  };
  if (goal !== null) return <Hold text={text.trim()} goal={goal} paused={paused} onQuiet={onQuiet} onDone={done} onStop={() => setGoal(null)} />;
  return (
    <Screen title="What do you love thinking about?" lead="Choose one thing. Then keep your mind on it while the timer runs.">
      <Field label="I’ll hold" rows={2} max={200} value={text} onChange={(t) => { setText(t); setPicked(undefined); setNudge(null); }} placeholder="a quiet morning by the sea" nudge={nudge} />
      <Coach text={text} onChange={(t) => { setText(t); setPicked(undefined); }} onInfo={onInfo} />
      {gym.data.wants.length > 0 && <div className="ag-chips" role="group" aria-label="Your visions">{gym.data.wants.slice(-4).reverse().map((w) => (
        <button key={w.id} type="button" aria-pressed={picked === w.id} onClick={() => { setText(w.want); setPicked(w.id); setNudge(null); }}>{w.want}</button>))}</div>}
      <div className="ag-actions"><button type="button" className="ag-main" onClick={() => begin(68)}>Hold for 68 seconds</button>
        <button type="button" className="ag-soft" onClick={() => begin(17)}>Just 17</button></div>
    </Screen>
  );
}

function Hold({ text, goal, paused, onQuiet, onDone, onStop }: { text: string; goal: number; paused: boolean; onQuiet: (q: boolean) => void; onDone: () => void; onStop: () => void }) {
  /** Seconds given back when a doubt slipped in. */
  const [lost, setLost] = useState(0);
  const total = useSeconds(!paused);
  const held = Math.min(goal, total - lost);
  const full = held >= goal;
  const stretch = Math.min(3, Math.floor(held / STRETCH));
  useEffect(() => { onQuiet(!full); return () => onQuiet(false); }, [full, onQuiet]);
  return (
    <Screen title={text} lead={full ? 'That was pure focus. Keep the feeling, it’s yours.' : ALONG[stretch]}>
      <div className="ag-ring">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r={R} /><circle className="is-held" cx="100" cy="100" r={R} strokeDasharray={ROUND} strokeDashoffset={ROUND * (1 - held / goal)} />
          {goal > STRETCH && [0, 1, 2, 3].map((n) => <line key={n} x1="100" y1="4" x2="100" y2="20" transform={`rotate(${n * 90} 100 100)`} />)}
        </svg>
        <p><b>{held}</b> of {goal}</p>
      </div>
      <p className="ag-timer" role="status">{full ? 'Complete.' : stretch ? `${stretch * STRETCH} seconds held` : ''}</p>
      <div className="ag-actions">
        {full ? <button type="button" className="ag-main" onClick={onDone}>Lovely, finish</button>
          : <button type="button" className="ag-soft" onClick={() => setLost(total - Math.floor(held / STRETCH) * STRETCH)}>A doubt slipped in</button>}
        {!full && <button type="button" className="ag-link" onClick={onStop}>Stop here</button>}
      </div>
      {!full && <p className="ag-timer">If a “how” or a “when” turns up, tap the button. You’ll go back to the start of this 17, no further.</p>}
    </Screen>
  );
}
