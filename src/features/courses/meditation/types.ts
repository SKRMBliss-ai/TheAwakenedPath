// Shapes returned by the `meditationCourse` Cloud Function. The browser never
// computes unlock status or progress: it only renders what the server says.

export type ItemStatus = 'done' | 'open' | 'locked';
export type ItemKind = 'lesson' | 'exercise';
export type Requirement = 'streak' | 'sessions';

export interface Progress {
  streak: number;
  best: number;
  rounds: number;
  resets: number;
  attempts: number;
  sessions: number;
  done: boolean;
  doneAt: number | null;
}

export interface ItemSummary {
  id: string;
  kind: ItemKind;
  phase: string;
  number: number | null;
  title: string;
  objective: string;
  provenance: 'source' | 'designed';
  status: ItemStatus;
  roundSeconds?: number | null;
  roundsRequired?: number | null;
  requirement?: Requirement | null;
  resetBehavior?: 'strict' | 'gentle' | null;
  duration?: string | null;
  progress?: Progress;
  hasVideo?: boolean;
}

export interface Phase { id: string; order: number; kicker: string; title: string; blurb: string }

export interface CourseMeta {
  id: string; title: string; subtitle: string; intro: string[]; philosophy: string; whatItIs: string;
  duration: string; learn: string[]; expectations: string[]; system: { title: string; text: string }[];
  evidenceNote: string;
}

export interface Summary {
  doneCount: number; total: number; pct: number;
  currentId: string | null; currentTitle: string | null; nextLockedId: string | null;
  exercisesDone: number; exercisesTotal: number; streakDays: number; lastPracticeAt: number | null;
}

export interface HistoryEvent {
  type: 'start' | 'round' | 'reset' | 'lesson';
  itemId: string; at: number; note?: string | null;
  progress?: number; required?: number; completedItem?: boolean; unlockedId?: string | null;
  streakBefore?: number; behavior?: string;
}

export interface Snapshot {
  access: 'full' | 'preview';
  course: CourseMeta;
  phases: Phase[];
  items: ItemSummary[];
  summary: Summary | null;
  active: { itemId: string; startedAt: number } | null;
  enrolled: boolean;
  history: HistoryEvent[];
  serverNow: number;
}

export interface VideoSlotData { id: string; title: string; videoId: string | null; durationHint: string | null; opened: boolean }

export interface Evidence { experienced: string; observed: string; hypothesis: string; established: string }

export interface ItemDetail {
  id: string; kind: ItemKind; phase: string; number: number | null; title: string; objective: string;
  provenance: 'source' | 'designed'; roadmapTopic?: string;
  // lessons
  body?: string[];
  // exercises
  skill?: string; whyFollows?: string; steps?: string[]; duration?: string;
  roundSeconds?: number; roundsRequired?: number; requirement?: Requirement; resetBehavior?: 'strict' | 'gentle';
  resetRule?: string; flawless?: string; progression?: string; difficulties?: string[]; whenLost?: string[];
  completion: string; practiceExperience?: string; tracking?: string; unlocks?: string; evidence?: Evidence;
  videos: VideoSlotData[];
}

export type ActionName = 'enroll' | 'startRound' | 'completeRound' | 'reset' | 'openVideo' | 'completeLesson';

export interface ActionResult { event: HistoryEvent | null; snapshot: Snapshot }
