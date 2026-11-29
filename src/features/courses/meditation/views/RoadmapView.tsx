import { Check, Lock } from 'lucide-react';
import { itemLabel, phaseState, progressNow, requirementText, roundNoun } from '../helpers';
import { TodayCard } from './TodayCard';
import type { ItemSummary, Snapshot } from '../types';

/**
 * The visual journey. Vertical on mobile; on desktop the path winds down a
 * central spine with exercises alternating either side. Driven entirely by the
 * server's course data and each item's real status.
 */
export function RoadmapView({ snap, onOpen }: { snap: Snapshot; onOpen: (id: string) => void }) {
  const currentId = snap.summary?.currentId;
  const phase1Complete = snap.items.filter((i) => i.phase === 'phase1').every((i) => i.status === 'done');

  return (
    <div className="mc-appear">
      <p className="mc-kicker">Your journey</p>
      <h1 className="mc-h2" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>The roadmap</h1>
      <p className="mc-p" style={{ marginTop: 10, maxWidth: '62ch' }}>
        Start with today's practice. Each level opens as you finish the one before it.
      </p>
      <TodayCard snap={snap} onOpen={onOpen} />

      {snap.phases.map((ph, level) => {
        const items = snap.items.filter((i) => i.phase === ph.id);
        return (
          <details key={ph.id} className="mc-phase mc-level" open={phaseState(snap, ph) === 'current' && items.some((i) => i.id === currentId)}>
            <summary>
              <span className="mc-level__num" aria-hidden="true">{level + 1}</span>
              <span className="mc-level__text">
                <span className="mc-kicker mc-kicker--champ">{ph.kicker}</span>
                <span className="mc-h3">{ph.title}</span>
              </span>
              <span className="mc-chip">{items.every((i) => i.status === 'soon') ? `${items.length} planned` : `${items.filter((i) => i.status === 'done').length} / ${items.filter((i) => i.status !== 'soon').length}`}</span>
            </summary>
            <p className="mc-p" style={{ margin: '4px 0 16px' }}>{ph.blurb}</p>
            {ph.id === 'phase2' && !phase1Complete && (
              <div className="mc-phase__gate"><Lock size={16} aria-hidden="true" /> Phase 2 opens when you complete Exercise 10 and graduate Phase 1.</div>
            )}
            <ol className="mc-path mc-path--list">
              {items.map((it) => (
                <Node key={it.id} it={it} snap={snap} current={it.id === currentId} onOpen={onOpen} />
              ))}
            </ol>
          </details>
        );
      })}
    </div>
  );
}

function unlockHint(snap: Snapshot, it: ItemSummary): string {
  const idx = snap.items.findIndex((x) => x.id === it.id);
  const prev = [...snap.items.slice(0, idx)].reverse().find((x) => x.kind === 'exercise');
  if (!prev) return 'Locked';
  return `Opens after you complete ${itemLabel(prev)}`;
}

function Node({ it, snap, current, onOpen }: { it: ItemSummary; snap: Snapshot; current: boolean; onOpen: (id: string) => void }) {
  const locked = it.status === 'locked';
  const now = progressNow(it);
  const need = it.roundsRequired ?? 0;
  const pct = need ? Math.min(100, (now / need) * 100) : 0;
  const unit = roundNoun(it);
  const soon = it.status === 'soon';

  const inner = (
    <>
      <span className="mc-node__eyebrow">{itemLabel(it)}{it.episode ? ` · ${it.episode}` : ''}</span>
      <h3 className="mc-node__title">{it.title}</h3>
      {!locked && <p className="mc-node__obj">{it.objective}</p>}
      <div className="mc-node__meta">
        {it.status === 'done' && <span className="mc-chip mc-chip--ok"><Check size={12} aria-hidden="true" /> Completed</span>}
        {current && it.status === 'open' && <span className="mc-chip mc-chip--warn" style={{ color: 'var(--mc-champ)', borderColor: 'rgba(220,201,168,.4)' }}>You are here</span>}
        {soon && <span className="mc-chip mc-chip--warn">Script in development</span>}
        {locked && <span><Lock size={12} style={{ verticalAlign: '-1px' }} aria-hidden="true" /> {unlockHint(snap, it)}</span>}
        {!locked && !soon && it.kind === 'exercise' && it.status !== 'done' && need > 0 && <span>{requirementText(it)} to unlock the next</span>}
      </div>
      {!locked && !soon && it.kind === 'exercise' && it.status !== 'done' && need > 0 && now > 0 && (
        <>
          <div className="mc-node__bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
          <span className="mc-small" style={{ display: 'block', marginTop: 6 }}>{now} / {need} {unit}</span>
        </>
      )}
    </>
  );

  return (
    <li className="mc-node" data-s={it.status} data-current={current ? '1' : '0'}>
      <span className="mc-node__dot" aria-hidden="true">
        {it.status === 'done' ? <Check size={20} /> : locked ? <Lock size={16} /> : it.number ?? '•'}
      </span>
      {locked ? (
        <div className="mc-node__card" role="group" aria-label={`${itemLabel(it)}: ${it.title}, locked. ${unlockHint(snap, it)}`}>{inner}</div>
      ) : (
        <button type="button" className="mc-node__card" onClick={() => onOpen(it.id)} aria-label={`${itemLabel(it)}: ${it.title}. ${it.status === 'done' ? 'Completed.' : soon ? 'Script in development.' : 'Open.'}`}>{inner}</button>
      )}
    </li>
  );
}
