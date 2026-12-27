import type { GameId } from './scale';

/** The practices whose (i) opens "Why We Do This". The word coach has one too, though it is not a game. */
export type PracticeId = Extract<GameId, 'vision' | 'focus' | 'lens' | 'priority' | 'tuner' | 'sift'> | 'coach';
export interface Teaching { name: string; why: string; when: string; principle: string }

export const TEACHINGS: Record<PracticeId, Teaching> = {
  vision: {
    name: 'Living Vision Memory',
    why: 'On Earth, thoughts do not manifest instantly—you live in a “buffer of time.” This delay is intentional: it lets you test how a desire feels, refine it, and build clarity before it shows up, rather than spending energy fixing instant mistakes. Returning to a vision repeatedly turns it into a dominant thought.',
    when: 'At the start of any session when you return to the app, or whenever an existing desire feels ready for more detail or lighter phrasing.',
    principle: 'You don’t have to get it perfect on v1—enjoy molding and clarifying your vision over time.',
  },
  focus: {
    name: '68-Second Pure Focus',
    why: 'Focusing purely on a thought for just 17 seconds activates its vibration and attracts matching thoughts. Holding that pure, uncontradicted focus for 68 seconds builds enough momentum for manifestation to begin. Repeated 68-second sessions turn a fleeting wish into a dominant thought.',
    when: 'Right after writing or revising a Creative Vision card, or anytime you want a fast, focused 1-minute mental rep on something you love.',
    principle: 'Pure focus means savoring the feeling of the desire without letting “how” or “when” doubts interrupt.',
  },
  coach: {
    name: 'Inclusion-Based Language Coach',
    why: 'The Universe is inclusion-based, not exclusion-based. Focusing on what you want and saying “yes” includes it—but focusing on what you don’t want and saying “no” also includes it in your vibration. Similarly, focusing on “needing” or “problems” highlights lack, while focusing on “wanting” or “solutions” feels good.',
    when: 'Automatically active while typing or revising visions, helping you catch subtle “don’t want,” “avoid,” or “I need” phrasing in real time.',
    principle: 'Your attention is the invitation—phrase everything around what you DO want to experience.',
  },
  lens: {
    name: 'Visionary Lens',
    why: 'Observers thrive in good times but suffer in bad times because they react to what is already happening, inviting more of it. Visionaries thrive in all times because they deliberately imagine what they prefer—and the Law of Attraction responds just as powerfully to imagination as to observation.',
    when: 'Whenever you catch yourself complaining about or overly focused on a frustrating current condition (“What is”).',
    principle: 'Observing “what is” keeps it around; imagining “what I prefer” begins changing it.',
  },
  priority: {
    name: 'Prioritize Your Intention',
    why: 'In tense moments, we often hold competing intentions (like wanting to win an argument vs. wanting harmony). Identifying what you want most right now—your dominant intent—immediately dissolves negative emotion, clears confusion, and disarms conflict.',
    when: 'Before or during a difficult conversation, disagreement, or moment of emotional friction.',
    principle: 'Use the segment opener: “As I’m entering this segment, it is my intent to see that which I want to see.”',
  },
  tuner: {
    name: 'Fuel Gauge & Radio Tuner',
    why: 'Emotions are not flaws to suppress—they are a neutral fuel gauge showing whether your current thoughts align with your desire or focus on its absence. You cannot jump from despair to joy any more than you can tune a radio from 630 AM to 101 FM in one leap; shifting is gradual.',
    when: 'At the start of every session, or whenever you feel off-track and need to find just one slightly better-feeling thought.',
    principle: 'It’s not about controlling thoughts by force—it’s about gently guiding them one notch higher.',
  },
  sift: {
    name: 'Tolerating vs. Allowing',
    why: 'Putting up with a bothersome situation without trying to change it is tolerating, not allowing. True Allowing means selectively sifting through your day and placing your attention on what feels good and keeps you connected to your Inner Being.',
    when: 'During weekly check-ins on your 4 life pillars (My Body, My Home, My Relationships, My Work) to spot areas where you are merely enduring friction.',
    principle: 'Become a “selective sifter”—look for what feels good rather than settling for what bothers you.',
  },
};
export const isPractice = (id: GameId | PracticeId): id is PracticeId => id in TEACHINGS;
