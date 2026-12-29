import { useState } from 'react';
import { isCrisis } from '../daily/safety';
import { LADDER_THOUGHTS, OPTIMISM, shortEmotion, type LadderThought } from './scale';

/**
 * Better-feeling thoughts chosen from what someone has written. The choosing
 * happens on this device. Each is only a small reach, is true enough to believe,
 * and promises nothing. The number is the feeling it tends to lean towards.
 */
interface Theme { about: RegExp; thoughts: [level: number, text: string][] }

/** The most tender first: a loss at work is a loss before it is about work. */
const THEMES: Theme[] = [
  { about: /\b(?:died|death|dying|passed away|funeral|grie(?:f|ving)|divorced?|broke up|break ?up|left me|lost (?:my|our) (?!job|keys?|phone|temper|way|money|patience))/, thoughts: [
    [21, 'This hurts as much as it does because it mattered.'], [20, 'I don’t have to be all right today.'], [17, 'I’m angry that this happened.'],
    [14, 'I don’t know how I’ll carry this. I’m carrying it this minute.'], [11, 'I only have to get through this part of today.'], [9, 'There can be sadness and other things in the same day.'],
    [7, 'I can remember something good, and let it be good.'], [6, 'It may get easier to carry.'], [5, 'What I loved about it is still mine.']] },
  { about: /\b(?:fail(?:ed|ing|ure|s)?|not good enough|stupid|useless|worthless|my (?:own )?fault|hate myself|ashamed|guilty?|mess(?:ed|ing)? (?:it |this |everything )?up|mistakes?|let (?:everyone|people|them|him|her) down)\b/, thoughts: [
    [20, 'I’m being harder on myself than I’d be on a friend.'], [17, 'I’m annoyed at how I’m talking to myself.'], [15, 'I did this with what I knew then.'],
    [13, 'I’m not certain I’m as bad at this as I feel.'], [11, 'One mistake isn’t the whole of me.'], [9, 'I got some of it wrong, and some of it right.'],
    [7, 'I’m allowed to be a work in progress.'], [6, 'I can do the next bit differently.'], [5, 'I’m learning, and it shows in small ways.']] },
  { about: /\b(?:alone|lonely|loneliness|nobody|no ?one|left out|miss(?:ing)? (?:him|her|them|you))\b/, thoughts: [
    [20, 'I feel alone, and a lot of people know this feeling.'], [17, 'This isn’t fair, and I’m allowed to say so.'], [14, 'I’m not sure everyone has forgotten me.'],
    [11, 'I’d like company. That’s a good thing to want.'], [9, 'It’s quiet at the moment. Quiet isn’t forever.'], [7, 'I can be decent company for myself today.'],
    [6, 'There may be someone I could send a short message to.'], [5, 'New people do turn up in a life.']] },
  { about: /\b(?:pain|ill|illness|sick|health|body|weight|doctor|hospital|diagnos\w+|injur\w+|knees?|back hurts)\b/, thoughts: [
    [20, 'My body is having a hard time, and so am I.'], [17, 'I’m fed up with this, and that’s fair.'], [14, 'I don’t have all the answers about it yet.'],
    [11, 'I can look after just the next hour.'], [9, 'Some parts of today were easier than others.'], [8, 'I can let my shoulders drop.'],
    [7, 'Part of me feels all right at this moment.'], [6, 'There may be easier days than this one.'], [5, 'I can do one kind thing for my body today.']] },
  { about: /\b(?:money|debts?|bills?|rent|afford|loans?|salary|mortgage|savings)\b/, thoughts: [
    [20, 'Money feels frightening, and it isn’t a measure of who I am.'], [17, 'I’m fed up with money being this tight.'], [14, 'I don’t know how this will add up yet.'],
    [11, 'I can look at one bill, not all of them.'], [9, 'It’s tight, and I’m still finding my way through.'], [8, 'The numbers will keep until tomorrow.'],
    [7, 'I don’t have to solve all of it tonight.'], [6, 'There may be options I haven’t thought of yet.'], [5, 'One small step with money would feel good.']] },
  { about: /\b(?:tired|exhaust\w+|worn out|drained|burn(?:t|ed)? ?out|no energy|can'?t sleep|not sleeping)\b/, thoughts: [
    [20, 'I’ve run out, and that isn’t a flaw in me.'], [17, 'I’ve been carrying too much, and I’m fed up with it.'], [14, 'I don’t know when I’ll feel rested. It could be sooner than it seems.'],
    [11, 'I’m tired. Some of this can wait for tomorrow.'], [9, 'Being tired makes everything look worse than it is.'], [8, 'Nothing more is needed from me this minute.'],
    [7, 'It feels good just to sit down.'], [6, 'I’ve felt rested before. I could again.'], [5, 'A proper rest could change how all of this looks.']] },
  { about: /\b(?:try|trying|tried|tries|effort|working (?:so |really )?hard|keep going|my best|practi[cs]\w+)\b/, thoughts: [
    [20, 'I’m worn thin from trying, and I can admit that.'], [17, 'I’ve put a lot into this, and I’m allowed to be cross that it’s slow.'], [14, 'I don’t know yet what all this trying adds up to.'],
    [11, 'I keep trying. That’s already a lot.'], [10, 'It’s slower than I’d like, and I’m still here.'], [9, 'I can try a bit more gently and still be trying.'],
    [8, 'I don’t have to try right now. I can just sit for a minute.'], [7, 'I keep showing up, so part of me believes in this.'], [6, 'Some of this effort may be working where I can’t see it yet.'], [5, 'Little by little, I’m getting the hang of this.']] },
  { about: /\b(?:stuck|nothing (?:ever )?(?:changes|works|is working|happens)|not working|waiting|slow|pointless|going nowhere|same (?:old )?thing)\b/, thoughts: [
    [20, 'I feel stuck, and feeling it isn’t the same as being it.'], [17, 'I’m sick of waiting, and there’s some energy in that.'], [14, 'I can’t see the next step yet.'],
    [11, 'I don’t need the whole way out, just one small step.'], [10, 'It’s slow, and slow is still moving.'], [9, 'I’ve felt stuck before, and it shifted.'],
    [8, 'I can leave it alone for a bit and see.'], [7, 'There are other parts of my life that do move.'], [6, 'Something could shift when I’m not looking.'], [5, 'I’d love to be surprised by this.']] },
  { about: /\b(?:work|job|boss|manager|office|colleagues?|deadlines?|meetings?|clients?|interview|project|exams?|report)\b/, thoughts: [
    [20, 'Work has knocked me, and I can see that it has.'], [17, 'I’m angry about how work has been, and I’m allowed to be.'], [14, 'I don’t know how work will go. I can’t settle it this minute.'],
    [11, 'It’s a lot of work, and it’s only work.'], [10, 'This is frustrating, and I know how to do frustrating.'], [9, 'Some days at work are just like this.'],
    [8, 'Work can wait while I take this breath.'], [7, 'I do more of it well than I give myself credit for.'], [6, 'Tomorrow could be a better day there.'], [5, 'There’s a version of this work I’d enjoy.']] },
  { about: /\b(?:husband|wife|partner|mother|father|mum|mom|dad|sons?|daughters?|child(?:ren)?|kids?|sister|brother|friends?|family|neighbou?rs?|argu\w+|shout\w*|ignor\w+|(?:he|she|they)(?:'s|'re)?)\b/, thoughts: [
    [20, 'This hurts because it matters to me.'], [17, 'I’m angry, and I don’t have to act on it.'], [14, 'I don’t really know what’s going on for them.'],
    [12, 'I’m let down. I wanted it to go differently.'], [11, 'I don’t have to sort all of this out today.'], [10, 'This is difficult, and I can take a step back.'],
    [9, 'Their mood is theirs. Mine can be mine.'], [8, 'I can leave this where it is for now.'], [7, 'I can be kind to myself, whatever anyone else does.'], [6, 'I can still have some good hours today.'], [5, 'I know the kind of closeness I’d love.']] },
  { about: /\b(?:worr\w+|anxious|anxiety|nervous|scared|afraid|fear\w*|panic\w*|what if|future|go(?:es|ing)? wrong)\b/, thoughts: [
    [20, 'I’m frightened, and anyone in my place might be.'], [17, 'I’m fed up with being scared of this.'], [13, 'Right now it’s a worry, not a fact.'],
    [11, 'I can only do today’s part of this today.'], [10, 'Going round in circles is tiring. I can step off for a minute.'], [9, 'It might not go my way, and I’d find a way through.'],
    [8, 'My mind is guessing. I don’t have to follow every guess.'], [7, 'In this moment, nothing is being asked of me.'], [6, 'It could also turn out fine.'], [5, 'I’ve got through things I was afraid of before.']] },
];

const plain = (t: string) => t.toLowerCase().replace(/[’‘]/g, "'");
/** The lines for whatever subjects someone's words touch on. */
export const thoughtsAbout = (text: string): LadderThought[] =>
  THEMES.filter((t) => t.about.test(plain(text))).flatMap((t) => t.thoughts.map(([level, line]) => ({ level, text: line })));

/** How far each suggestion reaches: further from the heavy end, where the steps are smaller. */
export const reaches = (level: number): number[] => (level > 12 ? [2, 5, 8] : [1, 2, 4]).map((step) => Math.max(level > OPTIMISM + 1 ? OPTIMISM : 1, level - step));

/**
 * Up to three thoughts lighter than `level`, nearest first. `about` is what was
 * written, the most recent first, so today's sentence outranks the first one.
 */
export function betterThoughts(level: number, about: string[], skip: string[] = []): LadderThought[] {
  const pools = [...about.map(thoughtsAbout), LADDER_THOUGHTS];
  const picked: LadderThought[] = [];
  for (const target of reaches(level)) {
    for (const pool of pools) {
      const near = pool.filter((t) => t.level < level && Math.abs(t.level - target) <= 3 && !skip.includes(t.text) && !picked.some((p) => p.text === t.text))
        .sort((a, b) => Math.abs(a.level - target) - Math.abs(b.level - target))[0];
      if (near) { picked.push(near); break; }
    }
  }
  return picked.sort((a, b) => b.level - a.level);
}

const API = 'https://awakened-path-2026.web.app/api/witness';

const KEEP_HERE = 'mg-alignment-words-here';
/** AI ideas are on unless someone chose, on this device, to keep their words here. */
export function useAi(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => { try { return localStorage.getItem(KEEP_HERE) !== '1'; } catch { return true; } });
  return [on, (next) => { setOn(next); try { if (next) localStorage.removeItem(KEEP_HERE); else localStorage.setItem(KEEP_HERE, '1'); } catch { /* lasts for this visit */ } }];
}

/** The AI's own earlier lines, so "three more" are new ones. */
const said: string[] = [];
/** Answers already paid for, in memory only, so moving between steps never asks twice. */
const asked = new Map<string, Promise<LadderThought[] | null>>();
export const wasAsked = (key: string): boolean => asked.has(key);
export function askOnce(key: string, level: number, bother: string, thought: string, skip: string[]): Promise<LadderThought[] | null> {
  const had = asked.get(key);
  if (had) return had;
  if (asked.size > 40) asked.clear();
  const answer = askForBetter(level, bother, thought, [...skip, ...said]);
  asked.set(key, answer);
  void answer.then((lines) => lines?.forEach((l) => said.push(l.text)));
  return answer;
}

/**
 * Three thoughts written by the app's AI from someone's own words, only after
 * the on-device safety check. Null when it can't be reached or answers with
 * something unusable.
 */
async function askForBetter(level: number, bother: string, thought: string, skip: string[]): Promise<LadderThought[] | null> {
  const to = reaches(level);
  const prompt = [
    'Someone is easing their mood a small step at a time. Write three thoughts they could say to themselves about THEIR situation, each a little lighter than the last.',
    `They feel: ${shortEmotion(level).toLowerCase()}.`,
    bother.trim() && `What is bothering them: "${bother.trim().slice(0, 600)}"`,
    thought.trim() && `The thought they have now: "${thought.trim().slice(0, 240)}"`,
    `Thought 1 should lean towards ${shortEmotion(to[0]).toLowerCase()}, thought 2 towards ${shortEmotion(to[1]).toLowerCase()}, thought 3 towards ${shortEmotion(to[2]).toLowerCase()}.`,
    'Rules: first person, under 16 words, plain everyday words, specific to what they wrote, honest enough to believe today. No promises, no advice, no medical claims, no commands, no blame of anyone.',
    skip.length > 0 && `Do not repeat any of these: ${skip.slice(-9).map((s) => `"${s.slice(0, 160)}"`).join('; ')}`,
    'Reply with exactly three lines and nothing else, each starting with "THOUGHT:".',
  ];
  const lines = await write(prompt);
  return lines && lines.map((text, i) => ({ level: to[i], text }));
}

const lineCache = new Map<string, Promise<string[] | null>>();
/** Three lines for a prompt, asked for once per `key` while the app is open. */
export function askLines(key: string, prompt: (string | false)[]): Promise<string[] | null> {
  const had = lineCache.get(key);
  if (had) return had;
  if (lineCache.size > 40) lineCache.clear();
  const answer = write(prompt);
  lineCache.set(key, answer);
  return answer;
}

async function write(prompt: (string | false)[]): Promise<string[] | null> {
  const stop = new AbortController();
  const timer = window.setTimeout(() => stop.abort(), 25_000);
  try {
    const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ thought: prompt.filter(Boolean).join('\n') }), signal: stop.signal });
    if (!res.ok) return null;
    const reply = ((await res.json()) as { reflection?: string }).reflection ?? '';
    const lines = [...reply.matchAll(/THOUGHT:\**\s*(.+)/gi)].map((m) => m[1].replace(/^["“*\s]+|["”*\s]+$/g, '')).filter((l) => l.length > 5 && l.length <= 160 && !isCrisis(l)).slice(0, 3);
    return lines.length ? lines : null;
  } catch { return null; } finally { window.clearTimeout(timer); }
}
