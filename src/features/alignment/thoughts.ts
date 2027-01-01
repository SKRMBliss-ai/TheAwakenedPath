/**
 * What the Thought Lab offers: feelings, the thoughts that tend to come with
 * them, the plain events underneath, and other ways the same event could be
 * true. Each choice narrows the next. Written for adults; the five steps are
 * the ones from the children's Story Lab.
 */

export type Theme = 'left-out' | 'not-enough' | 'unfair' | 'unknown' | 'conflict' | 'too-much' | 'loss';

export interface Mood { name: string; /** "I felt …" */ felt: string; themes: Theme[] }
export const MOODS: Mood[] = [
  { name: 'Anxious', felt: 'anxious', themes: ['unknown', 'not-enough'] },
  { name: 'Hurt', felt: 'hurt', themes: ['left-out', 'conflict'] },
  { name: 'Angry', felt: 'angry', themes: ['unfair', 'conflict'] },
  { name: 'Sad', felt: 'sad', themes: ['loss', 'left-out'] },
  { name: 'Overwhelmed', felt: 'overwhelmed', themes: ['too-much', 'unknown'] },
  { name: 'Guilty or ashamed', felt: 'guilty', themes: ['not-enough', 'conflict'] },
  { name: 'Jealous', felt: 'jealous', themes: ['not-enough', 'left-out'] },
  { name: 'Lonely', felt: 'lonely', themes: ['left-out', 'loss'] },
];
export const BODY = ['chest', 'stomach', 'throat', 'jaw', 'shoulders', 'head'] as const;

interface Pool { thoughts: string[]; events: string[]; others: string[] }
export const POOLS: Record<Theme, Pool> = {
  'left-out': {
    thoughts: ['They don’t really care about me', 'Nobody wants me there', 'I’m always the one who reaches out', 'I don’t belong with them'],
    events: ['A message of mine had no reply', 'People met up and I heard about it later', 'Someone walked past without saying hello', 'My call wasn’t returned'],
    others: ['They may be busy or tired, and it isn’t about me', 'They may not know it matters to me', 'I could ask, before I decide what it means', 'One quiet day doesn’t undo the good ones'],
  },
  'not-enough': {
    thoughts: ['I’m not good enough', 'I always get it wrong', 'Everyone else is doing better', 'They’ll see I can’t do this'],
    events: ['I made a mistake', 'Someone corrected me', 'I saw good news from someone else', 'I didn’t finish what I planned'],
    others: ['One mistake is one moment, not the whole of me', 'I’m seeing their best bits next to my hard day', 'I can learn this, and I’ve learned harder things', 'They may have meant to help'],
  },
  unfair: {
    thoughts: ['That isn’t fair', 'They did it on purpose', 'Nobody respects me', 'I do everything around here'],
    events: ['Someone changed the plan without telling me', 'Someone spoke over me', 'I did a job and nobody mentioned it', 'Someone pushed in front of me'],
    others: ['They may not have noticed what it cost me', 'It can be unfair, and still not be meant', 'I can say what I need, calmly and plainly', 'My anger may be telling me what matters to me'],
  },
  unknown: {
    thoughts: ['Something bad is going to happen', 'I won’t be able to cope', 'It’s all going to go wrong', 'They’re keeping something from me'],
    events: ['I’m waiting for news', 'Someone said “we need to talk”', 'I have something to do that I’ve never done', 'A plan changed at the last minute'],
    others: ['I don’t know yet, and not knowing isn’t bad news', 'It could go well, or be perfectly ordinary', 'I’ve got through things I wasn’t sure of before', 'I only need the next small step'],
  },
  conflict: {
    thoughts: ['They’re against me', 'I’ve ruined everything', 'It’s all my fault', 'We’ll never get past this'],
    events: ['We disagreed', 'A voice was raised', 'I said something I wish I hadn’t', 'Someone went quiet with me'],
    others: ['We can both be upset and still care', 'Part of this is mine, and part of it isn’t', 'They may be hurting too', 'I can come back to it when we’re both calmer'],
  },
  'too-much': {
    thoughts: ['I can’t keep up', 'It all depends on me', 'I should be able to manage this', 'It will never end'],
    events: ['Several things are due at once', 'Someone asked me for one more thing', 'I had no time to myself today', 'My list got longer, not shorter'],
    others: ['It’s a lot for anyone, not just for me', 'Not all of it has to be today', 'I could ask for help with one part', 'I’m tired, and tired makes things look bigger'],
  },
  loss: {
    thoughts: ['It will never be the same', 'I’ve lost my chance', 'I should be over this by now', 'Good things don’t last for me'],
    events: ['Something I was looking forward to was cancelled', 'I came across an old photo', 'Someone I love wasn’t there', 'Something I was used to came to an end'],
    others: ['It hurts because it mattered', 'There’s no right speed for this', 'It can be different and still hold some good', 'I can miss it and still be all right today'],
  },
};
/** Offered last, every time: a hard thought is sometimes right, and that has to be allowed. */
export const MAYBE_SO = 'It may be just as I thought, and I can still be kind to myself';

/** What someone's own words sound like, so the next step can follow them. */
const SOUNDS: [Theme, RegExp][] = [
  ['too-much', /\b(?:too much|cope with (?:it )?all|keep up|everything to do|exhaust|no time|overwhelm|depends on me)/i],
  ['left-out', /\b(?:left out|ignor|alone|lonely|don't care|doesn't care|nobody|no one|exclud|forgot(?:ten)? me|belong|unwanted)/i],
  ['not-enough', /\b(?:not (?:good|smart|clever|strong) enough|enough|stupid|fail|useless|worthless|better than me|can't do|wrong with me|mistake|embarrass|asham)/i],
  ['unfair', /\b(?:unfair|not fair|on purpose|respect|used me|taking advantage|lied|cheat)/i],
  ['conflict', /\b(?:my fault|argu|fight|fought|hate[sd]? me|against me|angry (?:with|at) me|ruined)/i],
  ['loss', /\b(?:miss(?:ing)? (?:him|her|them|it)|lost|gone|died|never be the same|over this|ended)/i],
  ['unknown', /\b(?:what if|going to happen|go wrong|scared|afraid|worr|don't know)/i],
];
const plain = (t: string) => t.replace(/[’‘]/g, "'");
export function themeOf(thought: string, mood: Mood): Theme {
  const known = (Object.keys(POOLS) as Theme[]).filter((t) => POOLS[t].thoughts.includes(thought));
  if (known.length) return known.find((t) => mood.themes.includes(t)) ?? known[0];
  return SOUNDS.find(([, r]) => r.test(plain(thought)))?.[0] ?? mood.themes[0];
}

export const thoughtsFor = (mood: Mood): string[] => mood.themes.flatMap((t) => POOLS[t].thoughts);
export const eventsFor = (thought: string, mood: Mood): string[] => POOLS[themeOf(thought, mood)].events;
export const othersFor = (thought: string, mood: Mood): string[] => [...POOLS[themeOf(thought, mood)].others, MAYBE_SO];

/** Words a camera could not have filmed: the mind has started explaining. */
const ADDED = /\b(?:always|never|nobody|everyone|on purpose|deliberately|hates?|doesn't care|don't care|disrespect\w*|rude|selfish|stupid|because)\b/i;
export const mindAdded = (event: string): string | null => ADDED.exec(plain(event))?.[0].toLowerCase() ?? null;

/** Ends like a sentence, once. */
export const sentence = (t: string): string => { const s = t.trim(); return /[.!?…]$/.test(s) ? s : `${s}.`; };
