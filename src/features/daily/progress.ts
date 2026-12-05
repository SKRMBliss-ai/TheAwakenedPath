/** Pure helpers for the daily session's progress. No DOM, no storage. */

/** Rest days allowed in a row before a run starts again. */
export const REST_DAYS = 2;

const dayNumber = (key: string) => Math.round(Date.parse(key + 'T12:00:00Z') / 864e5);

/** Practised days in the current run. Up to REST_DAYS missed days in a row don't end it. */
export function runLength(days: string[], today: string): number {
  const nums = [...new Set(days)].map(dayNumber).sort((a, b) => b - a);
  let prev = dayNumber(today);
  let count = 0;
  for (const n of nums) {
    if (prev - n > REST_DAYS + 1) break;
    count += 1;
    prev = n;
  }
  return count;
}

const compact = (d: Date) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

/** First occurrence of an "HH:MM" reminder, in the person's own local time. */
function reminderStamp(time: string, from: Date): string {
  const [h, m] = time.split(':');
  return `${compact(from)}T${h}${m}00`;
}

const REMINDER_TITLE = 'Mind Gym: today’s session';
const REMINDER_LINK = 'https://www.skrmblissai.in/mindgym';

/** A daily repeating calendar event. The person's own calendar app does the reminding. */
export function reminderIcs(time: string, from = new Date()): string {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mind Gym//Daily//EN', 'BEGIN:VEVENT',
    'UID:mind-gym-daily@skrmblissai.in',
    `DTSTAMP:${from.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${reminderStamp(time, from)}`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
    `SUMMARY:${REMINDER_TITLE}`, `DESCRIPTION:${REMINDER_LINK}`,
    'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${REMINDER_TITLE}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

export function googleCalendarUrl(time: string, from = new Date()): string {
  const start = reminderStamp(time, from);
  const q = new URLSearchParams({
    action: 'TEMPLATE', text: REMINDER_TITLE, details: REMINDER_LINK,
    dates: `${start}/${start}`, recur: 'RRULE:FREQ=DAILY',
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export interface DayEntry {
  date: string;
  weather?: string;
  topic?: string;
  pattern?: string;
  plan?: string;
  before?: number | null;
  after?: number | null;
}

type Count = [string, number];

const tally = (items: (string | undefined)[]): Count[] => {
  const m = new Map<string, number>();
  for (const i of items) if (i) m.set(i, (m.get(i) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
};

const average = (nums: number[]) =>
  nums.length ? Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10 : null;

/** The last seven days: moods, what set things off, and which practices moved the score most. */
export function weekReport(history: DayEntry[], tried: Record<string, string>, today: string, planNames: Record<string, string>) {
  const week = history.filter((e) => {
    const age = dayNumber(today) - dayNumber(e.date);
    return age >= 0 && age < 7;
  });
  const scored = week.filter((e): e is DayEntry & { before: number; after: number } => !!e.before && !!e.after);
  const byPractice = new Map<string, number[]>();
  for (const e of scored) {
    const name = (e.plan && planNames[e.plan]) || 'Working it through with your guide';
    byPractice.set(name, [...(byPractice.get(name) ?? []), e.after - e.before]);
  }
  return {
    sessions: week.length,
    days: new Set(week.map((e) => e.date)).size,
    before: average(scored.map((e) => e.before)),
    after: average(scored.map((e) => e.after)),
    moods: tally(week.map((e) => e.weather)),
    patterns: tally(week.map((e) => e.pattern)),
    topics: week.map((e) => e.topic).filter((t): t is string => !!t).slice(0, 4),
    helped: [...byPractice]
      .map(([name, changes]) => ({ name, change: average(changes) as number, times: changes.length }))
      .filter((p) => p.change > 0)
      .sort((a, b) => b.change - a.change),
    missions: [...new Set(week.map((e) => e.date))].filter((d) => tried[d] === 'yes').length,
  };
}

/**
 * Whether to mention membership: only after a win (three days practised, today
 * no worse, and scores up on the whole), and the person's own recent changes to
 * show with it. Returns null otherwise.
 */
export function winSoFar(days: string[], history: DayEntry[]) {
  const scored = history.filter((e): e is DayEntry & { before: number; after: number } => !!e.before && !!e.after);
  const latest = scored[0];
  if (new Set(days).size < 3 || !latest || latest.after < latest.before) return null;
  const recent = scored.slice(0, 3).reverse();
  if (recent.reduce((a, e) => a + e.after - e.before, 0) <= 0) return null;
  return { days: new Set(days).size, recent: recent.map((e) => ({ date: e.date, before: e.before, after: e.after })) };
}
