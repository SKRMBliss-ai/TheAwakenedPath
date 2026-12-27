import { useState } from 'react';
import { Field, Screen, type GameProps } from '../kit';
import { AREAS, keepSession, type Area } from '../store';

type Answer = 'enduring' | 'good';

/** A weekly look at the four pillars: what is only being put up with, and what feels good there. */
export function Sift({ gym, safe, onFinish }: GameProps) {
  const [answers, setAnswers] = useState<Partial<Record<Area, Answer>>>({});
  const [at, setAt] = useState<number | null>(null);
  const [good, setGood] = useState<Partial<Record<Area, string>>>({});
  const [nudge, setNudge] = useState<string | null>(null);
  const heavy = AREAS.filter((a) => answers[a] === 'enduring');

  const finish = () => {
    const lines = AREAS.filter((a) => answers[a]).map((a) => (answers[a] === 'good' ? `${a}: feels good` : `${a}: ${good[a]?.trim() ? `I like ${good[a]!.trim()}` : 'putting up with something'}`));
    keepSession(gym, 'sift', 'My weekly sift', lines);
    onFinish(heavy.length ? 'You noticed what you were only putting up with, and looked for the good beside it.' : 'All four feel good this week. Enjoy that.');
  };
  const start = () => {
    if (Object.keys(answers).length < AREAS.length) { setNudge('One tap for each of the four.'); return; }
    setNudge(null);
    if (heavy.length) setAt(0); else finish();
  };
  const next = () => { if (good[area!]?.trim() && !safe(good[area!]!)) return; if (at! + 1 < heavy.length) setAt(at! + 1); else finish(); };

  const area = at === null ? null : heavy[at];
  if (area) {
    return (
      <Screen title={`${area}. What does feel good there?`} lead="However small. If something needs to change, you can still change it. This only decides where your eyes rest.">
        <Field key={area} label="I like" rows={2} max={160} value={good[area] ?? ''} onChange={(t) => setGood({ ...good, [area]: t })} onEnter={next} />
        <div className="ag-actions"><button type="button" className="ag-main" onClick={next}>{at! + 1 < heavy.length ? 'Next' : 'Finish'}</button>
          <button type="button" className="ag-link" onClick={next}>Nothing yet, and that’s all right</button></div>
      </Screen>
    );
  }
  return (
    <Screen title="How are the four pillars this week?" lead="Be honest about the ones you’re just getting through.">
      {AREAS.map((a) => (
        <div key={a} className="ag-pillar" role="group" aria-label={a}><b>{a}</b>
          <div className="ag-chips">{([['good', 'Feels good'], ['enduring', 'Putting up with it']] as const).map(([v, label]) => (
            <button key={v} type="button" aria-pressed={answers[a] === v} onClick={() => { setAnswers({ ...answers, [a]: v }); setNudge(null); }}>{label}</button>))}</div></div>))}
      <p className="ag-nudge" role="status">{nudge}</p>
      <button type="button" className="ag-main" onClick={start}>Sift</button>
    </Screen>
  );
}
