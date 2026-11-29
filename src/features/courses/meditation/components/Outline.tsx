import { useEffect, useRef } from 'react';
import { Check, ListTree, Lock, X } from 'lucide-react';
import { itemLabel } from '../helpers';
import type { ItemSummary, Snapshot } from '../types';

/** "3 of 19 done" plus a thin bar. The number students keep asking about, always one glance away. */
export function CountBar({ snap }: { snap: Snapshot }) {
  const s = snap.summary;
  if (!s) return null;
  return (
    <div className="mc-count-bar">
      <span><strong>{s.doneCount}</strong> of {s.total} done</span>
      <span className="mc-count-bar__track" role="progressbar" aria-valuemin={0} aria-valuemax={s.total} aria-valuenow={s.doneCount} aria-label={`${s.doneCount} of ${s.total} steps done`}>
        <i style={{ width: `${s.pct}%` }} />
      </span>
    </div>
  );
}

function StatusIcon({ it, current }: { it: ItemSummary; current: boolean }) {
  if (it.status === 'done') return <><Check size={14} aria-hidden="true" /><span className="mc-sr">Completed. </span></>;
  if (it.status === 'locked') return <><Lock size={12} aria-hidden="true" /><span className="mc-sr">Locked. </span></>;
  if (it.status === 'soon') return <><span className="mc-sr">Script in development. </span></>;
  return <>{current ? <i className="mc-out__dot" aria-hidden="true" /> : null}<span className="mc-sr">{current ? 'Up next. ' : 'Open. '}</span></>;
}

/**
 * The whole course at a glance, like a document's tab list: every lesson and
 * exercise in order, grouped by level, with what is done, what is next and what
 * is still locked. Locked rows can be read but not opened.
 */
export function Outline({ snap, activeId, onOpen }: { snap: Snapshot; activeId?: string | null; onOpen: (id: string) => void }) {
  const currentId = snap.summary?.currentId ?? null;
  const ref = useRef<HTMLElement>(null);

  // Keep the current step in view inside a long list.
  useEffect(() => {
    const el = ref.current?.querySelector('[aria-current="step"], [data-current="1"]');
    (el as HTMLElement | null)?.scrollIntoView?.({ block: 'nearest' });
  }, [activeId, currentId]);

  return (
    <nav ref={ref} className="mc-out" aria-label="Course outline">
      <div className="mc-out__head">
        <span className="mc-kicker">Course outline</span>
        <CountBar snap={snap} />
        {snap.summary && <span className="mc-small">{snap.summary.exercisesDone} of {snap.summary.exercisesTotal} exercises complete</span>}
      </div>
      {snap.phases.map((ph) => {
        const items = snap.items.filter((i) => i.phase === ph.id);
        const done = items.filter((i) => i.status === 'done').length;
        const planned = items.filter((i) => i.status === 'soon').length;
        return (
          <section key={ph.id} aria-label={ph.title}>
            <h3 className="mc-out__phase"><span>{ph.title}</span><span>{planned === items.length ? `${planned} planned` : `${done}/${items.length - planned}`}</span></h3>
            <ol>
              {items.map((it) => {
                const locked = it.status === 'locked';
                const isActive = it.id === activeId;
                const current = it.id === currentId;
                const inner = (
                  <>
                    <span className="mc-out__icon" data-s={it.status}><StatusIcon it={it} current={current} /></span>
                    <span className="mc-out__txt">
                      <span className="mc-out__label">{itemLabel(it)}</span>
                      <span className="mc-out__title">{it.title}</span>
                    </span>
                  </>
                );
                return (
                  <li key={it.id}>
                    {locked ? (
                      <div className="mc-out__row" data-s="locked">{inner}</div>
                    ) : (
                      <button type="button" className="mc-out__row" data-s={it.status} data-current={current ? '1' : '0'}
                        aria-current={isActive ? 'step' : undefined} onClick={() => onOpen(it.id)}>
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </nav>
  );
}

/** Narrow screens: the same outline in a native modal sheet (focus trap and Esc come free). */
export function OutlineSheet({ snap, activeId, open, onClose, onOpen }: {
  snap: Snapshot; activeId?: string | null; open: boolean; onClose: () => void; onOpen: (id: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} className="mc-sheet" aria-label="Course outline" onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="mc-sheet__bar">
        <span className="mc-h3">Course outline</span>
        <button type="button" className="mc-btn mc-btn--ghost mc-btn--sm" onClick={onClose} aria-label="Close outline"><X size={16} aria-hidden="true" /> Close</button>
      </div>
      <Outline snap={snap} activeId={activeId} onOpen={(id) => { onClose(); onOpen(id); }} />
    </dialog>
  );
}

/** The always-available entry point on narrow screens. */
export function OutlineButton({ snap, onClick }: { snap: Snapshot; onClick: () => void }) {
  const s = snap.summary;
  return (
    <button type="button" className="mc-btn mc-btn--ghost mc-btn--sm mc-outline-btn" onClick={onClick}>
      <ListTree size={16} aria-hidden="true" /> Outline{s ? ` · ${s.doneCount} of ${s.total} done` : ''}
    </button>
  );
}
