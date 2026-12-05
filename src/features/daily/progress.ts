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
