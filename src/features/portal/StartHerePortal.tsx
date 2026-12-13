import { ArrowRight, BookOpen, GraduationCap, Headphones, Sun, Smile, Star, Video, Music, type LucideIcon } from 'lucide-react';

interface StartHerePortalProps {
  onSelectAdult: (target?: 'dashboard' | 'workout') => void;
  onSelectKids: () => void;
  onSelectMantras: () => void;
  onSelectMusic?: () => void;
  userName?: string;
}

/** What is inside, in the same words the app's own menu uses. */
const ADULT: [LucideIcon, string, string][] = [
  [Sun, 'Today', 'A 5-minute practice'],
  [GraduationCap, 'Courses', 'Meditation, feelings and more'],
  [Headphones, 'Sounds', 'Mantras and calm music'],
  [BookOpen, 'Journal', 'Write what you feel'],
];
const KIDS: [LucideIcon, string, string][] = [
  [Smile, 'Feelings', 'Games about feelings'],
  [Star, 'Habits', 'Good habits, every day'],
  [Video, 'Sunday class', 'Live with Sim Katyal'],
];

function Door({ tag, title, line, image, alt, imagePos, items, button, note, onClick }: {
  tag: string; title: string; line: string; image: string; alt: string; imagePos: string;
  items: [LucideIcon, string, string][]; button: string; note: string; onClick: () => void;
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-lg">
      <div className="flex items-center gap-4 p-5 pb-4">
        <img src={image} alt={alt} loading="lazy" className={`h-24 w-24 sm:h-28 sm:w-28 flex-shrink-0 rounded-full bg-[#F7F1E6] object-cover ${imagePos}`} />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">{tag}</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight text-[var(--text-primary)]">{title}</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{line}</p>
        </div>
      </div>
      <div className="px-5">
        <p className="mb-2 text-sm font-semibold text-[var(--text-primary)]">What’s inside</p>
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
          {items.map(([Icon, name, desc]) => (
            <li key={name} className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left sm:gap-3 rounded-2xl border border-[var(--border-subtle)] p-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"><Icon size={20} aria-hidden="true" /></span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-[var(--text-primary)]">{name}</span>
                <span className="block text-[13px] leading-snug text-[var(--text-secondary)]">{desc}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto p-5">
        <button type="button" onClick={onClick} className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 text-base font-bold text-[var(--bg-color)] hover:opacity-90 active:scale-[0.98] cursor-pointer">
          {button} <ArrowRight size={18} aria-hidden="true" />
        </button>
        <p className="mt-2 text-center text-[13px] text-[var(--text-secondary)]">{note}</p>
      </div>
    </article>
  );
}

export function StartHerePortal({ onSelectAdult, onSelectKids, onSelectMantras, userName }: StartHerePortalProps) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto mb-7 max-w-2xl text-center">
        <h1 style={{ fontSize: 'clamp(28px, 4vw, 40px)' }} className="font-serif leading-tight text-[var(--text-primary)]">
          {userName ? `Welcome, ${userName}` : 'Short daily practice for a calmer mind'}
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">Who is it for?</p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Door
          tag="For me" title="Adult Mind Gym" line="Practise a few minutes a day."
          image="/marketing/adult-character-hero.webp" alt="" imagePos="object-[center_25%]"
          items={ADULT} button="Start for me"
          note="The daily practice is free. Membership adds every course."
          onClick={() => onSelectAdult('dashboard')}
        />
        <Door
          tag="For my child · ages 3–12" title="Kids Mind Gym" line="Play, learn feelings, build habits."
          image="/marketing/kids/smily-boy-chirpy-header.webp" alt="" imagePos="object-center"
          items={KIDS} button="See the kids programme"
          note="A membership for your child."
          onClick={onSelectKids}
        />
      </div>

      <button type="button" onClick={onSelectMantras} className="mt-5 flex min-h-[64px] w-full items-center gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left hover:border-[var(--accent-primary)] cursor-pointer">
        <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600"><Music size={20} aria-hidden="true" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold text-[var(--text-primary)]">Only want mantras or music?</span>
          <span className="block text-sm text-[var(--text-secondary)]">Listen and chant here</span>
        </span>
        <ArrowRight size={18} className="flex-shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
      </button>
    </div>
  );
}

export default StartHerePortal;
