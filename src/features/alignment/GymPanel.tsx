import { Suspense, lazy, useEffect, useRef } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { GymStart } from './AlignmentGym';
import { ErrorBoundary } from '../../components/ui/ErrorBoundary';

const AlignmentGym = lazy(() => import('./AlignmentGym'));

/**
 * The Alignment Gym, opened from the floating icon over whatever the person was
 * doing. The screen underneath stays as it was, so closing returns to it.
 */
export function GymPanel({ uid, start, next, onClose }: {
  uid?: string | null; start?: GymStart;
  /** In one sitting: where they go from here. */
  next?: { label: string; go: () => void };
  onClose: () => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (box.current && !box.current.open) box.current.showModal(); }, []);
  const close = () => box.current?.close();
  return (
    <dialog ref={box} aria-label="The Alignment Gym" onClose={(e) => { if (e.target === e.currentTarget) onClose(); }}
      // Escape in the middle of writing should not throw the words away.
      onCancel={(e) => { if (e.target === e.currentTarget && e.currentTarget.querySelector('.ag-now-row')) e.preventDefault(); }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-x-hidden overflow-y-auto overscroll-contain bg-[var(--bg-primary)] p-0 text-[var(--text-primary)] backdrop:bg-black/50 lg:m-auto lg:h-[94dvh] lg:w-[min(1180px,calc(100vw-64px))] lg:rounded-[32px] lg:border lg:border-[var(--border-default)]">
      <div className="sticky top-0 z-[70] flex justify-end gap-2 bg-[var(--bg-primary)]/95 px-3 py-2">
        <button type="button" onClick={close} className="flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border-default)] px-5 text-base font-semibold">
          <X size={20} aria-hidden="true" /> <span className={next ? 'sr-only sm:not-sr-only' : undefined}>Back to Mind Gym</span>
        </button>
        {next && <button type="button" onClick={next.go} className="flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--text-primary)] px-5 text-base font-semibold text-[var(--bg-primary)]">{next.label} <ArrowRight size={20} aria-hidden="true" /></button>}
      </div>
      {/* Reloads by itself when the app was left open across an update and its old files are gone. */}
      <ErrorBoundary featureName="Alignment Gym">
        <Suspense fallback={<p className="p-8 text-center text-lg" role="status">Opening the gym…</p>}>
          {/* Keyed by account, so one person's entries never show under another's. */}
          <AlignmentGym key={`${uid ?? 'guest'}-${start ?? ''}`} uid={uid} start={start} onExit={close} />
        </Suspense>
      </ErrorBoundary>
    </dialog>
  );
}
