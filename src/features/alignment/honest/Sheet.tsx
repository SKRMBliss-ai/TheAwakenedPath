import { useEffect, useRef } from 'react';
import type { GymData } from '../store';
import { TRAITS, addDays, dateOf, logOf, noticed } from './log';

/** The paper sheet: 51 points down, four weeks across, Monday to Sunday. With `onPick`, tapping a name ticks it for today. */
export function Sheet({ data, today, picked, onPick }: { data: GymData; today: string; picked?: number[]; onPick?: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const first = addDays(today, -((dateOf(today).getDay() + 6) % 7) - 21);
  const days = Array.from({ length: 28 }, (_, i) => addDays(first, i));
  const hits = days.map((d) => new Set(d === today && picked ? picked : noticed(logOf(data, d))));
  // This week is the last of the four, off to the right: start there.
  useEffect(() => { const b = box.current, now = b?.querySelector<HTMLElement>('th.is-now'); if (b && now) b.scrollLeft = now.offsetLeft - b.clientWidth + now.offsetWidth * 2; }, []);
  return (
    <div className="hc-paper" ref={box} tabIndex={0} role="region" aria-label="Four-week sheet. Scrolls sideways.">
      <table><thead><tr><th scope="col">{onPick ? 'Tap to tick today' : 'Point'}</th>{days.map((d) => <th key={d} scope="col" className={d === today ? 'is-now' : undefined}>{dateOf(d).toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 2)}<small>{Number(d.slice(8))}</small></th>)}</tr></thead>
        <tbody>{TRAITS.map((t) => (
          <tr key={t.n}><th scope="row">{onPick ? <button type="button" aria-pressed={!!picked?.includes(t.n)} onClick={() => onPick(t.n)}><small>{t.n}</small>{t.name}</button> : <span><small>{t.n}</small>{t.name}</span>}</th>
            {days.map((d, i) => <td key={d} className={d === today ? 'is-now' : undefined}>{hits[i].has(t.n) && <><i aria-hidden="true" /><span className="sr-only">noticed</span></>}</td>)}</tr>))}</tbody>
        <tfoot><tr><th scope="row"><span>Total</span></th>{days.map((d, i) => <td key={d}>{hits[i].size || ''}</td>)}</tr></tfoot></table>
    </div>
  );
}
