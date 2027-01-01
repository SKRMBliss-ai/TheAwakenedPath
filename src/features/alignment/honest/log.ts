import { todayKey } from '../../practice-path/dailyRhythm';
import { streak } from '../scale';
import type { DayLog, GymData, Gym, Mark } from '../store';
import sheet from './traits.json';

/** The 51 points live in traits.json, so their wording can be changed without touching the code. */
export interface Trait { n: number; name: string; to: string }
export const GROUPS: { name: string; traits: Trait[] }[] = sheet.groups;
export const TRAITS: Trait[] = GROUPS.flatMap((g) => g.traits).sort((a, b) => a.n - b.n);
export const trait = (n: number): Trait | undefined => TRAITS.find((t) => t.n === n);
/** Without the explanation in brackets. */
export const short = (n: number): string => (trait(n)?.name ?? '').replace(/ \(.*\)$/, '');
/** Ticking one of these may mean someone is struggling or being hurt, so a person to call is offered. */
export const needsCare = (traits: number[]): boolean => traits.includes(3) || traits.includes(27);

export const addDays = (day: string, n: number): string => {
  const [y, m, d] = day.split('-').map(Number);
  return todayKey(new Date(y, m - 1, d + n, 12));
};
export const dateOf = (day: string): Date => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 12); };
/** Someone looking back at one in the morning is still looking back at the day before. */
export const dayFor = (now = new Date()): string => (now.getHours() < 4 ? addDays(todayKey(now), -1) : todayKey(now));

const blank = (day: string): DayLog => ({ id: `log-${day}`, day, hours: [] });
export const logOf = (d: GymData, day: string): DayLog => d.log.find((l) => l.day === day) ?? blank(day);
const put = (d: GymData, next: DayLog): GymData => {
  const rest = d.log.filter((l) => l.day !== next.day);
  const empty = !next.hours.length && !next.night && !next.plays?.length;
  return { ...d, log: empty ? rest : [...rest, next].sort((a, b) => a.day.localeCompare(b.day)) };
};
const change = (gym: Gym, day: string, to: (l: DayLog) => DayLog): boolean => gym.update((d) => put(d, to(logOf(d, day))));

export const saveMark = (gym: Gym, day: string, kind: 'hour' | 'night', mark: Mark): boolean =>
  change(gym, day, (l) => (kind === 'night' ? { ...l, night: mark } : { ...l, hours: [...l.hours.filter((h) => h.at !== mark.at), mark] }));
export const dropMark = (gym: Gym, day: string, at: number): boolean =>
  change(gym, day, (l) => {
    const gone = l.hours.find((h) => h.at === at), hours = l.hours.filter((h) => h.at !== at);
    let night = l.night?.at === at ? undefined : l.night;
    // What only the removed look had noticed comes off the day too.
    if (gone && night) {
      night = { ...night, traits: night.traits.filter((n) => !gone.traits.includes(n) || hours.some((h) => h.traits.includes(n))) };
      if (!hours.length && !night.traits.length) night = undefined;
    }
    return { ...l, hours, night };
  });
export const notePlay = (gym: Gym, game: string): boolean =>
  change(gym, dayFor(), (l) => ({ ...l, plays: [...(l.plays ?? []), { at: Date.now(), game }] }));

export const HOUR_POINTS = 5, NIGHT_POINTS = 25, TURN_POINTS = 10;
const turned = (m?: Mark) => !!m?.turn && m.traits.length > 0;
/** For turning up and for honesty, never for a clean sheet. Several looks in one hour count once. */
export function pointsOf(l: DayLog): number {
  const hour = (m: Mark) => new Date(m.at).getHours();
  const hours = new Set(l.hours.map(hour)).size;
  const bonus = new Set(l.hours.filter(turned).map(hour)).size;
  return hours * HOUR_POINTS + (l.night ? NIGHT_POINTS : 0) + (bonus + (turned(l.night) ? 1 : 0)) * TURN_POINTS;
}
export const totalPoints = (d: GymData): number => d.log.reduce((n, l) => n + pointsOf(l), 0);

export const nightRun = (d: GymData): number => streak(d.log.filter((l) => l.night).map((l) => l.day), dayFor());
export const BADGES = [{ nights: 3, name: 'First light' }, { nights: 7, name: 'A steady week' }, { nights: 21, name: 'Clear mirror' }, { nights: 40, name: 'Forty honest nights' }];

/** Everything noticed on a day, once each. */
export const noticed = (l: DayLog): number[] => [...new Set([...l.hours.flatMap((h) => h.traits), ...(l.night?.traits ?? [])])].sort((a, b) => a - b);
/** How many days each point showed up on, most often first. */
export function patterns(d: GymData, days: number): { n: number; count: number }[] {
  const since = addDays(dayFor(), 1 - days), tally = new Map<number, number>();
  for (const l of d.log) if (l.day >= since) for (const n of noticed(l)) tally.set(n, (tally.get(n) ?? 0) + 1);
  return [...tally].map(([n, count]) => ({ n, count })).sort((a, b) => b.count - a.count || a.n - b.n);
}
/** For the ten-second check: their own most frequent first, then the everyday ones. */
export const handy = (d: GymData): number[] => [...new Set([...patterns(d, 28).map((p) => p.n), 30, 24, 39, 11, 28, 2, 15, 48])].slice(0, 8);
