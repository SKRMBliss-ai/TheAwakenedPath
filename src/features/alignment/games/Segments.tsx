import { useState } from 'react';
import { BriefcaseBusiness, Car, MoonStar, Phone, Sunrise } from 'lucide-react';
import { todayKey } from '../../practice-path/dailyRhythm';
import { wordCount } from '../scale';
import { newId } from '../store';
import { Field, Screen, type GameProps } from '../kit';
import { DiceTray, InspireButton } from '../Dice';
import { inThirds, useDice, type Pip } from '../dice';

const MOMENTS = [
  { name: 'Waking Up', icon: Sunrise, ideas: ['to ease into the day', 'to notice one good thing before my phone', 'to wake up rested and clear-headed', 'to start calm and unhurried'] },
  { name: 'Commute', icon: Car, ideas: ['a safe, smooth trip', 'to arrive refreshed', 'to enjoy the music, or the quiet', 'to notice something I’d love to have or do'] },
  { name: 'Phone Call', icon: Phone, ideas: ['to understand and be understood', 'to leave them feeling better', 'to listen without hurrying', 'to laugh at least once'] },
  { name: 'Meeting', icon: BriefcaseBusiness, ideas: ['to be clear and calm', 'to enjoy the people in the room', 'to help one idea along', 'to leave with energy to spare'] },
  { name: 'Sleep', icon: MoonStar, ideas: ['to let the day go', 'to wake up rested', 'to love how my bed feels', 'to drift off thinking of something nice'] },
];

type Idea = Pip & { moment: (typeof MOMENTS)[number] };
/** Every intention with the moment it belongs to, one moment after another. */
const IDEAS: Idea[] = MOMENTS.flatMap((m, n) => m.ideas.map((text) => ({ key: `${m.name} ${text}`, text, corner: n % 4, moment: m })));

export function Segments({ gym, safe, onFinish }: GameProps) {
  const [moment, setMoment] = useState<(typeof MOMENTS)[number] | null>(null);
  const [text, setText] = useState('');
  const [nudge, setNudge] = useState<string | null>(null);
  const dice = useDice<Idea>();
  const roll = () => dice.roll(inThirds(IDEAS));
  const today = gym.data.segments.filter((s) => s.day === todayKey());

  const prepave = () => {
    const intention = text.trim().replace(/^in this segment,?\s*i intend\s*/i, '');
    if (!moment) return;
    if (wordCount(intention) < 2) { setNudge('One short sentence is plenty.'); return; }
    if (!safe(intention)) return;
    // Only the newest few weeks are kept: these are for the next hour, not the archive.
    const kept = gym.update((d) => ({ ...d, segments: [...d.segments, { id: newId(), day: todayKey(), moment: moment.name, intention }].slice(-200) }));
    if (!kept) { setNudge('This device is out of room, so this one can’t be saved. Say it to yourself, it works just as well.'); return; }
    gym.count('segments');
    onFinish(`${moment.name}: “In this segment, I intend ${intention}”. Off you go.`);
  };

  if (!moment) {
    return (
      <Screen title="What’s next in your day?" lead="Pick the part you’re about to walk into.">
        <div className="ag-moments">{MOMENTS.map((m) => <button key={m.name} type="button" onClick={() => setMoment(m)}><m.icon size={24} aria-hidden="true" />{m.name}</button>)}</div>
        {dice.rows
          ? <DiceTray dice={dice} onAgain={roll} label={(i) => i.moment.name} onPick={(i) => { setMoment(i.moment); setText(i.text); setNudge(null); }} />
          : <InspireButton onClick={roll} />}
        {today.length > 0 && <><h3 className="ag-sub">Prepaved today</h3><ul className="ag-sheet">{today.map((s) => <li key={s.id}><p><b>{s.moment}</b></p><p>I intend {s.intention}</p></li>)}</ul></>}
      </Screen>
    );
  }
  return (
    <Screen title={moment.name} lead="What would you most like from this bit?">
      <Field label="In this segment, I intend…" rows={2} max={160} value={text} onChange={setText} nudge={nudge} onEnter={prepave} />
      <div className="ag-chips" role="group" aria-label="Intentions to borrow">{moment.ideas.map((i) => <button key={i} type="button" aria-pressed={text === i} onClick={() => { setText(i); setNudge(null); }}>{i}</button>)}</div>
      <div className="ag-actions">
        <button type="button" className="ag-main" onClick={prepave}>Prepave it</button>
        <button type="button" className="ag-soft" onClick={() => { setMoment(null); setText(''); setNudge(null); }}>Pick another moment</button>
      </div>
    </Screen>
  );
}
