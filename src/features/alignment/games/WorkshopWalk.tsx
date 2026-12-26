import { useState } from 'react';
import { Atelier } from '../atelier/Atelier';
import { WALK } from '../examples';

/** The line at which each corner fills with colour: Body, Home, Relationships, Work. */
const FILLS = [1, 3, 4, 5];

/** "I'm in my Creative Workshop now": one line at a time, and the room comes to life around it. */
export function WorkshopWalk({ onDone }: { onDone: () => void }) {
  const [at, setAt] = useState(0);
  const last = at === WALK.length - 1;
  return (
    <div className="ag-screen">
      <Atelier paint={FILLS.map((line) => (at >= line ? 1 : 0))} visitors={last ? [1, 1, 1, 1] : undefined} />
      <p key={at} className="ag-story" role="status">{WALK[at]}</p>
      <div className="ag-actions">
        <button type="button" className="ag-main" onClick={() => (last ? onDone() : setAt(at + 1))}>{last ? 'Now paint my own' : 'Mm, yes. Next'}</button>
        {!last && <button type="button" className="ag-soft" onClick={onDone}>Go to the room</button>}
      </div>
    </div>
  );
}
