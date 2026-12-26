import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { todayKey } from '../../practice-path/dailyRhythm';
import { WHY_NOT_HOW, isHowOrWhen, wordCount } from '../scale';
import { AREAS, newId, type Area } from '../store';
import { Field, Screen, SoftTimer, type GameProps } from '../kit';
import { useSeconds } from '../time';

const HINT: Record<Area, string> = {
  'My Body': 'to feel strong on the stairs', 'My Home': 'a quiet corner to read in',
  'My Relationships': 'easy, laughing dinners', 'My Work': 'to do the part I’m best at',
};

export function Workshop({ gym, paused, safe, onFinish }: GameProps) {
  const [area, setArea] = useState<Area>('My Body');
  const [want, setWant] = useState('');
  const [because, setBecause] = useState(['', '', '']);
  const [nudge, setNudge] = useState<{ at: number; text: string } | null>(null);
  const [made, setMade] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const seconds = useSeconds(!paused);
  const mine = gym.data.wants.filter((w) => w.area === area);

  const add = () => {
    const reasons = because.map((b) => b.trim());
    if (!want.trim()) { setNudge({ at: -1, text: 'Start small. What would be nice?' }); return; }
    if (isHowOrWhen(want)) { setNudge({ at: -1, text: WHY_NOT_HOW }); return; }
    const worry = reasons.findIndex(isHowOrWhen);
    if (worry >= 0) { setNudge({ at: worry, text: WHY_NOT_HOW }); return; }
    const missing = [0, 1].find((i) => wordCount(reasons[i]) < 2);
    if (missing !== undefined) { setNudge({ at: missing, text: 'Two reasons make it real. What’s one more thing you’d love about it?' }); return; }
    if (!safe([want, ...reasons].join(' '))) return;
    const kept = gym.update((d) => ({ ...d, wants: [...d.wants, { id: newId(), day: todayKey(), area, want: want.trim(), because: reasons.filter(Boolean) }] }));
    if (!kept) { setNudge({ at: -1, text: 'This device is out of room. Remove an older entry and try again.' }); return; }
    setWant(''); setBecause(['', '', '']); setNudge(null); setMade((n) => n + 1);
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
    if (to === null) return;
    const next = (to + AREAS.length) % AREAS.length;
    setArea(AREAS[next]); tabs.current[next]?.focus();
  };

  return (
    <Screen title="Open the workshop." lead="Say what you want, then enjoy the reasons. The how and the when aren’t your job in here.">
      <SoftTimer seconds={seconds} of={900} over="That’s a full workshop. Leave while it’s still fun." />
      <div className="ag-tabs" role="tablist" aria-label="Areas of life">
        {AREAS.map((a, i) => <button key={a} ref={(el) => { tabs.current[i] = el; }} id={`ag-tab-${i}`} type="button" role="tab" aria-selected={a === area} aria-controls="ag-panel" tabIndex={a === area ? 0 : -1} onKeyDown={(e) => onKey(e, i)} onClick={() => { setArea(a); setNudge(null); }}>{a}</button>)}
      </div>
      <div role="tabpanel" id="ag-panel" aria-labelledby={`ag-tab-${AREAS.indexOf(area)}`}>
        <Field label="I want…" rows={1} max={160} value={want} onChange={setWant} placeholder={HINT[area]} nudge={nudge?.at === -1 ? nudge.text : null} />
        {because.map((b, i) => (
          <Field key={i} label={i === 2 ? '…because (if there’s one more)' : '…because'} rows={1} max={200} value={b}
            onChange={(v) => setBecause((all) => all.map((x, n) => (n === i ? v : x)))} nudge={nudge?.at === i ? nudge.text : null} />
        ))}
        <button type="button" className={made ? 'ag-soft' : 'ag-main'} onClick={add}>Put it on the {area.replace('My ', '')} sheet</button>
        {mine.length > 0 && <ul className="ag-sheet">{[...mine].reverse().map((w) => (
          <li key={w.id}><p><b>I want {w.want}</b></p>{w.because.map((b, i) => <p key={i}>…because {b.replace(/^because\s+/i, '')}</p>)}
            <button type="button" aria-label={`Remove: ${w.want}`} onClick={() => gym.update((d) => ({ ...d, wants: d.wants.filter((x) => x.id !== w.id) }))}><X size={18} /></button></li>
        ))}</ul>}
      </div>
      {made > 0 && <button type="button" className="ag-main" onClick={() => onFinish(`${made === 1 ? 'One want' : `${made} wants`}, with good reasons. Tomorrow, keep an eye out for things you like and bring them in.`)}>Close the workshop</button>}
    </Screen>
  );
}
