import { useEffect, useState } from 'react';
import {
  Armchair, Wind, Timer, NotebookPen, Sofa, RotateCcw, Flame, Footprints, Trophy,
  Hash, type LucideIcon,
} from 'lucide-react';

// The pictures on the Meditation Course sales page. Colours come from the CSS
// variables the page sets: --ink, --sub, --card, --line, --accent, --on-accent.



/** A scattered mind beside a focused one. */
export function FocusPicture() {
  const thoughts: [number, number, string][] = [
    [62, 46, 'email?'], [208, 34, 'dinner'], [52, 138, 'that call'], [214, 128, 'phone'], [132, 176, 'what if'], [136, 22, 'later'],
  ];
  return (
    <div className="mcv-two">
      <figure className="mcv-card">
        <svg viewBox="0 0 270 200" role="img" aria-label="A head full of scattered thoughts">
          <path d="M135 100 62 46 208 34 52 138 214 128 132 176 136 22 135 100" fill="none" stroke="var(--line)" strokeWidth="1.5" strokeDasharray="4 5" />
          <circle cx="135" cy="100" r="22" fill="var(--sub)" opacity=".35" />
          {thoughts.map(([x, y, t], i) => (
            <g key={t} className="mcv-drift" style={{ animationDelay: `${i * -0.9}s` }}>
              <rect x={x - 36} y={y - 14} width="72" height="28" rx="14" fill="var(--card)" stroke="var(--line)" strokeWidth="1.5" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fill="var(--sub)">{t}</text>
            </g>
          ))}
        </svg>
        <figcaption><b>Today</b>Your attention jumps from thought to thought.</figcaption>
      </figure>
      <figure className="mcv-card">
        <svg viewBox="0 0 270 200" role="img" aria-label="One point of focus with calm rings around it">
          {[78, 58, 38].map((r, i) => (
            <circle key={r} className="mcv-ring" cx="135" cy="100" r={r} fill="none" stroke="var(--accent)" strokeWidth="1.5" style={{ animationDelay: `${i * 0.8}s` }} />
          ))}
          <circle cx="135" cy="100" r="18" fill="var(--accent)" />
          <text x="135" y="105" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--on-accent)">1</text>
        </svg>
        <figcaption><b>The practice</b>One thing at a time. Notice, reset, begin again.</figcaption>
      </figure>
    </div>
  );
}

const ROUND = 30;

/** A real 30-second round of level 1, so the visitor feels the Reset Rule. */
export function TryRound() {
  const [state, setState] = useState<'idle' | 'run' | 'done'>('idle');
  const [left, setLeft] = useState(ROUND);
  const [resets, setResets] = useState(0);
  useEffect(() => {
    if (state !== 'run') return;
    if (left <= 0) { setState('done'); return; }
    const t = window.setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [state, left]);
  const start = () => { setLeft(ROUND); setResets(0); setState('run'); };
  return (
    <div className="mcv-card mcv-try">
      <div className="mcv-dial" style={{ background: `conic-gradient(var(--accent) ${((ROUND - left) / ROUND) * 360}deg, var(--line) 0)` }}>
        <span>{state === 'done' ? '✓' : left}<small>{state === 'done' ? 'done' : 'seconds'}</small></span>
      </div>
      <p aria-live="polite">
        {state === 'idle' && 'Close your eyes and count backwards from 30, one number a second. The moment another thought comes in, tap Reset.'}
        {state === 'run' && 'Count 30, 29, 28… Another thought? Tap Reset and start again.'}
        {state === 'done' && (resets === 0
          ? 'A clean round, with no resets. The course asks for 10 clean rounds in a row before the next level opens.'
          : `You reset ${resets} ${resets === 1 ? 'time' : 'times'}. Every time you noticed, that was the training.`)}
      </p>
      {state === 'run'
        ? <button type="button" className="mcv-btn mcv-reset" onClick={() => { setResets((n) => n + 1); setLeft(ROUND); }}><RotateCcw size={20} aria-hidden="true" /> Reset</button>
        : <button type="button" className="mcv-btn" onClick={start}>{state === 'done' ? 'Try again' : 'Start 30 seconds'}</button>}
    </div>
  );
}

const DAY: [LucideIcon, string, string, string][] = [
  [Armchair, '1', 'Sit', 'A firm chair, back straight'],
  [Wind, '2', 'Breathe', 'In 5, hold 5, out 5, pause 5'],
  [Timer, '3', 'Practise', '10 minutes of one exercise'],
  [NotebookPen, '4', 'Log', 'Your rounds and streak'],
];

export function DayStrip() {
  return (
    <ol className="mcv-row">
      {DAY.map(([Icon, n, t, d]) => (
        <li key={t} className="mcv-card">
          <span className="mcv-icon"><Icon size={28} aria-hidden="true" /></span>
          <b>{n}. {t}</b><span>{d}</span>
        </li>
      ))}
    </ol>
  );
}

const WEEK: [LucideIcon, string][] = [
  [Sofa, 'Your space and posture'],
  [Wind, 'Breathing and body scan'],
  [Hash, 'Count from 100 to 0'],
  [RotateCcw, 'The Reset Rule'],
  [Flame, 'Longer focus'],
  [Footprints, 'Focus in daily life'],
  [Trophy, 'Check in and plan ahead'],
];

export function BootcampWeek() {
  return (
    <ol className="mcv-week">
      {WEEK.map(([Icon, t], i) => (
        <li key={t} className="mcv-card">
          <small>Day {i + 1}</small>
          <span className="mcv-icon"><Icon size={24} aria-hidden="true" /></span>
          <span>{t}</span>
        </li>
      ))}
    </ol>
  );
}

// Each level: one-word name, the skill it trains, and a teaser. The method
// stays inside the course, and nothing here promises a result.
const LEVELS: [string, string, string][] = [
  ['Notice', 'Practise catching the moment your mind slips away.', 'The task sounds almost too easy. Then you try it, and meet how busy your mind really is. What you do in that moment is the heart of the whole course.'],
  ['Alert', 'Practise staying awake inside a task.', 'Just when the first level starts to feel familiar, one small change takes autopilot away. You will find out how much of your attention was running on habit.'],
  ['Steady', 'Practise keeping your place while your mind wants to drift.', 'This is where patience gets tested. A slip costs more here, and how you begin again teaches you something about yourself.'],
  ['Anchor', 'Practise resting on one thing without chasing the next thought.', 'The support you relied on so far is taken away. One very simple thing takes its place, and choosing it is part of the practice.'],
  ['Observe', 'Practise close attention to what you usually glance at.', 'Something ordinary from your own home becomes your teacher. You may be surprised how much of it you have never really seen.'],
  ['Sense', 'Practise a richer, fuller kind of attention.', 'Seeing is only one part. This level opens up the rest, and asks more of your imagination than you might expect.'],
  ['Shape', 'Practise keeping a picture clear while it changes.', 'Until now you held things still. Here they start to move, and keeping them sharp is a new kind of challenge.'],
  ['Immerse', 'Practise holding many details at once, calmly.', 'You go from one object to a whole world of your own choosing. Staying inside it is the real exercise.'],
  ['Listen', 'Practise listening inwardly with nothing to look at.', 'Everything visual is set aside. What remains is quieter and more delicate than it sounds.'],
  ['Stillness', 'Practise being aware with nothing to hold.', 'No tools and no supports. Every level before this one has been preparing you for these ten minutes.'],
];

// One small drawing per level, in the same order.
const ART = [
  // Notice: a line of thought, and one dot that has wandered off
  <><circle cx="14" cy="56" r="5" /><circle cx="32" cy="56" r="5" /><circle cx="50" cy="56" r="5" /><circle cx="68" cy="30" r="6" fill="currentColor" /><path d="M55 52 Q62 46 65 36" strokeDasharray="3 4" /><circle cx="84" cy="56" r="5" /></>,
  // Alert: an open eye
  <><path d="M12 48 Q48 16 84 48 Q48 80 12 48 Z" /><circle cx="48" cy="48" r="11" fill="currentColor" /><path d="M48 14 V6 M24 22 L19 15 M72 22 L77 15" /></>,
  // Steady: balanced stones
  <><ellipse cx="48" cy="74" rx="28" ry="9" /><ellipse cx="50" cy="55" rx="21" ry="8" /><ellipse cx="46" cy="39" rx="14" ry="7" /><ellipse cx="49" cy="25" rx="8" ry="6" fill="currentColor" /></>,
  // Anchor: one point, held in rings
  <><circle cx="48" cy="48" r="36" opacity=".35" /><circle cx="48" cy="48" r="24" opacity=".65" /><circle cx="48" cy="48" r="12" /><circle cx="48" cy="48" r="4" fill="currentColor" /></>,
  // Observe: an apple under a glass
  <><path d="M40 34 C24 26 14 42 20 56 C25 70 33 76 40 70 C47 76 55 70 58 62" /><path d="M40 34 Q40 22 50 18" /><circle cx="62" cy="46" r="17" /><path d="M74 58 L86 72" /></>,
  // Sense: five senses around the centre
  <><circle cx="48" cy="48" r="10" fill="currentColor" /><circle cx="48" cy="14" r="7" /><circle cx="80" cy="38" r="7" /><circle cx="68" cy="76" r="7" /><circle cx="28" cy="76" r="7" /><circle cx="16" cy="38" r="7" /><path d="M48 24 V34 M70 41 L61 44 M62 68 L55 58 M34 68 L41 58 M26 41 L35 44" /></>,
  // Shape: a turning cube
  <><path d="M48 24 L70 36 V60 L48 72 L26 60 V36 Z M26 36 L48 48 L70 36 M48 48 V72" /><path d="M16 66 Q48 94 80 66 M80 66 L70 68 M80 66 L79 76" /></>,
  // Immerse: a whole landscape
  <><circle cx="68" cy="28" r="9" fill="currentColor" /><path d="M8 72 L34 36 L52 62 L64 48 L88 72 Z" /><path d="M20 84 H76" opacity=".5" /></>,
  // Listen: a clock and its sound
  <><circle cx="40" cy="48" r="26" /><path d="M40 32 V48 L51 55" /><path d="M72 36 Q80 48 72 60 M80 28 Q94 48 80 68" /></>,
  // Stillness: a moon over still water
  <><path d="M58 18 A22 22 0 1 0 68 52 A18 18 0 0 1 58 18 Z" fill="currentColor" /><path d="M14 68 H82 M24 77 H72 M36 86 H60" opacity=".6" /></>,
];

export function Ladder() {
  const [open, setOpen] = useState<number[]>([]);
  const flip = (i: number) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));
  return (
    <ol className="mcv-ladder">
      {LEVELS.map(([title, skill, teaser], i) => {
        const turned = open.includes(i);
        return (
          <li key={title}>
            <button type="button" className={`mcv-flip${turned ? ' on' : ''}`} aria-expanded={turned} onClick={() => flip(i)}>
              <span className="mcv-face mcv-front mcv-card" aria-hidden={turned}>
                <svg viewBox="0 0 96 96" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">{ART[i]}</svg>
                <span className="mcv-level"><small>Level {i + 1}</small><b>{title}</b></span>
                <span className="mcv-hint">Flip</span>
              </span>
              <span className="mcv-face mcv-back mcv-card" aria-hidden={!turned}>
                <b>{skill}</b>
                <span>{teaser}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export const VISUALS_CSS = `
  .mcv-card { background: var(--card); border: 1px solid var(--line); border-radius: 24px; margin: 0; }
  .mcv-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 28px; }
  .mcv-two figure { padding: 16px; text-align: center; }
  .mcv-two svg { width: 100%; max-width: 360px; height: auto; }
  .mcv-two figcaption { color: var(--sub); font-size: 15px; line-height: 1.55; }
  .mcv-two figcaption b { display: block; color: var(--ink); font-size: 18px; }
  .mcv-drift { animation: mcv-drift 5s ease-in-out infinite; }
  @keyframes mcv-drift { 50% { transform: translate(5px, -7px); } }
  .mcv-ring { transform-origin: 135px 100px; animation: mcv-breathe 8s ease-in-out infinite; opacity: .5; }
  @keyframes mcv-breathe { 50% { transform: scale(1.12); opacity: .15; } }
  .mcv-try { max-width: 520px; margin: 28px auto 0; padding: 28px 22px; display: flex; flex-direction: column; align-items: center; gap: 18px; text-align: center; }
  .mcv-try p { margin: 0; color: var(--sub); font-size: 16px; line-height: 1.6; min-height: 76px; }
  .mcv-dial { width: 170px; height: 170px; border-radius: 50%; display: grid; place-items: center; }
  .mcv-dial span { width: 146px; height: 146px; border-radius: 50%; background: var(--solid); display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 52px; line-height: 1; color: var(--ink); }
  .mcv-dial small { font-size: 13px; color: var(--sub); margin-top: 6px; }
  .mcv-btn { min-height: 54px; width: 100%; border: 0; border-radius: 999px; background: var(--accent); color: var(--on-accent); font: inherit; font-weight: 700; font-size: 17px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
  .mcv-reset { background: #B4472F; color: #fff; }
  .mcv-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  .mcv-row, .mcv-week, .mcv-ladder { list-style: none; padding: 0; margin: 28px 0 0; display: grid; gap: 12px; }
  .mcv-row { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .mcv-row li, .mcv-week li { padding: 18px 12px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; color: var(--sub); font-size: 14px; line-height: 1.45; }
  .mcv-row b { color: var(--ink); font-size: 17px; }
  .mcv-week { grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 10px; }
  .mcv-week small, .mcv-level small { font-size: 11px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: var(--accent); }
  .mcv-icon { flex: none; width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; color: var(--accent); background: color-mix(in srgb, var(--accent) 16%, transparent); }
  .mcv-ladder { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .mcv-ladder li { display: grid; perspective: 900px; }
  .mcv-flip { display: grid; width: 100%; padding: 0; border: 0; background: none; cursor: pointer; font: inherit; color: var(--sub); transform-style: preserve-3d; transition: transform .5s ease; }
  .mcv-flip.on { transform: rotateY(180deg); }
  .mcv-flip:focus-visible { outline: 2px solid var(--accent); border-radius: 24px; }
  .mcv-face { grid-area: 1 / 1; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 20px 14px; min-height: 230px; text-align: center; }
  .mcv-front { background: var(--face); color: var(--face-ink); --accent: var(--face-ink); }
  .mcv-face svg { width: 84px; height: 84px; color: var(--accent); }
  .mcv-face .mcv-level { display: flex; flex-direction: column; gap: 4px; align-items: center; }
  .mcv-level b { color: var(--ink); font-size: 17px; }
  .mcv-hint { font-size: 12px; opacity: .7; }
  .mcv-back { transform: rotateY(180deg); background: var(--solid); border-color: var(--accent); font-size: 14px; line-height: 1.5; }
  .mcv-back b { color: var(--ink); font-size: 14.5px; }
  @media (max-width: 1000px) { .mcv-ladder { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 860px) {
    .mcv-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .mcv-week { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .mcv-week li:last-child { grid-column: 1 / -1; }
  }
  @media (max-width: 640px) {
    .mcv-two { grid-template-columns: 1fr; }
    .mcv-ladder { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (prefers-reduced-motion: reduce) { .mcv-drift, .mcv-ring { animation: none; } .mcv-flip { transition: none; } }
`;
