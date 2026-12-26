import { useMemo } from 'react';
import { bestOf, dayStreak, describeResult, resultKind, type DayResult } from '../results';
import type { ItemSummary } from '../types';

/** Recent days, best result and day streak for one exercise. */
export function ResultHistory({ item, results }: { item: ItemSummary; results: DayResult[] }) {
  const kind = resultKind(item);
  const mine = useMemo(() => results.filter((r) => r.itemId === item.id), [results, item.id]);
  if (!mine.length) return null;
  const best = bestOf(kind, mine);
  const streak = dayStreak(mine);
  return (
    <div className="mc-res__hist">
      <div className="mc-strip__stats" style={{ justifyContent: 'flex-start', gap: 28 }}>
        <div className="mc-stat"><b>{best ? describeResult(kind, best) : '—'}</b><span>Best</span></div>
        <div className="mc-stat"><b>{streak}</b><span>Day streak</span></div>
        <div className="mc-stat"><b>{new Set(mine.map((r) => r.day)).size}</b><span>Days logged</span></div>
      </div>
      <ol className="mc-history">
        {mine.slice(0, 7).map((r) => (
          <li key={r.id}>
            <time dateTime={r.day}>{new Date(r.at).toLocaleDateString([], { day: 'numeric', month: 'short' })}</time>
            <div>{describeResult(kind, r)}{r.note && <em>“{r.note}”</em>}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}
