import type { GameId } from './scale';

/**
 * "Behind the Scenes": the books' own words on why each process works, as
 * supplied by the app's owner. "…" marks a cut; nothing is reworded.
 */
export interface Evidence { quote: string; from: string }

export const UNIVERSAL: Evidence = {
  quote: 'You cannot apply the process without improving the way you feel, without releasing resistance and thereby improving your point of attraction. And when you improve your point of attraction, the Law of Attraction must bring you circumstances, events, relationships, experiences, sensations, and powerful evidence of your shift in vibration. It is Law!',
  from: 'True of every process',
};

/** For someone who feels no different: UNIVERSAL would tell them they had done it wrong. */
export const GRADUAL: Evidence = {
  quote: 'In the same way that you did not develop your resistant patterns all at once, you will not release them all at once—but you will release them.',
  from: 'True of every process',
};

const EVIDENCE: Partial<Record<GameId, Evidence>> = {
  rampage: {
    quote: 'Because the vibration of appreciation is the most powerful connection between the physical you and the Non-Physical You, this process will also put you in a position to receive even clearer guidance from your Inner Being. … And often, while in the midst of a genuine feeling of appreciation for someone or something, you will feel ripples of goose bumps—those sensations are confirming your alignment with your Source.',
    from: 'Process #1, The Rampage of Appreciation',
  },
  box: {
    quote: 'The more ideas you drop into your box, the more your desire will be focused. And the more your desire is focused, the more alive you will feel—for this Energy flowing through you is what life is. … Once you begin this process, you will just be knocked over by the effectiveness and efficiency of the enormous Non-Physical staff that responds to your vibrational requests.',
    from: 'Process #2, The Magical Creation Box',
  },
  workshop: {
    quote: 'When you identify the four basic subjects of your life, a focusing of Energy occurs. … And when you think about why you want those things, you can usually be softening your resistance around the subject while you are adding even more clarity and power to the thoughts. … This relaxed and simple process will cause an increased activation of the things that matter most to you.',
    from: 'Process #3, The Creative Workshop',
  },
  reality: {
    quote: 'The Universe makes no distinction between your actually having a million dollars and your giving thought to having a million dollars. Your point of attraction is about your thoughts, not about your manifestations. … Amazing things can now begin to flow into your experience even though they have never done so before.',
    from: 'Process #4, Virtual Reality',
  },
  meditation: {
    quote: 'When we encourage Meditation, it is with the intent of allowing the opening of your passageway so that you may blend the Inner You that exists in the Inner Dimension with the conscious physical you that is here in this physical body.',
    from: 'Process #6, The Process of Meditation',
  },
  segments: {
    quote: 'As you take a moment to identify what that intention is, you bring forth tremendous power from the Universe, and all of it is funneled into this very specific moment in which you now stand. … You will feel the power and the momentum of your intentions building, and you will find yourself feeling gloriously invincible.',
    from: 'Process #11, Segment Intending',
  },
  // The app has no game of this name. Turning to "I'd love it if…" is the same move.
  lens: {
    quote: 'What is happening is that there is a sort of collective alignment. Your cells are getting ready, you see. And in that preparation and in that readiness, all kinds of things are beginning to come into alignment; things that you could not orchestrate even if you tried. Your body knows what to do. Your body has come into active agreement and alignment with all of this.',
    from: 'Process #12, Wouldn’t It Be Nice If…?',
  },
  ladder: {
    quote: 'And in the conscious recognition of your improved vibration, your feeling of powerlessness softens and you are now on your way up your Emotional Guidance Scale, back into full connection with who you really are. … When you are able to find relief, then you have regained creative control of your own experience.',
    from: 'Process #22, Moving Up the Emotional Scale',
  },
};

export const evidenceFor = (game: GameId): Evidence => EVIDENCE[game] ?? UNIVERSAL;
