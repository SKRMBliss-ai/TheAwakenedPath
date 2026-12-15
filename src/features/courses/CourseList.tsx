import { BookOpen, ChevronRight, Feather, HeartPulse, PlayCircle, Target } from 'lucide-react';

/** Every course in one place: what the "Courses" button on the phone bar opens. */
const COURSES = [
  { id: 'meditation-course', icon: Target, title: 'Meditation Course', sub: 'Train your focus, level by level', tag: 'Paid' },
  { id: 'emotion-course', icon: HeartPulse, title: 'Feelings & Emotions', sub: 'Understand what you feel and why', tag: 'Paid' },
  { id: 'intelligence', icon: BookOpen, title: 'The Power of Now', sub: 'Presence, chapter by chapter', tag: 'Free' },
  { id: 'wisdom_untethered', icon: Feather, title: 'Wisdom Untethered', sub: 'Letting go of what holds you', tag: 'Free' },
  { id: 'videos', icon: PlayCircle, title: 'Videos', sub: 'Talks and short lessons', tag: '' },
];

export function CourseList({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div className="w-full max-w-2xl mx-auto px-1 pb-24">
      <h1 className="text-2xl font-serif text-[var(--text-primary)] mb-4">Courses</h1>
      <ul className="space-y-3">
        {COURSES.map(({ id, icon: Icon, title, sub, tag }) => (
          <li key={id}>
            <button type="button" onClick={() => onOpen(id)}
              className="w-full min-h-[72px] flex items-center gap-4 text-left px-4 py-3 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] active:scale-[0.99] transition-transform">
              <span className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center bg-[var(--bg-surface-hover)] text-[var(--accent-primary)]"><Icon size={20} /></span>
              <span className="flex-1 min-w-0">
                <span className="block font-semibold text-[var(--text-primary)]">{title}</span>
                <span className="block text-sm text-[var(--text-muted)]">{sub}</span>
              </span>
              {tag && <span className="text-[11px] font-bold uppercase text-[var(--text-secondary)]">{tag}</span>}
              <ChevronRight size={18} className="shrink-0 text-[var(--text-muted)]" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
