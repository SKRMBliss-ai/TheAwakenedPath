import type { ReactNode } from 'react';
import { Armchair, Brain, Ear, Eye, Flame, Hash, Moon, RotateCcw, Sparkles, Timer, Trophy, VolumeX, Wind, type LucideIcon } from 'lucide-react';

// Pictures for the lesson screens: each long line becomes an icon and a few
// words, and the full sentence opens on tap.

const ICONS: [RegExp, LucideIcon][] = [
  [/reset|start again|again from|wander|intrud|distract/i, RotateCcw],
  [/posture|sit|spine|chair|hands|feet/i, Armchair],
  [/breath|inhale|exhale/i, Wind],
  [/no words|silen|no numbers|mantra|speak/i, VolumeX],
  [/visual|see|picture|eyes|screen|object|image/i, Eye],
  [/sound|hear|audio|tick|clock/i, Ear],
  [/minute|second|timer|time|duration/i, Timer],
  [/count|number/i, Hash],
  [/relax|calm|release|tension/i, Moon],
  [/aware|conscious/i, Sparkles],
  [/hard|difficult|challenge|discipline/i, Flame],
  [/unlock|complete|graduat|benchmark|session/i, Trophy],
];

export const iconFor = (text: string): LucideIcon => ICONS.find(([re]) => re.test(text))?.[1] ?? Brain;

/** "Posture: sit upright…" gives "Posture"; otherwise the first few words. */
export function headline(text: string): string {
  const label = /^([^:.]{2,40}):\s/.exec(text);
  if (label) return label[1];
  const clause = text.split(/[,.;:]/)[0].trim();
  const words = clause.split(/\s+/);
  return words.length > 7 ? `${words.slice(0, 6).join(' ')}…` : clause;
}

export function Fold({ text, title, icon, step }: { text: ReactNode; title: string; icon: LucideIcon; step?: number }) {
  const Icon = icon;
  return (
    <details className="mc-tile">
      <summary>
        <span className="mc-tile__icon" aria-hidden="true"><Icon size={22} /></span>
        <span className="mc-tile__title">{step != null && <small>Step {step}</small>}{title}</span>
      </summary>
      <div className="mc-tile__body">{text}</div>
    </details>
  );
}

export function Steps({ items }: { items: string[] }) {
  return (
    <div className="mc-tiles">
      {items.map((s, i) => <Fold key={s} step={i + 1} icon={iconFor(headline(s) + ' ' + s)} title={headline(s)} text={s.replace(/^[^:.]{2,40}:\s+/, '')} />)}
    </div>
  );
}

/** The whole exercise in three pictures. */
export function Glance({ minutes, need }: { minutes: number; need: number }) {
  const parts: [LucideIcon, string, string][] = [
    [Armchair, 'Sit still', 'Back straight'],
    [Timer, `${minutes} min`, 'Practise'],
    [Trophy, `${need} in a row`, 'To finish'],
  ];
  return (
    <ul className="mc-glance">
      {parts.map(([Icon, big, small]) => (
        <li key={small}><Icon size={26} aria-hidden="true" /><b>{big}</b><span>{small}</span></li>
      ))}
    </ul>
  );
}
