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
