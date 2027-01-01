import type { GameId } from './scale';
import type { PracticeId } from './teachings';

/** The "why and when" behind each game. `range` is [best-felt, heaviest] on the 22-level scale; null means any level. */
export interface Guide {
  why: string;
  when: string[];
  tip: string;
  /** False where the tip is Mind Gym's own rather than from the books. */
  fromBook: boolean;
  range: readonly [number, number] | null;
  kind: 'high' | 'daily' | 'recovery';
}

export const GOLDEN_RULE = 'The Golden Rule: If a game doesn’t make you feel as good or better within a few minutes, stop and switch to a gentler, higher-numbered game.';

export const GUIDES: Record<Exclude<GameId, PracticeId | 'aspects'>, Guide> = {
  rampage: {
    range: [1, 5], kind: 'high', fromBook: true,
    why: 'Appreciation is the fastest, lowest-resistance way to align with what you want. Focusing on things that feel good shifts you into the “receiving mode” (the Art of Allowing) and trains you to spot negative thought patterns early, before they gain momentum.',
    when: [
      'When you want to turn a good mood into an even better one',
      'When you are driving, walking, or standing in line and want to be creatively productive',
      'When something in your line of sight or a conversation starts drifting negative and you want to steer your focus back',
      'When you want to enhance a relationship with someone or something',
    ],
    tip: 'Start with 10–15 minutes a day; soon you’ll naturally play it for a few seconds at a time throughout your day. If you don’t feel momentum picking up, or if it annoys you, stop immediately and switch to a gentler, higher-numbered game.',
  },
  box: {
    range: [1, 5], kind: 'high', fromBook: true,
    why: 'It amplifies both “asking” and “allowing” without effort. By playfully collecting appealing things, you savour your desires longer, feel more alive, and give your subconscious clear details without doubting how they will arrive.',
    when: [
      'When you are already in a good mood and want a fun, lighthearted activity to clarify personal desires',
      'When you spot inspiring things during your day and want a dedicated place to save them',
    ],
    tip: 'Label the box “Whatever is contained in this box—IS!” and repeat that phrase mentally each time you drop in a new card or image.',
  },
  workshop: {
    range: [1, 5], kind: 'high', fromBook: true,
    why: 'It focuses your energy on the four core pillars of life (My Body, My Home, My Relationships, My Work) so you become a deliberate creator rather than living by default. Asking why you want something softens resistance and defines its essence, whereas worrying about when, how or who creates resistance.',
    when: [
      'Only when you already feel happy, uplifted and lighthearted (never when upset or stressed)',
      'For 15–20 minutes at most, in an uninterrupted space',
      'Once a week for the first month, then once a month after that',
    ],
    tip: 'Collect “data” during the day (a joyful personality, a great car, a cosy room) and bring it into your Workshop. Don’t try to list everything you want; just write what feels most immediate and exciting right now.',
  },
  pages: {
    range: [1, 5], kind: 'high', fromBook: false,
    why: 'Writing what you want on one side, and why you can believe it on the other, puts the wanting and the allowing on one page. Each reason takes a little doubt out of the way.',
    when: [
      'When one desire keeps coming back to you',
      'When you want something but part of you says it won’t happen',
      'When you have five quiet minutes and already feel good',
    ],
    tip: 'If a reason to believe is hard to find, reach for a smaller one. “Other people have this” counts.',
  },
  reality: {
    range: [1, 8], kind: 'high', fromBook: true,
    why: 'Your reality responds to your practised emotional vibration, not just your current circumstances. Deliberately picturing a pleasant scene helps you practise good-feeling emotions until they become your new default set-point.',
    when: [
      'When you are feeling good and want to practise a vibration of allowing',
      'When you remember a pleasant experience and want to extend that feeling',
      'When you have extra time (or feel bored) and want to spend it in an enjoyable way',
    ],
    tip: 'This is not a game for fixing something that feels broken. Pick a scene purely to enjoy the feeling of it right now.',
  },
  meditation: {
    range: null, kind: 'daily', fromBook: true,
    why: 'It quiets your conscious thinking and takes your focus off outside confusion, so your awareness can reconnect with your Inner World for clarity and refreshment.',
    when: [
      'When the physical world feels confusing, noisy or troubling',
      'When you want a clean mental reset before a Creative Workshop or a decision',
    ],
    tip: 'Before starting, set a simple intention for why you are meditating right now (“I want quiet refreshment”, or “I want to step away from today’s noise”).',
  },
  segments: {
    range: null, kind: 'daily', fromBook: true,
    why: 'Trying to manage your whole life at once creates overwhelm. Pausing to say what you want just for the next block of time (“prepaving”) funnels your focus, keeps you off autopilot and helps smoother interactions along, because clarity brings speed.',
    when: ['Each time you move into a new part of your day: waking up, getting into your car, answering a call, walking into a meeting, or going to sleep'],
    tip: 'Even a 5-second pause works. Before a call or a task, ask yourself: “What do I most want to achieve in this specific moment?”',
  },
  ladder: {
    range: [9, 22], kind: 'recovery', fromBook: true,
    why: 'The goal is never to force joy, only to reach for the next slightly better-feeling thought. You cannot jump straight from despair to joy; the gap is too wide. Reaching for any thought that brings even 5% relief (for example, moving from powerlessness to frustration or anger) restores your sense of control and lets you climb step by step back toward alignment.',
    when: [
      'Whenever you feel heavy, stuck, anxious, angry or powerless',
      'Whenever a lower-numbered game (like Appreciation or Creative Workshop) feels forced or annoying',
    ],
    tip: 'The crucial step is to pause and notice the relief (“That thought actually felt slightly better than powerlessness”). Noticing it softens resistance and opens the next level.',
  },
  thoughts: {
    range: null, kind: 'daily', fromBook: false,
    why: 'A strong feeling usually has two parts: something that happened, and something your mind quickly added to explain it. They arrive together, so they feel like one solid fact. Taking them apart, one step at a time, shows you which part is which, and leaves room for another way to see it.',
    when: [
      'When one thought keeps coming back',
      'After a message, a look or a comment that stung',
      'When a feeling seems bigger than what happened',
      'Before you reply to someone while you’re still upset',
    ],
    tip: 'At step 3, be strict: only what a camera would have filmed. “They didn’t reply” passes. “They ignored me” doesn’t.',
  },
};
