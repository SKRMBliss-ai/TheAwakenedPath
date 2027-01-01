import { useState } from 'react';
import { todayKey } from '../../practice-path/dailyRhythm';
import { Coach } from '../Coach';
import { Field, Screen, type GameProps } from '../kit';
import { WHY_NOT_HOW, isHowOrWhen } from '../scale';

/** Coming back to a want: does it still feel right, and can it be said more clearly? Every wording is kept. */
export function Vision({ gym, seed, safe, onInfo, onNext, onFinish }: GameProps) {
  const [id, setId] = useState<string | null>(seed ?? null);
  const [draft, setDraft] = useState<string | null>(null);
  const [nudge, setNudge] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const wants = [...gym.data.wants].reverse();
  const w = wants.find((x) => x.id === id);

  if (!wants.length) {
    return (
      <Screen title="Your first vision starts in the Workshop." lead="Say one thing you want and why. Next time you come back, it will be waiting here to grow.">
        <button type="button" className="ag-main" onClick={() => onNext('workshop')}>Open the Creative Workshop</button>
      </Screen>
    );
  }
  if (!w) {
    return (
      <Screen title="Which vision shall we visit?" lead="Tap one to read it again and say it more clearly.">
        <div className="ag-list">{wants.slice(0, 12).map((x) => (
          <button key={x.id} type="button" className="ag-game" onClick={() => setId(x.id)}><strong>I want {x.want}</strong><small>{x.area} · v{(x.past?.length ?? 0) + 1}</small></button>))}</div>
      </Screen>
    );
  }
  const version = (w.past?.length ?? 0) + 1;
  const save = () => {
    const text = draft!.trim().replace(/^i want\s+/i, '');
    if (!text || text === w.want) { setNudge('Change a word or two, or leave it as it is.'); return; }
    if (isHowOrWhen(text)) { setNudge(WHY_NOT_HOW); return; }
    if (!safe(text)) return;
    const kept = gym.update((d) => ({ ...d, wants: d.wants.map((x) => (x.id === w.id ? { ...x, want: text, past: [...(x.past ?? []), { day: todayKey(), want: x.want }] } : x)) }));
    if (!kept) { setNudge('This device is out of room. Remove an older entry and try again.'); return; }
    setDraft(null); setNudge(null); setSaved(true);
  };
  if (draft !== null) {
    return (
      <Screen title="Say it a little clearer." lead="More detail, or lighter words. Whichever feels better.">
        <Field label="I want…" rows={3} max={200} value={draft} onChange={(t) => { setDraft(t); setNudge(null); }} nudge={nudge} onEnter={save} />
        <Coach text={draft} onChange={setDraft} onInfo={onInfo} />
        <div className="ag-actions"><button type="button" className="ag-main" onClick={save}>Save as v{version + 1}</button>
          <button type="button" className="ag-soft" onClick={() => { setDraft(null); setNudge(null); }}>Leave it as it was</button></div>
      </Screen>
    );
  }
  return (
    <Screen title={`I want ${w.want}`} lead={saved ? `That’s v${version}. Your earlier words are kept below.` : 'Read it slowly. How does it feel today?'}>
      <p className="ag-timer">{w.area} · v{version}{w.held ? ` · held in focus ${w.held === 1 ? 'once' : `${w.held} times`}` : ''}</p>
      {w.because.length > 0 && <ul className="ag-because">{w.because.map((b) => <li key={b}>because {b}</li>)}</ul>}
      <div className="ag-actions">
        <button type="button" className="ag-main" onClick={() => onNext('focus', w.id)}>Hold it for 68 seconds</button>
        <button type="button" className="ag-soft" onClick={() => setDraft(w.want)}>{saved ? 'Change it again' : 'Make it clearer'}</button>
        <button type="button" className="ag-soft" onClick={() => onFinish(saved ? `Your vision is on v${version}, and clearer for it.` : 'Still lovely as it is. Visiting it counts.')}>{saved ? 'Finish' : 'Still feels lovely'}</button>
      </div>
      {!!w.past?.length && <details className="ag-all"><summary>How it has grown ({w.past.length})</summary>
        <ul className="ag-sheet">{w.past.map((p, i) => <li key={i}><p><b>v{i + 1}</b> until {p.day}</p><p>I want {p.want}</p></li>).reverse()}</ul></details>}
    </Screen>
  );
}
