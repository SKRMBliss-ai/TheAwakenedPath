import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { OPEN_EVENT, PLAN_EVENT, SAY, asked, due, notify, readPlan, savePlan, wantCheck, wantedCheck, type Ask } from './reminders';

const typing = () => !!document.activeElement?.matches('input, textarea, select, [contenteditable=true]');

/** The hourly reminder, over whatever part of the app they are in. Once an hour at most, and never over someone typing. */
export function Nudge({ uid, hidden, onOpen }: { uid?: string | null; hidden: boolean; onOpen: () => void }) {
  const [ask, setAsk] = useState<Ask | null>(null);
  useEffect(() => {
    if (!uid) return;
    const look = () => {
      const now = due(uid);
      if (!now) return;
      if (document.hidden) { asked(); setAsk(now); void notify(now).catch(() => { /* not allowed here */ }); return; }
      if (hidden || typing()) return;
      asked(); setAsk(now);
    };
    // Let them arrive first.
    const soon = window.setTimeout(look, 45_000), often = window.setInterval(look, 60_000);
    const off = () => { if (!readPlan().on) setAsk(null); };
    window.addEventListener(PLAN_EVENT, off);
    return () => { window.clearTimeout(soon); window.clearInterval(often); window.removeEventListener(PLAN_EVENT, off); };
  }, [uid, hidden]);

  /** A tapped notification arrives from the service worker, or as an event from this page. */
  useEffect(() => {
    const open = () => { if (wantedCheck()) { setAsk(null); onOpen(); } };
    const heard = (e: MessageEvent) => { const a = (e.data as { honest?: unknown } | null)?.honest; if (a === 'hour' || a === 'night') wantCheck(a); };
    window.addEventListener(OPEN_EVENT, open);
    navigator.serviceWorker?.addEventListener('message', heard);
    return () => { window.removeEventListener(OPEN_EVENT, open); navigator.serviceWorker?.removeEventListener('message', heard); };
  }, [onOpen]);

  if (!ask || hidden || !uid) return null;
  return (
    <aside role="status" className="fixed inset-x-3 bottom-[164px] z-[138] mx-auto grid max-w-[460px] gap-2 rounded-3xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 pr-3 text-base text-[var(--text-primary)] shadow-2xl sm:inset-x-auto sm:left-6 lg:bottom-6">
      <div className="flex items-start gap-2"><p className="flex-1"><b className="block text-lg">{SAY[ask].title}</b>{SAY[ask].body}</p>
        <button type="button" aria-label="Not this time" onClick={() => setAsk(null)} className="grid h-12 w-12 shrink-0 place-items-center rounded-full"><X size={22} aria-hidden="true" /></button></div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1"><button type="button" onClick={() => wantCheck(ask)} className="min-h-[48px] rounded-full bg-[var(--text-primary)] px-6 font-semibold text-[var(--bg-primary)]">{SAY[ask].go}</button>
        <button type="button" onClick={() => savePlan({ ...readPlan(), on: false })} className="min-h-[48px] underline underline-offset-4">Stop reminders</button></div>
    </aside>
  );
}
