/**
 * When to remind, and how. Kept small and free of the gym's own code, because
 * it runs all the time while the gym itself is only loaded when opened.
 *
 * A web app can only speak up while it is open somewhere. For a phone with the
 * app closed there is the calendar file, which the phone's own alerts handle.
 */
export type Ask = 'hour' | 'night';
export interface Plan { on: boolean; from: number; to: number; night: number }
const NIGHT = 'mg-virtues-night', PLAN = 'mg-honest-plan', LAST = 'mg-honest-last', OPEN = 'mg-honest-open';
export const DEFAULT: Plan = { on: true, from: 8, to: 20, night: 21 };
export const OPEN_EVENT = 'mg-honest-open', PLAN_EVENT = 'mg-honest-plan';

const get = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const set = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* not kept */ } };

export function readPlan(): Plan {
  try { return { ...DEFAULT, ...JSON.parse(get(PLAN) ?? '{}') as Partial<Plan> }; } catch { return DEFAULT; }
}
export const savePlan = (p: Plan): void => { set(PLAN, JSON.stringify(p)); window.dispatchEvent(new Event(PLAN_EVENT)); };

const stamp = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** What is worth asking at this moment, if anything. `saved` is the gym's own saved data. */
export function dueNow(now: Date, plan: Plan, saved: string | null, last: string | null, nightDone: string | null = null): Ask | null {
  if (!plan.on) return null;
  const h = now.getHours();
  let today: { hours?: { at: number }[] } | undefined;
  try { today = (JSON.parse(saved ?? '{}') as { log?: { day: string; hours?: { at: number }[] }[] }).log?.find((l) => l.day === stamp(now)); } catch { /* nothing saved */ }
  if (last === `${stamp(now)}-${h}`) return null;
  if (h >= plan.night) return nightDone === stamp(now) ? null : 'night';
  if (h < plan.from || h > plan.to) return null;
  return today?.hours?.some((m) => new Date(m.at).getHours() === h) ? null : 'hour';
}
export const due = (uid: string, now = new Date()): Ask | null => dueNow(now, readPlan(), get(`mg-alignment-gym:${uid}`), get(LAST), get(NIGHT));
/** The nightly virtues check-in is finished, so bedtime's reminder can rest. */
export const nightDone = (now = new Date()): void => set(NIGHT, stamp(now));
export const asked = (now = new Date()): void => set(LAST, `${stamp(now)}-${now.getHours()}`);

export const SAY: Record<Ask, { title: string; body: string; go: string }> = {
  hour: { title: 'Hourly Self-Analysis', body: 'Did you notice any impatience, ego or worry this past hour? It takes 10 seconds.', go: 'Look now' },
  night: { title: 'Nightly Ethical Virtues Check-In', body: 'Before you sleep, look back on your day through six virtues.', go: 'Check in' },
};

/** Which check the gym should open on, asked for from outside it. */
export const wantCheck = (ask: Ask): void => { try { sessionStorage.setItem(OPEN, ask); } catch { /* opens at its front door */ } window.dispatchEvent(new Event(OPEN_EVENT)); };
export const wantedCheck = (): Ask | null => { try { const a = sessionStorage.getItem(OPEN); return a === 'hour' || a === 'night' ? a : null; } catch { return null; } };
export const tookCheck = (): void => { try { sessionStorage.removeItem(OPEN); } catch { /* nothing kept */ } };

export const canNotify = (): boolean => typeof Notification !== 'undefined';
/** The system's own notification. Android only allows it through the service worker. */
export async function notify(ask: Ask): Promise<void> {
  if (!canNotify() || Notification.permission !== 'granted') return;
  const options = { body: SAY[ask].body, icon: '/pwa-192x192.png', tag: 'mg-honest', data: { honest: ask } };
  const worker = await navigator.serviceWorker?.getRegistration().catch(() => undefined);
  if (worker?.active) { await worker.showNotification(SAY[ask].title, options); return; }
  const n = new Notification(SAY[ask].title, options);
  n.onclick = () => { window.focus(); wantCheck(ask); n.close(); };
}

const two = (n: number) => String(n).padStart(2, '0');
/** Four weeks of calendar alerts, the length of the paper sheet, in the phone's own time. One event for each hour, because calendars disagree about hourly rules. */
export function calendarFile(kind: Ask, plan: Plan, now = new Date()): string {
  const hours = kind === 'night' ? [plan.night] : Array.from({ length: Math.max(1, plan.to - plan.from + 1) }, (_, i) => plan.from + i);
  const day = stamp(now).replaceAll('-', ''), made = `${now.toISOString().replace(/[-:]|\.\d+/g, '')}`;
  const url = `https://www.skrmblissai.in/mindgym?tab=alignment&check=${kind}`;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mind Gym//Self-Analysis//EN', ...hours.flatMap((h) => [
    'BEGIN:VEVENT', `UID:honest-${kind}-${h}-${day}@skrmblissai.in`, `DTSTAMP:${made}`, `DTSTART:${day}T${two(h)}0000`, `DTEND:${day}T${two(h)}0500`, 'RRULE:FREQ=DAILY;COUNT=28',
    `SUMMARY:${SAY[kind].title}`, `DESCRIPTION:${url}`, `URL:${url}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', `DESCRIPTION:${SAY[kind].title}`, 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n');
}
export function downloadCalendar(kind: Ask, plan: Plan): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([calendarFile(kind, plan)], { type: 'text/calendar' }));
  a.download = kind === 'night' ? 'nightly-virtues.ics' : 'hourly-pause.ics';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
export const clockHour = (h: number): string => `${h % 12 || 12} ${h < 12 || h === 24 ? 'am' : 'pm'}`;
