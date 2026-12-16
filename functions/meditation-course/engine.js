// Meditation Course progression engine.
//
// Pure functions only (no Firebase, no clock of its own) so every rule can be
// unit-tested. The callable in ./handler.js loads a user's state, runs one action
// through `applyAction`, and persists the result. The browser never decides
// whether a round counted or an exercise unlocked: it only asks.

const ROUND_TOLERANCE_MS = 2000;          // network jitter between start and complete
const ROUND_MAX_OVERRUN_MS = 15 * 60 * 1000; // a round left this long past its end has expired
const NOTE_MAX = 280;
const DAYS_KEPT = 400;

class EngineError extends Error {
  /** @param {'failed-precondition'|'invalid-argument'|'not-found'|'permission-denied'} code */
  constructor(code, message, details) {
    super(message);
    this.code = code;
    this.details = details;
  }
}

const emptyState = () => ({ enrolledAt: null, ex: {}, active: null, days: [], lastPracticeAt: null });

const exState = (state, id) => state.ex[id] || {};

function findItem(content, id) {
  return content.items.find((i) => i.id === id) || null;
}

/** 'done' | 'open' | 'locked' for every item, honouring "no skipping ahead". */
function statusMap(content, state, bypass = false) {
  const out = {};
  let blocked = false; // an earlier gating exercise isn't done yet
  for (const it of content.items) {
    // Items still being written (no script yet) can be listed but never started.
    if (it.comingSoon) { out[it.id] = 'soon'; continue; }
    const done = !!exState(state, it.id).done;
    if (done) { out[it.id] = 'done'; continue; }
    out[it.id] = blocked && !bypass ? 'locked' : 'open';
    // Lessons and practices never gate anything; exercises always gate what follows them.
    if (it.kind === 'exercise') blocked = true;
  }
  return out;
}

function dayKey(ms, tz) {
  try {
    return new Date(ms).toLocaleDateString('en-CA', { timeZone: tz || 'UTC' });
  } catch {
    return new Date(ms).toLocaleDateString('en-CA', { timeZone: 'UTC' });
  }
}

/** Consecutive training days ending today (or yesterday: today may not be done yet). */
function dailyStreak(days, nowMs, tz) {
  if (!days || !days.length) return 0;
  const set = new Set(days);
  let cursor = nowMs;
  if (!set.has(dayKey(cursor, tz))) cursor -= 24 * 3600 * 1000;
  let n = 0;
  while (set.has(dayKey(cursor, tz)) && n < DAYS_KEPT) {
    n += 1;
    cursor -= 24 * 3600 * 1000;
  }
  return n;
}

function summarize(content, state, bypass, nowMs, tz) {
  const status = statusMap(content, state, bypass);
  const real = content.items.filter((i) => !i.comingSoon);
  const total = real.length;
  const doneCount = real.filter((i) => status[i.id] === 'done').length;
  // Once someone has started training, "up next" is their current exercise: they should
  // not be sent back through the lessons. Before that, it is simply the first open item.
  const trained = real.some((i) => i.kind === 'exercise' && ((state.ex[i.id] || {}).attempts || 0) > 0);
  const current = (trained ? real.find((i) => i.kind === 'exercise' && status[i.id] === 'open') : null)
    || real.find((i) => status[i.id] === 'open') || null;
  const exercises = real.filter((i) => i.kind === 'exercise');
  const nextLocked = content.items.find((i) => status[i.id] === 'locked') || null;
  return {
    doneCount,
    total,
    pct: total ? Math.round((doneCount / total) * 100) : 0,
    currentId: current ? current.id : null,
    currentTitle: current ? current.title : null,
    nextLockedId: nextLocked ? nextLocked.id : null,
    exercisesDone: exercises.filter((i) => status[i.id] === 'done').length,
    exercisesTotal: exercises.length,
    streakDays: dailyStreak(state.days, nowMs, tz),
    lastPracticeAt: state.lastPracticeAt || null,
  };
}

function requireItem(content, id) {
  if (typeof id !== 'string') throw new EngineError('invalid-argument', 'Missing item.');
  const it = findItem(content, id);
  if (!it) throw new EngineError('not-found', 'Unknown item.');
  return it;
}

function requireAccessible(content, state, it, bypass) {
  const status = statusMap(content, state, bypass)[it.id];
  if (status === 'soon') {
    throw new EngineError('failed-precondition', 'This module is still being written and cannot be started yet.');
  }
  if (status === 'locked') {
    throw new EngineError('failed-precondition', 'This exercise is still locked. Complete the previous exercise first.');
  }
  return status;
}

function touchDay(state, nowMs, tz) {
  const key = dayKey(nowMs, tz);
  if (!state.days.includes(key)) state.days = [...state.days, key].slice(-DAYS_KEPT);
  state.lastPracticeAt = nowMs;
}

const clone = (s) => JSON.parse(JSON.stringify(s));

/**
 * Apply one action. Returns { state, event } without mutating the input; throws
 * EngineError when the rules forbid it.
 *
 * ctx: { now:number(ms), tz?:string, bypass?:boolean }
 */
function applyAction(content, prevState, action, ctx) {
  const state = clone({ ...emptyState(), ...prevState, ex: { ...(prevState && prevState.ex) } });
  state.days = state.days || [];
  const now = ctx.now;
  const bypass = !!ctx.bypass;
  const type = action && action.action;

  if (type === 'enroll') {
    if (!state.enrolledAt) state.enrolledAt = now;
    return { state, event: null };
  }

  const it = requireItem(content, action.itemId);

  if (type === 'startRound') {
    if (it.kind !== 'exercise') throw new EngineError('invalid-argument', 'Lessons have no rounds.');
    requireAccessible(content, state, it, bypass);
    if (!state.enrolledAt) state.enrolledAt = now;
    const ex = { ...exState(state, it.id) };
    ex.attempts = (ex.attempts || 0) + 1;
    ex.lastAt = now;
    state.ex[it.id] = ex;
    state.active = { itemId: it.id, startedAt: now };
    touchDay(state, now, ctx.tz);
    // Starts are counted as `attempts` on the exercise; they are not history entries.
    return { state, event: null };
  }

  if (type === 'completeRound' || type === 'reset') {
    if (it.kind !== 'exercise') throw new EngineError('invalid-argument', 'Lessons have no rounds.');
    requireAccessible(content, state, it, bypass);
    if (!state.active || state.active.itemId !== it.id) {
      throw new EngineError('failed-precondition', 'No round is in progress. Begin a round first.');
    }
    const elapsed = now - state.active.startedAt;
    const ex = { ...exState(state, it.id) };
    const wasDone = !!ex.done;
    const before = statusMap(content, state, bypass);

    if (type === 'reset') {
      ex.resets = (ex.resets || 0) + 1;
      const streakBefore = ex.streak || 0;
      // Strict exercises: a reset returns the in-a-row count to zero.
      // Gentle (Phase 2) exercises: a reset is recorded but never takes progress away.
      if (it.resetBehavior === 'strict') ex.streak = 0;
      ex.lastAt = now;
      state.ex[it.id] = ex;
      state.active = null;
      touchDay(state, now, ctx.tz);
      return {
        state,
        event: { type: 'reset', itemId: it.id, at: now, elapsedSec: Math.round(elapsed / 1000), streakBefore, behavior: it.resetBehavior },
      };
    }

    // completeRound — server-checked: the full round time must really have passed.
    // Session rounds last their full length; count rounds (Exercises 1–3) have a pace floor.
    const needMs = (it.minRoundSeconds || it.roundSeconds) * 1000;
    if (elapsed < needMs - ROUND_TOLERANCE_MS) {
      throw new EngineError('failed-precondition', 'This round is not finished yet.', { remainingSec: Math.ceil((needMs - elapsed) / 1000) });
    }
    if (elapsed > needMs + ROUND_MAX_OVERRUN_MS) {
      state.active = null;
      throw new EngineError('failed-precondition', 'This round expired. Please begin a new round.', { expired: true });
    }
    const note = typeof action.note === 'string' ? action.note.trim().slice(0, NOTE_MAX) : '';
    ex.rounds = (ex.rounds || 0) + 1;
    ex.lastAt = now;
    let completedItem = false;
    if (it.requirement === 'streak') {
      ex.streak = Math.min(it.roundsRequired, (ex.streak || 0) + 1);
      ex.best = Math.max(ex.best || 0, ex.streak);
      if (ex.streak >= it.roundsRequired && !wasDone) { ex.done = true; ex.doneAt = now; completedItem = true; }
    } else {
      ex.sessions = (ex.sessions || 0) + 1;
      ex.best = ex.sessions;
      if (ex.sessions >= it.roundsRequired && !wasDone) { ex.done = true; ex.doneAt = now; completedItem = true; }
    }
    state.ex[it.id] = ex;
    state.active = null;
    touchDay(state, now, ctx.tz);

    const after = statusMap(content, state, bypass);
    const unlocked = content.items.find((i) => before[i.id] === 'locked' && after[i.id] === 'open');
    return {
      state,
      event: {
        type: 'round', itemId: it.id, at: now, note: note || null,
        progress: it.requirement === 'streak' ? ex.streak : ex.sessions,
        required: it.roundsRequired,
        completedItem,
        unlockedId: completedItem && unlocked ? unlocked.id : null,
      },
    };
  }

  if (type === 'openVideo') {
    requireAccessible(content, state, it, bypass);
    const slot = (it.videos || []).find((v) => v.id === action.slotId);
    if (!slot) throw new EngineError('invalid-argument', 'Unknown video.');
    const ex = { ...exState(state, it.id) };
    ex.videos = { ...(ex.videos || {}) };
    if (!ex.videos[slot.id]) ex.videos[slot.id] = now;
    state.ex[it.id] = ex;
    return { state, event: null };
  }

  if (type === 'completeLesson') {
    if (it.kind !== 'lesson' && it.kind !== 'practice') throw new EngineError('invalid-argument', 'Only lessons and practices are completed this way.');
    requireAccessible(content, state, it, bypass);
    if (!state.enrolledAt) state.enrolledAt = now;
    const ex = { ...exState(state, it.id) };
    if (!ex.done) { ex.done = true; ex.doneAt = now; }
    ex.lastAt = now;
    state.ex[it.id] = ex;
    return { state, event: { type: 'lesson', itemId: it.id, at: now } };
  }

  throw new EngineError('invalid-argument', 'Unknown action.');
}

module.exports = {
  EngineError, emptyState, statusMap, summarize, applyAction, dailyStreak, dayKey, findItem,
  ROUND_TOLERANCE_MS, ROUND_MAX_OVERRUN_MS, NOTE_MAX,
};
