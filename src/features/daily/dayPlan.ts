/** The day's tools, in the order that flows best in one sitting. */
export type ToolId = 'mirror' | 'gym' | 'thoughts' | 'journal' | 'diary' | 'meditation';
export interface Tool { id: ToolId; name: string; /** For the "Next" button. */ brief: string; line: string; time: string; /** The back of the card. */ about: string; steps: string[] }
export const TOOLS: Tool[] = [
  { id: 'mirror', name: 'Hourly Self-Analysis', brief: 'Analysis', line: 'Notice habits like anger, worry or ego this past hour', time: '1 minute, every hour',
    about: 'You can’t change a habit until you see it. This is a gentle, honest look at yourself, never a judgement.',
    steps: ['Tap the habits you noticed', 'Choose one to turn around', 'Check in again next hour'] },
  { id: 'gym', name: 'Emotional Scale Games', brief: 'Scale', line: 'Find your feeling on the scale, then play your way up', time: 'About 3 minutes',
    about: 'There are 22 levels, from fear to joy. You don’t have to jump to the top. One step lighter is enough.',
    steps: ['Tap the level closest to how you feel', 'Play a game that suits it', 'See if you feel a little lighter'] },
  { id: 'thoughts', name: 'Untangle a Thought', brief: 'Thought', line: 'Separate what happened from what your mind added', time: '5 steps, 3 minutes',
    about: 'For a thought that keeps coming back, or a comment that stung. Your words here aren’t saved.',
    steps: ['Name the feeling and the thought', 'Find what really happened', 'Discover another way to see it'] },
  { id: 'journal', name: 'My Journal', brief: 'Journal', line: 'Write it out and let it go', time: '5 minutes', about: '', steps: [] },
  { id: 'diary', name: 'Nightly Ethical Virtues Check-In', brief: 'Virtues', line: 'Look back on your day through six virtues', time: '2 minutes, at night',
    about: 'Non-harming, truthfulness, purity, humility, love for all and selfless service. It counts the nights you check in.',
    steps: ['Open a virtue', 'Tick what you noticed today', 'See your month build up over time'] },
  { id: 'meditation', name: 'Meditation', brief: 'Meditate', line: 'Sit quietly and come back to yourself', time: '3 minutes or more',
    about: 'Short sits with a few calm words to guide you. When your mind wanders, gently returning is the practice.',
    steps: ['Choose a sit that suits you', 'Settle and follow the words', 'Finish whenever you’re ready'] },
];
/** The journal has no card of its own: it is a button on every card. */
export const CARDS = TOOLS.filter((t) => t.id !== 'journal');
export const tool = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
/** The tab each tool lives on. The others open in the gym's own window. */
export const TAB_OF: Partial<Record<ToolId, string>> = { journal: 'chapters', diary: 'diary', meditation: 'today' };
export const TOOL_TABS = Object.values(TAB_OF);

/** Going through several tools in one go. */
export interface Sitting { tools: ToolId[]; at: number }
export const nextIn = (s: Sitting): ToolId | null => s.tools[s.at + 1] ?? null;
