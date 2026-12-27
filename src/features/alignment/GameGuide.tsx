import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { Info, X } from 'lucide-react';
import { GAMES, LOWEST, isOpen, lifterFor, shortEmotion, type GameId } from './scale';
import { GOLDEN_RULE, GUIDES } from './guides';
import { TEACHINGS, isPractice, type PracticeId } from './teachings';

export function InfoButton({ game, onClick }: { game: GameId | PracticeId; onClick: () => void }) {
  return (
    <button type="button" className="ag-info" aria-label={`About ${isPractice(game) ? TEACHINGS[game].name : GAMES[game].name}: why and when`} aria-haspopup="dialog" onClick={onClick}>
      <Info size={20} strokeWidth={1.6} aria-hidden="true" />
    </button>
  );
}

const Part = ({ title, children }: { title: string; children: ReactNode }) => <section><h3>{title}</h3>{children}</section>;

/** Closes the drawer the button sits in. */
const shut = (e: MouseEvent<HTMLElement>) => e.currentTarget.closest('dialog')?.close();

/** A drawer from the bottom on a phone, a card in the middle on a wider screen. */
function Drawer({ name, onClose, children }: { name: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (box.current && !box.current.open) box.current.showModal(); }, []);
  return (
    <dialog ref={box} className="ag-guide" aria-labelledby="ag-guide-name" onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="ag-guide-in">
        <header>
          <h2 id="ag-guide-name">{name}</h2>
          <button type="button" aria-label="Close" onClick={shut}><X size={24} aria-hidden="true" /></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

const GotIt = ({ main }: { main?: boolean }) => <button type="button" className={main ? 'ag-main' : 'ag-soft'} onClick={shut}>Got it — Back to Practice</button>;

export function PracticeGuide({ id, onClose }: { id: PracticeId; onClose: () => void }) {
  const t = TEACHINGS[id];
  return (
    <Drawer name={t.name} onClose={onClose}>
      <Part title="Why We Do This"><p>{t.why}</p></Part>
      <Part title="When to Use It"><p>{t.when}</p></Part>
      <Part title="Key Principle to Remember"><p className="ag-principle">{t.principle}</p></Part>
      <div className="ag-guide-go"><GotIt main /></div>
    </Drawer>
  );
}

export function GameGuide({ game, level, playing, onStart, onClose }: {
  game: Exclude<GameId, PracticeId>; level: number | null;
  /** True when opened from inside the game, so nothing restarts. */
  playing: boolean;
  onStart: (game: GameId) => void; onClose: () => void;
}) {
  const g = GUIDES[game];
  const [from, to] = g.range ?? [1, LOWEST];
  const locked = !playing && level !== null && !isOpen(game, level);
  return (
    <Drawer name={GAMES[game].name} onClose={onClose}>
        <Part title="Why play this game"><p>{g.why}</p></Part>
        <Part title="When to play"><ul>{g.when.map((w) => <li key={w}>{w}</li>)}</ul></Part>
        <Part title="Ideal emotional set-point">
          <p className={`ag-range is-${g.kind}`}>{g.range ? `${from}–${to} · ${shortEmotion(from)} to ${shortEmotion(to)}` : 'Any level'}</p>
          <div className="ag-scale" aria-hidden="true">
            {Array.from({ length: LOWEST }, (_, i) => <i key={i} className={`${i + 1 >= from && i + 1 <= to ? `is-${g.kind}` : ''}${level === i + 1 ? ' is-you' : ''}`} />)}
          </div>
          {level !== null && <p className="ag-guide-you">The ringed mark is you: {shortEmotion(level)} ({level}).</p>}
        </Part>
        <Part title={g.fromBook ? 'Pro tip from the book' : 'Pro tip'}><p>{g.tip}</p></Part>
        <p className="ag-rule">{GOLDEN_RULE}</p>
        <div className="ag-guide-go">
          {locked ? <>
            <p>This one opens when you feel lighter.</p>
            <button type="button" className="ag-main" onClick={(e) => { shut(e); onStart(lifterFor(level!)); }}>Play {GAMES[lifterFor(level!)].name} first</button>
          </> : !playing && <button type="button" className="ag-main" onClick={(e) => { shut(e); onStart(game); }}>Start this game</button>}
          <GotIt main={playing} />
        </div>
    </Drawer>
  );
}
