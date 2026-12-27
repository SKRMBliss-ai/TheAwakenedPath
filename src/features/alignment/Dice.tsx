import { Dices } from 'lucide-react';
import './atelier/atelier.css';
import type { Pip, useDice } from './dice';

const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest' });

export function InspireButton({ onClick }: { onClick: () => void }) {
  return <button type="button" className="ag-inspire" onClick={onClick}><Dices size={26} aria-hidden="true" />Inspire me</button>;
}

/** The dice tumble, the ideas churn past, and whatever they land on can be taken. */
export function DiceTray<T extends Pip>({ dice, label, onPick, onAgain }: {
  dice: ReturnType<typeof useDice<T>>; label: (item: T) => string; onPick: (item: T) => void; onAgain: () => void;
}) {
  const { rows, step, landed, rolling } = dice;
  if (!rows) return null;
  return (
    <section className="ag-tray" aria-label="Ideas from the dice" ref={reveal}>
      <p className="ag-tray-title" role="status">{rolling ? 'Rolling…' : 'Which one makes you smile?'}</p>
      {rows.map(({ pool, got }, i) => {
        const down = i < landed;
        const shown = down ? got : pool[(step + i) % pool.length];
        return (
          <button key={i} type="button" disabled={!down} className={`ag-roll ag-tube-${shown.corner} ${down ? 'is-down' : 'is-rolling'}`}
            onClick={() => { dice.close(); onPick(got); }}>
            <span className="ag-cube" aria-hidden="true"><span className="ag-die"><i /><i /><i /><i /><i /><i /></span></span>
            <span><small>{label(shown)}</small><b>{shown.text}</b></span>
          </button>
        );
      })}
      <div className="ag-deck-row">
        <button type="button" className="ag-soft" onClick={onAgain}>Roll again</button>
        <button type="button" className="ag-link" onClick={dice.close}>Not now</button>
      </div>
    </section>
  );
}
