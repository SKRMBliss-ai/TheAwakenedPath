import { useState } from 'react';
import { RoomArt } from './atelier/RoomArt';
import './atelier/atelier.css';
import { WONDER, type Crop, type Spark } from './ideas';
import { DiceTray, InspireButton } from './Dice';
import { inThirds, useDice } from './dice';
import { AREAS } from './store';
import { skyAt } from './time';
import { todayKey } from '../practice-path/dailyRhythm';

/** The painted room, there once for every close-up on the page to borrow from. */
function Source({ id }: { id: string }) {
  const [sky] = useState(() => skyAt(new Date().getHours()));
  return <svg className="ag-source" aria-hidden="true"><g id={id}><RoomArt sky={sky} id={`${id}-win`} /></g></svg>;
}
const Closeup = ({ from, crop: [x, y, w] }: { from: string; crop: Crop }) => (
  <svg className="ag-paint ag-closeup" viewBox={`${x} ${y} ${w} ${w * 0.5625}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href={`#${from}`} /></svg>
);

/** One picture card at a time: an idea, a question to make it real, and a way to take it. */
export function Sparks({ items, ask, use, onUse }: { items: Spark[]; ask: keyof typeof WONDER; use: string; onUse: (spark: Spark) => void }) {
  // A different card is on top each day.
  const [at, setAt] = useState(() => (Number(todayKey().replace(/\D/g, '')) * 5) % items.length);
  const spark = items[at];
  const dice = useDice<Spark>();
  const roll = () => dice.roll(inThirds(items));
  if (dice.rows) return <DiceTray dice={dice} onAgain={roll} onPick={onUse} label={(s) => (ask === 'notice' ? 'Can you see…' : AREAS[s.corner])} />;
  return (
    <section className={`ag-deck ag-tube-${spark.corner}`} aria-label="Ideas to borrow">
      <Source id="ag-deck-art" />
      <InspireButton onClick={roll} />
      <div key={spark.key} className="ag-card">
        <Closeup from="ag-deck-art" crop={spark.crop} />
        <div role="status">
          <p className="ag-card-lead">{spark.lead}…</p>
          <p className="ag-card-text">{spark.text}</p>
          <p className="ag-card-wonder">{WONDER[ask][at % WONDER[ask].length]}</p>
        </div>
      </div>
      <div className="ag-deck-row">
        <button type="button" className="ag-soft" onClick={() => onUse(spark)}>{use}</button>
        <button type="button" className="ag-link" onClick={() => setAt((at + 1) % items.length)}>Another idea</button>
        <span>{at + 1} of {items.length}</span>
      </div>
    </section>
  );
}

/** Every idea for one corner at once, as a board of pictures. */
export function MoodBoard({ items, onUse, labelledBy }: { items: Spark[]; onUse: (spark: Spark) => void; labelledBy: string }) {
  const dice = useDice<Spark>();
  const roll = () => dice.roll(inThirds(items));
  if (dice.rows) return <DiceTray dice={dice} onAgain={roll} onPick={onUse} label={(s) => AREAS[s.corner]} />;
  return (
    <>
    <InspireButton onClick={roll} />
    <div className="ag-board" role="group" aria-labelledby={labelledBy}>
      <Source id="ag-board-art" />
      {items.map((s) => <button key={s.key} type="button" onClick={() => onUse(s)}><Closeup from="ag-board-art" crop={s.crop} /><span>{s.text}</span></button>)}
    </div>
    </>
  );
}
