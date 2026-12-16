import { BookOpen, ChevronRight, Feather, HeartPulse, PlayCircle, Target } from 'lucide-react';

/** Every course in one place: what the "Courses" button on the phone bar opens. */
const COURSES = [
  { id: 'meditation-course', icon: Target, title: 'Meditation Course', sub: 'Train your focus, level by level', tag: 'Paid' },
  { id: 'emotion-course', icon: HeartPulse, title: 'Feelings & Emotions', sub: 'Understand what you feel and why', tag: 'Paid' },
  { id: 'intelligence', icon: BookOpen, title: 'The Power of Now', sub: 'Presence, chapter by chapter', tag: 'Free' },
  { id: 'wisdom_untethered', icon: Feather, title: 'Wisdom Untethered', sub: 'Letting go of what holds you', tag: 'Free' },
  { id: 'videos', icon: PlayCircle, title: 'Videos', sub: 'Talks and short lessons', tag: '' },
];

const LAST = 'mg-last-course';

/** Call whenever a screen opens; only course screens are remembered. */
export function rememberCourse(id: string) {
  if (!COURSES.some((c) => c.id === id)) return;
  try { localStorage.setItem(LAST, id); } catch { /* private mode */ }
}

export function CourseList({ onOpen }: { onOpen: (id: string) => void }) {
  let last: string | null = null;
  try { last = localStorage.getItem(LAST); } catch { /* private mode */ }
  const seen = COURSES.find((c) => c.id === last);
  // A first visit starts with a free course, never a payment page.
  const first = seen ?? COURSES.find((c) => c.id === 'intelligence')!;
  const FirstIcon = first.icon;
  return (
    <div className="w-full max-w-2xl mx-auto px-1 pb-24">
      <h1 className="text-3xl font-serif text-[var(--text-primary)] mb-4">Courses</h1>
      <div className="rounded-3xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <p className="text-base text-[var(--text-secondary)]">{seen ? 'Continue where you left off' : 'A gentle place to start'}</p>
        <div className="mt-3 flex items-center gap-4">
          <span className="shrink-0 w-12 h-12 rounded-full flex items-center justify-center bg-[var(--bg-surface-hover)] text-[var(--accent-primary)]"><FirstIcon size={22} /></span>
          <span className="min-w-0">
            <span className="block text-xl font-semibold text-[var(--text-primary)]">{first.title}</span>
            <span className="block text-base text-[var(--text-secondary)]">{first.sub}</span>
          </span>
        </div>
        <button type="button" onClick={() => onOpen(first.id)}
          className="mt-4 w-full min-h-[52px] rounded-full bg-[var(--accent-primary)] text-[var(--bg-color)] text-base font-bold">
          {seen ? 'Continue' : 'Start'}
        </button>
      </div>
      <h2 className="mt-8 mb-1 text-base font-semibold text-[var(--text-secondary)]">Other courses</h2>
      <ul className="divide-y divide-[var(--border-subtle)]">
        {COURSES.filter((c) => c !== first).map(({ id, icon: Icon, title, tag }) => (
          <li key={id}>
            <button type="button" onClick={() => onOpen(id)} className="w-full min-h-[56px] flex items-center gap-3 text-left px-2">
              <Icon size={20} className="shrink-0 text-[var(--text-muted)]" />
              <span className="flex-1 min-w-0 text-base text-[var(--text-primary)]">{title}</span>
              {tag && <span className="text-sm text-[var(--text-secondary)]">{tag}</span>}
              <ChevronRight size={18} className="shrink-0 text-[var(--text-muted)]" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
