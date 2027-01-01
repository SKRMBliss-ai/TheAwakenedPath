import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { Info, X } from 'lucide-react';
import { GAMES, LOWEST, isOpen, lifterFor, shortEmotion, type GameId } from './scale';
import { LEVELS } from './climb';
import { GOLDEN_RULE, GUIDES } from './guides';
import { evidenceFor } from './evidence';
import { Behind } from './kit';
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
export function Drawer({ name, onClose, children }: { name: string; onClose: () => void; children: ReactNode }) {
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

export const GotIt = ({ main }: { main?: boolean }) => <button type="button" className={main ? 'ag-main' : 'ag-soft'} onClick={shut}>Got it — Back to Practice</button>;

export function PracticeGuide({ id, onClose }: { id: PracticeId; onClose: () => void }) {
  const t = TEACHINGS[id];
  return (
    <Drawer name={t.name} onClose={onClose}>
      <Part title="Why We Do This"><p>{t.why}</p></Part>
      <Part title="When to Use It"><p>{t.when}</p></Part>
      <Part title="Key Principle to Remember"><p className="ag-principle">{t.principle}</p></Part>
      {id !== 'coach' && <Behind of={evidenceFor(id)} />}
      <div className="ag-guide-go"><GotIt main /></div>
    </Drawer>
  );
}

/** What the check-in's (i) opens: how to choose a level, with the gauge's teaching folded underneath. */
export function CheckInGuide({ onClose }: { onClose: () => void }) {
  const t = TEACHINGS.tuner;
  return (
    <Drawer name="Finding your level" onClose={onClose}>
      <p>Tap the level that comes closest to how you’re feeling right now. It doesn’t have to be an exact match.</p>
      <p>Think of this as checking your emotional fuel gauge, not taking a test. You need to know where you are before you can decide which direction to move in.</p>
      <p>And you don’t have to jump straight from feeling low to feeling joyful. Just find one thought or feeling that brings you a little relief. Even a small shift can help you move towards better-feeling thoughts and experiences.</p>
      <details className="ag-all">
        <summary>More about the emotional fuel gauge</summary>
        <div className="ag-more">
          <Part title="Why We Do This"><p>{t.why}</p></Part>
          <Part title="When to Use It"><p>{t.when}</p></Part>
          <Part title="Key Principle to Remember"><p className="ag-principle">{t.principle}</p></Part>
          <Behind of={evidenceFor('tuner')} />
        </div>
      </details>
      <div className="ag-guide-go"><GotIt main /></div>
    </Drawer>
  );
}

export function BookGuide({ playing, onStart, onClose }: { playing: boolean; onStart: (game: GameId) => void; onClose: () => void }) {
  return (
    <Drawer name="The Book of Positive Aspects (Process #8)" onClose={onClose}>
      <Part title="Ideal Set-Point"><p>Lower-numbered Alignment Range (#1–#12): best when you feel neutral, hopeful, or good, and want to sharpen your focus.</p></Part>
      <Part title="What It’s All About"><ul>
        <li>Whatever you give your attention to grows larger. By deliberately choosing a subject that matters to you and listing its <i>positive aspects</i>, the Law of Attraction draws in more matching thoughts, turning a gentle appreciation into a powerful point of attraction.</li>
        <li>Staying focused on <i>one</i> chosen subject builds far more momentum than jumping randomly from topic to topic.</li>
        <li>Appreciation of yourself and others is the closest match to Source Energy and naturally dissolves resistance.</li></ul></Part>
      <Part title="When to Play"><ul>
        <li>When you want to improve how you feel about a specific person, situation, place, or yourself</li>
        <li>When you are feeling neutral to good and want to build strong positive momentum on an important area of your life</li></ul></Part>
      <Behind of={evidenceFor('aspects')} />
      <p className="ag-rule">If you don’t feel as good or better after a few minutes, pause and switch to a gentler, higher-numbered process.</p>
      <div className="ag-guide-go">
        {!playing && <button type="button" className="ag-main" onClick={(e) => { shut(e); onStart('aspects'); }}>Open My Book</button>}
        <GotIt main={playing} />
      </div>
    </Drawer>
  );
}

export function GameGuide({ game, level, playing, onStart, onClose }: {
  game: Exclude<GameId, PracticeId | 'aspects'>; level: number | null;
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
          <ol className="ag-scale" aria-hidden="true">
            {LEVELS.map((l) => <li key={l}><span>{level === l && 'You'}</span><i className={`${l >= from && l <= to ? `is-${g.kind}` : ''}${level === l ? ' is-you' : ''}`} /><span>{(l === from || l === to) && shortEmotion(l)}</span></li>)}
          </ol>
          {level !== null && <p className="ag-guide-you">The ringed level is you: {shortEmotion(level)} ({level}).</p>}
        </Part>
        <Part title={g.fromBook ? 'Pro tip from the book' : 'Pro tip'}><p>{g.tip}</p></Part>
        {game !== 'thoughts' && <Behind of={evidenceFor(game)} />}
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
