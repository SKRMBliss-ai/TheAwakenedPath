/** The six tools of the day, in the order that flows best in one sitting. */
export type ToolId = 'mirror' | 'gym' | 'thoughts' | 'journal' | 'diary' | 'meditation';
export const TOOLS: { id: ToolId; name: string; /** For the "Next" button. */ brief: string; line: string; time: string }[] = [
  { id: 'mirror', name: 'Ethical Diary', brief: 'Diary', line: 'What crept in? Look any time', time: '10 sec' },
  { id: 'gym', name: 'Alignment Gym', brief: 'Gym', line: 'Find your level, then play', time: '3 min' },
  { id: 'thoughts', name: 'Thought Lab', brief: 'Thoughts', line: 'One thought, five steps', time: '3 min' },
  { id: 'journal', name: 'Journal', brief: 'Journal', line: 'Write what’s on your mind', time: '5 min' },
  { id: 'diary', name: 'Quick Ethical Diary', brief: 'Quick Diary', line: 'Six virtues, and your day', time: '2 min' },
  { id: 'meditation', name: 'Meditation', brief: 'Meditate', line: 'Sit quietly and rest', time: '3 min or more' },
];
export const tool = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
/** The tab each tool lives on. The others open in the gym's own window. */
export const TAB_OF: Partial<Record<ToolId, string>> = { journal: 'chapters', diary: 'diary', meditation: 'today' };
export const TOOL_TABS = Object.values(TAB_OF);

/** Going through several tools in one go. */
export interface Sitting { tools: ToolId[]; at: number }
export const nextIn = (s: Sitting): ToolId | null => s.tools[s.at + 1] ?? null;
