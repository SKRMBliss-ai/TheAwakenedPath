import type { LadderThought } from './scale';

/** The 22-rung ladder of the Relief Ladder: its names, its thoughts and its colours. Index 0 is rung 1, the lightest. */
interface Rung { name: string; thoughts: string[] }

/** Thoughts someone standing on that rung might say, true enough to believe. Revenge and rage are felt here, never acted on. */
const RUNGS: Rung[] = [
  { name: 'Joy / Knowledge / Empowerment / Freedom / Love / Appreciation', thoughts: ['I love being alive on a day like this.', 'I feel free, and I feel like myself.', 'There is so much here to appreciate.', 'I know who I am, and I like it here.', 'My heart is full, and nothing has to change.'] },
  { name: 'Passion', thoughts: ['I could talk about this all day.', 'I care about this so much it gives me energy.', 'This is what I want to give my time to.', 'I feel lit up when I think about this.'] },
  { name: 'Enthusiasm / Eagerness / Happiness', thoughts: ['I can’t wait to get started on this.', 'I woke up a bit excited, and I like it.', 'I’m happy, and I don’t need a reason.', 'This is going to be fun.'] },
  { name: 'Positive Expectation / Belief', thoughts: ['I believe this is going to go well.', 'Things tend to work out for me more often than I notice.', 'I can feel this coming together.', 'I trust myself with whatever comes next.'] },
  { name: 'Optimism', thoughts: ['There’s a good chance this turns out well.', 'I’m starting to look forward to things again.', 'Something good could come out of this.', 'I like where this is heading.'] },
  { name: 'Hopefulness', thoughts: ['If I’ve already shifted my mood this much in two minutes, maybe things can get easier from here.', 'Things have eased before. They could again.', 'Maybe there’s a way through that I haven’t seen yet.', 'Tomorrow could be a bit kinder than today.', 'I can imagine this getting better.'] },
  { name: 'Contentment', thoughts: ['Things are actually pretty steady right now, and I can just breathe.', 'Right now, in this room, I’m okay.', 'I have enough for today.', 'I don’t need anything to be different for the next few minutes.', 'This is an ordinary moment, and it’s a nice one.'] },
  { name: 'Boredom', thoughts: ['Honestly, nothing terrible is happening in this exact minute.', 'I’ve thought about this enough for one day.', 'I’m a bit tired of this subject. I could think about something else.', 'It’s a dull sort of day, and dull is restful.', 'I could put the kettle on and leave this alone.'] },
  { name: 'Pessimism', thoughts: ['It might not work out, and I’d still be all right.', 'I’m not expecting much, so at least the pressure is off.', 'I don’t think this will change soon. I can still have a decent evening.', 'I have my doubts, and I’ve been wrong before.'] },
  { name: 'Frustration / Irritation / Impatience', thoughts: ['I don’t have to solve my entire life today—I just want one small thing to go smoothly.', 'This is annoying, and annoying I can handle.', 'I’m impatient because I know it could be better than this.', 'I’m fed up, and that means I still want something.', 'This is taking too long, and I’m allowed to find that irritating.'] },
  { name: 'Overwhelment', thoughts: ['There is just a lot on my plate right now, and anyone would feel stretched.', 'It’s a lot. I don’t have to do it all today.', 'I can’t hold all of it at once, so I’ll hold one thing.', 'Some of this can wait, even if it’s shouting at me.', 'It’s too much at the moment. That isn’t the same as too much for ever.'] },
  { name: 'Disappointment', thoughts: ['I’m let down because I care about this.', 'I wanted it to go differently, and it’s all right to say so.', 'This isn’t what I hoped for. Hoping wasn’t silly.', 'It’s a sad thing, and it’s one thing.'] },
  { name: 'Doubt', thoughts: ['I’m not sure about my worst guess either.', 'I don’t know if I can do this. I don’t know that I can’t.', 'I’m in two minds, so part of me sees another side.', 'Maybe it isn’t as fixed as it feels.'] },
  { name: 'Worry', thoughts: ['I don’t know how this will go. Nobody does yet.', 'I’m worried, and most of it hasn’t happened.', 'I keep going over this because it matters to me.', 'I can worry about this and still make dinner.'] },
  { name: 'Blame', thoughts: ['This wasn’t all my doing.', 'Other people had a part in this too.', 'I’ve been carrying their share as well as mine.', 'Somebody should have handled this better.'] },
  { name: 'Discouragement', thoughts: ['I’m tired of this. It makes sense that I’m tired.', 'I’ve lost heart for now. That can happen to anyone who tries.', 'This has knocked me. I don’t have to bounce back tonight.', 'I don’t feel like trying today, and today I don’t have to.'] },
  { name: 'Anger', thoughts: ['I am tired of feeling helpless about this—I deserve better.', 'I don’t have to pretend I’m okay with what happened.', 'I’m allowed to be angry about this.', 'That wasn’t fair, and I know it wasn’t.', 'I’m angry because part of me is standing up for me.'] },
  { name: 'Revenge', thoughts: ['Part of me wants them to know how this felt. Wanting that isn’t doing it.', 'I keep imagining what I’d say to them. In here, I can.', 'I want this put right. That’s what is under all this.', 'I’d like them to understand what it cost me.'] },
  { name: 'Hatred / Rage', thoughts: ['I’m furious, and I can feel it without doing anything with it.', 'I hate that this happened to me.', 'This much rage means something mattered a great deal.', 'I’m not numb any more. I’m boiling, and that’s movement.'] },
  { name: 'Jealousy', thoughts: ['Someone else has this, so I do know what I’d like.', 'It stings to see them have it. I want it too.', 'Why them and not me? I’m allowed to ask that.', 'I’m envious, and underneath that is something I want.'] },
  { name: 'Insecurity / Guilt / Unworthiness', thoughts: ['I’m being hard on myself, and I can see that I’m doing it.', 'I feel like I’m not enough. It’s a feeling, and feelings move.', 'I got something wrong. That isn’t all I am.', 'I wouldn’t talk to a friend the way I’m talking to me.'] },
  { name: 'Fear / Grief / Depression / Despair / Powerlessness', thoughts: ['This is as heavy as it feels, and I don’t have to explain it.', 'I don’t have to fix anything from here.', 'I’m still here, reading this. That’s enough for this minute.', 'I can let it be hard without having to be strong.'] },
];

export const rungName = (level: number): string => RUNGS[level - 1].name;
export const rungThoughts = (level: number): LadderThought[] => RUNGS[level - 1].thoughts.map((text) => ({ level, text }));

/** Words people bring that the rungs don't use, and the rungs closest to them. */
const ALIASES: [words: string, levels: number[]][] = [
  ['sad sadness unhappy upset tearful crying down low blue heartbroken', [12, 16, 22]],
  ['anxious anxiety nervous stressed uneasy tense', [14, 11, 22]],
  ['panic panicking scared afraid frightened terrified', [22, 14]],
  ['depressed hopeless helpless numb empty stuck trapped', [22, 16]],
  ['lonely alone rejected unloved', [22, 21, 12]],
  ['ashamed shame embarrassed worthless failure', [21, 16]],
  ['hurt betrayed', [12, 17, 22]],
  ['mad angry cross livid furious resentful bitter', [17, 19, 18]],
  ['annoyed irritated fed restless', [10, 8]],
  ['tired exhausted drained burnt burned busy swamped stretched', [11, 16]],
  ['envious envy', [20]],
  ['confused unsure uncertain', [13, 14]],
  ['okay ok fine calm peaceful relaxed steady', [7]],
  ['grateful thankful loved proud blissful', [1]],
  ['excited cheerful glad', [3]],
];

/** The rungs a typed word sits closest to, best match first. */
export function rungsLike(text: string): number[] {
  const q = text.toLowerCase().trim();
  if (q.length < 2) return [];
  const words = q.split(/[^a-z]+/).filter((w) => w.length > 1);
  const hit = (list: string) => list.toLowerCase().split(/[^a-z]+/).some((w) => w && words.some((x) => w === x || (x.length > 2 && w.startsWith(x))));
  const named = RUNGS.flatMap((r, i) => (hit(r.name) ? [i + 1] : []));
  return [...new Set([...named, ...ALIASES.filter(([w]) => hit(w)).flatMap(([, l]) => l)])].slice(0, 4);
}

/** Muted slate at the bottom, through dusk, to soft gold at the top. */
const STOPS = [[64, 74, 92], [122, 112, 124], [205, 160, 140], [255, 223, 138]];
const light = (rgb: number[]) => rgb.map((c) => c / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((n, c, i) => n + c * [0.2126, 0.7152, 0.0722][i], 0);
export function rungColour(level: number): { background: string; color: string } {
  const at = ((RUNGS.length - level) / (RUNGS.length - 1)) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(at));
  const rgb = STOPS[i].map((c, n) => Math.round(c + (STOPS[i + 1][n] - c) * (at - i)));
  return { background: `rgb(${rgb.join(' ')})`, color: light(rgb) < 0.18 ? '#fff' : '#120e0a' };
}

/** How many cards a roll shows, and how far each climbs. The last one is a leap, for when small steps don't bring relief. */
const leaps = (level: number, roll: number): number[] => {
  const far = level > 12 ? [5, 12, 7][roll % 3] : 4;
  return [1, 2, 3, far].map((s) => level - s).filter((l) => l >= 1);
};

/** Fresh thoughts for the rungs above `level`. `first` (their own subject) goes ahead of the general ones. */
export function rollThoughts(level: number, roll: number, first: LadderThought[], seen: string[], tried: string[], aim?: number): LadderThought[] {
  const cards = first.filter((t) => t.level < level && !tried.includes(t.text) && (!aim || t.level === aim)).slice(0, 3);
  for (const target of aim ? [aim, aim, aim, aim] : leaps(level, roll)) {
    if (cards.length >= 4) break;
    const all = rungThoughts(target).filter((t) => !tried.includes(t.text) && !cards.some((c) => c.text === t.text));
    const next = all.find((t) => !seen.includes(t.text)) ?? all[roll % Math.max(1, all.length)];
    if (next) cards.push(next);
  }
  return cards.sort((a, b) => b.level - a.level);
}
