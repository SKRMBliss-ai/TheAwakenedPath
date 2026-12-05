/**
 * "I need help now": three guided two-minute practices. Always free, no account,
 * no network. Each step is [seconds, what to do, out-breath seconds if it is a
 * breathing step (in is always 4)].
 */
export type CalmStep = [seconds: number, text: string, breatheOut?: number];

export const CALM: Record<string, { name: string; steps: CalmStep[] }> = {
  anger: {
    name: 'I’m angry',
    steps: [
      [15, 'Put both feet on the floor. Unclench your jaw and your hands.'],
      [48, 'Breathe with me. Let the out-breath be long.', 8],
      [20, 'Press your palms together hard for a few seconds, then let go. Do it again.'],
      [20, 'Where is the anger in your body? Notice it, without arguing with it.'],
      [17, 'Before you reply to anyone: what do you want to be true an hour from now?'],
    ],
  },
  panic: {
    name: 'I’m panicking',
    steps: [
      [15, 'This is a surge. It rises, peaks and passes. You don’t have to fight it.'],
      [50, 'Breathe with me. Gently, no deep gulps.', 6],
      [20, 'Look around and name five things you can see.'],
      [20, 'Now touch four things, and feel each one.'],
      [15, 'Let your shoulders drop. Breathe at your own pace.'],
    ],
  },
  sleep: {
    name: 'I can’t sleep',
    steps: [
      [15, 'Lie or sit comfortably. There is nothing to solve right now.'],
      [48, 'Breathe with me. Slow and quiet.', 8],
      [20, 'Soften your forehead, your eyes and your jaw.'],
      [20, 'Let your shoulders, arms and hands feel heavy.'],
      [17, 'Let your legs and feet rest. If thoughts come, let them drift by.'],
    ],
  },
};
