import { Check, Lock, Sun } from 'lucide-react';
import type { ItemSummary, Snapshot } from '../types';

/** "Your path": the levels, always in reach beside the course screens. */
export function PathRail({ snap, openId, onHome, onOpen }: { snap: Snapshot; openId: string | null; onHome: () => void; onOpen: (id: string) => void }) {
  const levels = snap.items.filter((i) => i.kind === 'exercise' && i.phase === 'phase1');
  const cur = levels.find((l) => l.status === 'open');
  const nextLevel = cur ? levels[levels.indexOf(cur) + 1] : undefined;

  return (
    <nav className="mc-rail" aria-labelledby="mc-path-h">
      <h2 className="mc-kicker" id="mc-path-h">Your path</h2>
      <ol className="mc-levels">
        <li>
          <button type="button" className="mc-lv" aria-current={openId ? undefined : 'page'} aria-label="Today" onClick={onHome}>
            <span className="mc-lv__n"><Sun size={16} aria-hidden="true" /></span>
            <span className="mc-lv__t"><span>Today</span></span>
          </button>
        </li>
        {levels.map((l, i) => <Level key={l.id} it={l} no={i + 1} current={l.id === cur?.id} open={l.id === openId} opensNext={l.id === nextLevel?.id} onOpen={onOpen} />)}
      </ol>
    </nav>
  );
}

function Level({ it, no, current, open, opensNext, onOpen }: { it: ItemSummary; no: number; current: boolean; open: boolean; opensNext: boolean; onOpen: (id: string) => void }) {
  const locked = it.status === 'locked';
  const done = it.status === 'done';
  const sub = done ? 'Done' : current ? 'You are here' : opensNext ? `Next: opens after Level ${no - 1}` : locked ? 'Locked' : 'Open';
  return (
    <li>
      <button type="button" className="mc-lv" data-current={current ? '1' : '0'} aria-current={open ? 'page' : undefined} aria-label={`Level ${no}: ${it.title}. ${sub}`} title={it.title} disabled={locked} onClick={() => onOpen(it.id)}>
        <span className="mc-lv__n" data-s={it.status}>{done ? <Check size={16} aria-hidden="true" /> : locked ? <Lock size={14} aria-hidden="true" /> : no}</span>
        <span className="mc-lv__t"><span>{it.title}</span><small>Level {no} · {sub}</small></span>
      </button>
    </li>
  );
}
