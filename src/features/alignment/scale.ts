/**
 * The rules of the Alignment Gym: the 22-level Emotional Guidance Scale, which
 * game suits which level, and the gentle checks on what people type. Pure data
 * and functions, no React. 1 feels best, 22 feels worst.
 */

export const EMOTIONS = [
  'Joy, appreciation, freedom, love',
  'Passion',
  'Enthusiasm, eagerness, happiness',
  'Positive expectation, belief',
  'Optimism',
  'Hopefulness',
  'Contentment',
  'Boredom',
  'Pessimism',
  'Frustration, irritation, impatience',
  'Overwhelm',
  'Disappointment',
  'Doubt',
  'Worry',
  'Blame',
  'Discouragement',
  'Anger',
  'Revenge',
  'Hatred, rage',
  'Jealousy',
  'Insecurity, guilt, unworthiness',
  'Fear, grief, despair, powerlessness',
] as const;

export const LOWEST = EMOTIONS.length;
/** The Relief Ladder is finished here: Contentment or better. */
export const CONTENTMENT = 7;
/** The Creative Workshop and the other wanting games open from here up. */
export const OPTIMISM = 5;

export const emotion = (level: number): string => EMOTIONS[level - 1];
/** The first word, for tight spots: "Fear" rather than "Fear, grief, despair…". */
export const shortEmotion = (level: number): string => emotion(level).split(',')[0];

/** 0 at the heaviest feeling, 1 at the lightest: how far the sun has risen. */
export const warmth = (level: number): number => (LOWEST - level) / (LOWEST - 1);

/** A stretch of the scale, lightest end first. */
export type Span = [light: number, heavy: number];
export type Lean = 'light' | 'heavy' | 'between';
/**
 * Shortens the stretch towards the end the feeling leans to. From powerless it
 * goes by way of frustration (10) and worry (14), as the book's example does.
 */
export function narrow([light, heavy]: Span, lean: Lean): Span {
  if (lean === 'between') {
    const in_ = Math.max(1, Math.floor((heavy - light) / 4));
    return [light + in_, heavy - in_];
  }
  if (lean === 'light') return [light, Math.ceil((light + heavy) / 2)];
  if (heavy === LOWEST && light === 1) return [10, heavy];
  if (heavy === LOWEST && light === 10) return [14, heavy];
  return [Math.floor((light + heavy) / 2), heavy];
}

export type GameId =
  | 'rampage' | 'box' | 'workshop' | 'pages'
  | 'reality' | 'segments'
  | 'ladder' | 'meditation'
  | 'vision' | 'focus' | 'lens' | 'priority' | 'tuner' | 'sift' | 'aspects';

export interface GameInfo { id: GameId; name: string; line: string; time: string }

export const GAMES: Record<GameId, GameInfo> = {
  rampage: { id: 'rampage', name: 'Rampage of Appreciation', line: 'Spot something pleasing, then another, then another.', time: '2 min' },
  box: { id: 'box', name: 'Magical Creation Box', line: 'Drop in up to three things you loved today.', time: '1 min' },
  workshop: { id: 'workshop', name: 'Creative Workshop', line: 'What you want, and why you want it.', time: '15 min at most' },
  pages: { id: 'pages', name: 'Want and Believe Pages', line: 'One desire, both sides of the page.', time: '5 min' },
  reality: { id: 'reality', name: 'Virtual Reality', line: 'Build one lovely scene and stay in it.', time: '3 min' },
  segments: { id: 'segments', name: 'Segment Intending', line: 'One sentence before the next part of your day.', time: '30 sec' },
  ladder: { id: 'ladder', name: 'Relief Ladder', line: 'Find one thought that feels a little lighter.', time: 'As long as you like' },
  meditation: { id: 'meditation', name: 'Meditation', line: 'Put it all down and rest for a while.', time: '3 min' },
  vision: { id: 'vision', name: 'Living Vision Memory', line: 'Revisit something you want, and say it clearer.', time: '2 min' },
  focus: { id: 'focus', name: '68-Second Pure Focus', line: 'Hold one lovely thought, with no doubts in the way.', time: '17 or 68 sec' },
  lens: { id: 'lens', name: 'Visionary Lens', line: 'Turn from what is to what you prefer.', time: '1 min' },
  priority: { id: 'priority', name: 'Prioritize Your Intention', line: 'For a tense moment: what do you want most?', time: '30 sec' },
  tuner: { id: 'tuner', name: 'Fuel Gauge & Radio Tuner', line: 'Read the needle, then one notch up.', time: '1 min' },
  sift: { id: 'sift', name: 'Tolerating vs. Allowing', line: 'What are you only putting up with?', time: 'Once a week' },
  aspects: { id: 'aspects', name: 'The Book of Positive Aspects', line: 'One subject, and everything you like about it.', time: '3 min' },
};

const HIGH: GameId[] = ['rampage', 'box', 'workshop', 'pages'];
const NEUTRAL: GameId[] = ['reality', 'segments'];
const GENTLE: GameId[] = ['ladder', 'meditation'];

/** Short practices that sit beside the games. The wanting ones wait for a lighter mood, like the Workshop does. */
export const PRACTICES: GameId[] = ['aspects', 'tuner', 'lens', 'priority', 'sift', 'focus', 'vision'];
export const practicesAt = (level: number): GameId[] => PRACTICES.filter((p) => (p === 'vision' ? level <= OPTIMISM : p === 'focus' || p === 'sift' || p === 'aspects' ? level <= 8 : true));

export interface Route { title: string; line: string; recommended: GameId[]; alsoOpen: GameId[]; closed: GameId[] }

export function routeFor(level: number): Route {
  if (level <= OPTIMISM) {
    return {
      title: 'You’re already feeling good. Let’s play with that.',
      line: 'Pick whichever one sounds like fun.',
      recommended: HIGH, alsoOpen: [...NEUTRAL, ...GENTLE], closed: [],
    };
  }
  if (level <= 8) {
    return {
      title: 'A nice, easy place to start from.',
      line: 'No effort needed. One of these will do.',
      recommended: NEUTRAL, alsoOpen: GENTLE, closed: HIGH,
    };
  }
  return {
    title: 'Relief first. Everything else can wait.',
    line: 'You don’t have to feel good. A little lighter is plenty.',
    recommended: GENTLE, alsoOpen: [], closed: [...NEUTRAL, ...HIGH],
  };
}

export const isOpen = (game: GameId, level: number): boolean => (PRACTICES.includes(game) ? practicesAt(level).includes(game) : !routeFor(level).closed.includes(game));

/** What to play first when a game is closed at this level. */
export const lifterFor = (level: number): GameId => (level > 8 ? 'ladder' : 'reality');

/** Where "worse" leads: never back into the game that felt worse. */
export const gentlerThan = (game: GameId): GameId[] => GENTLE.filter((g) => g !== game);

/* ── The Relief Ladder ─────────────────────────────────────────────────── */

export interface LadderThought { level: number; text: string }

/** Thoughts to borrow when none comes. Each belongs to the rung it lands on.
 *  Anger can be relief; revenge and rage can be chosen, but are never suggested. */
export const LADDER_THOUGHTS: LadderThought[] = [
  { level: 21, text: 'I’m being hard on myself, and I can see that I’m doing it.' },
  { level: 20, text: 'Someone else has this, so I do know what I’d like.' },
  { level: 17, text: 'I’m allowed to be angry about this.' },
  { level: 16, text: 'I’m tired of this. It makes sense that I’m tired.' },
  { level: 15, text: 'This wasn’t all my doing.' },
  { level: 14, text: 'I don’t know how this will go. Nobody does yet.' },
  { level: 13, text: 'I’m not sure about my worst guess either.' },
  { level: 12, text: 'I’m let down because I care about this.' },
  { level: 11, text: 'It’s a lot. I don’t have to do it all today.' },
  { level: 10, text: 'This is annoying, and annoying I can handle.' },
  { level: 9, text: 'It might not work out, and I’d still be all right.' },
  { level: 8, text: 'I’ve thought about this enough for one day.' },
  { level: 7, text: 'Right now, in this room, I’m okay.' },
  { level: 6, text: 'Things have eased before. They could again.' },
  { level: 5, text: 'Something good could come of this.' },
];

/** Up to three borrowed thoughts, all lighter than `level`: a small reach, never a leap to joy. */
export function thoughtsAbove(level: number, skip: string[] = []): LadderThought[] {
  const picked: LadderThought[] = [];
  for (const step of level > 12 ? [2, 5, 8] : [1, 2, 4]) {
    const target = Math.max(OPTIMISM, level - step);
    const usable = LADDER_THOUGHTS.filter((t) => t.level < level && !skip.includes(t.text) && !picked.includes(t));
    const near = usable.sort((x, y) => Math.abs(x.level - target) - Math.abs(y.level - target))[0];
    if (near) picked.push(near);
  }
  return picked.sort((x, y) => y.level - x.level);
}

/* ── What people type ──────────────────────────────────────────────────── */

const clean = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
export const wordCount = (text: string): number => clean(text).split(' ').filter(Boolean).length;

/** "How will it happen", "when will it come", "what if it doesn't". "How it feels" is fine: that is a why. */
const HOW_WHEN = [
  /\bhow (?:will|would|do|does|can|could|should|am|is|are|on earth)\b/,
  /\bwhen (?:will|would|do|does|can|could|should|am|is|are)\b/,
  /\bwho (?:will|would|is going to)\b/,
  /^by when\b/, /\bknow when\b/, /\b(?:how|when) i(?:'ll| will)\b/, /\bwhat if\b/, /\bi (?:don't|do not) (?:know|see) how\b/,
  /\bi (?:can't|cannot|can not|won't|will never|never will)\b/, /\bit (?:won't|will never|can't)\b/,
];
export const isHowOrWhen = (text: string): boolean => HOW_WHEN.some((r) => r.test(clean(text)));

export const WHY_NOT_HOW = 'That’s a how or a when, and those can look after themselves. What would you love about having it?';

export interface Leaning { said: string; /** The same sentence, turned towards the wanting, where that is a plain swap. */ swap?: string }
const AWAY = /\b(?:(?:don't|do not|never) want|no more|no longer|get rid of|without|avoid(?:ing)?|to stop|not to|problems?)\b/i;
/** Words that keep the unwanted thing, or the lack of the wanted one, in the picture. */
export function leaning(text: string): Leaning | null {
  const plain = text.replace(/[’‘]/g, "'");
  const need = /\bi (?:really |just )?need\b/i.exec(plain) ?? /^\s*need\b/i.exec(plain);
  if (need) return { said: need[0].trim(), swap: plain.replace(need[0], /i/i.test(need[0]) ? 'I want' : 'want') };
  const away = AWAY.exec(plain);
  return away ? { said: text.slice(away.index, away.index + away[0].length) } : null;
}

/** A scene that is really a repair job. */
const FIXING = [
  /\b(?:fix|fixes|fixed|fixing|solve|solves|solved|solving|repair|repaired)\b/,
  /\bproblems?\b/, /\bno more\b/, /\bno longer\b/, /\binstead of\b/, /\bget rid of\b/,
  /\bpaid off\b/,
];
export const isFixing = (text: string): boolean => FIXING.some((r) => r.test(clean(text)));

/** The feeling that has come up most in the last `take` check-ins; the more recent one wins a tie. */
export function predominant(levels: number[], take = 14): number | null {
  const recent = levels.slice(-take).reverse();
  let best: number | null = null, most = 0;
  for (const l of new Set(recent)) { const n = recent.filter((x) => x === l).length; if (n > most) { most = n; best = l; } }
  return best;
}

/* ── Streak ────────────────────────────────────────────────────────────── */

const dayNumber = (key: string): number => {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 864e5);
};

/**
 * Days played in the current run. A single day off never ends a run, and today
 * not being played yet doesn't either: this is a game, not an attendance sheet.
 */
export function streak(days: string[], today: string): number {
  const now = dayNumber(today);
  const played = [...new Set(days)].map(dayNumber).filter((n) => n <= now).sort((a, b) => b - a);
  if (!played.length || now - played[0] > 2) return 0;
  let run = 1;
  for (let i = 1; i < played.length && played[i - 1] - played[i] <= 2; i++) run++;
  return run;
}
