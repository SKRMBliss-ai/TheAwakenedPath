// Shapes returned by the `meditationCourse` Cloud Function. The browser never
// computes unlock status or progress: it only renders what the server says.

export type ItemStatus = 'done' | 'open' | 'locked' | 'soon';
export type ItemKind = 'lesson' | 'practice' | 'exercise';
/** 'count' = a round is one complete countdown (Exercises 1–3). 'session' = a round is one full timed session. */
export type RoundKind = 'count' | 'session';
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
  /** "Day 3", "Welcome", "Practice": the name of a non-exercise step. */
  label?: string | null;
  title: string;
  objective: string;
  provenance: 'source' | 'designed';
  status: ItemStatus;
  /** Still being written: listed, readable, but cannot be started. */
  comingSoon?: boolean;
  roundKind?: RoundKind | null;
  roundUnit?: 'count' | 'session' | null;
  sessionSeconds?: number | null;
  relatedExercise?: string | null;
  episode?: string | null;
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
  reset: { heading: string; paragraphs: string[] };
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

export interface Section { title: string; paragraphs: string[]; bullets: string[]; after?: string[] }

export interface ItemDetail {
  id: string; kind: ItemKind; phase: string; number: number | null; label?: string | null; title: string; objective: string;
  provenance: 'source' | 'designed'; episode?: string | null; comingSoon?: boolean; relatedExercise?: string | null;
  /** The lesson, practice or exercise explanation, in the source's own sections. */
  sections: Section[];
  /** Done before the timer starts: posture, breathing, body scan, examining an object. */
  preparation?: string[];
  /** The rules of the exercise, step by step. */
  steps?: string[];
  tips?: string[];
  resetRule?: string; unlockBenchmark?: string;
  roundKind?: RoundKind; roundUnit?: 'count' | 'session'; roundSeconds?: number; sessionSeconds?: number;
  roundsRequired?: number; requirement?: Requirement; resetBehavior?: 'strict' | 'gentle';
  completion: string; unlocks?: string;
  /** An honest note on the programme's own terms (for example "thought is energy"). */
  framingNote?: string;
  videos: VideoSlotData[];
}

export type ActionName = 'enroll' | 'startRound' | 'completeRound' | 'reset' | 'openVideo' | 'completeLesson';

export interface ActionResult { event: HistoryEvent | null; snapshot: Snapshot }
