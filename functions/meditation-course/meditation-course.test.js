const test = require('node:test');
const assert = require('node:assert/strict');
const { createMeditationCourseHandler, toVideoId } = require('./handler');
const engine = require('./engine');
const content = require('./content');

// ── Minimal in-memory Firestore: just what the handler uses ──────────────────
function makeDb() {
  const docs = new Map();
  let autoId = 0;
  const colRef = (path) => ({
    doc: (id) => docRef(`${path}/${id || `auto${++autoId}`}`),
    orderBy: (field, dir) => ({
      limit: (n) => ({
        get: async () => {
          const prefix = `${path}/`;
          const rows = [...docs.entries()]
            .filter(([k]) => k.startsWith(prefix) && !k.slice(prefix.length).includes('/'))
            .map(([, v]) => v)
            .sort((a, b) => (dir === 'desc' ? b[field] - a[field] : a[field] - b[field]))
            .slice(0, n);
          return { docs: rows.map((r) => ({ data: () => r })) };
        },
      }),
    }),
  });
  const docRef = (path) => ({
    path,
    get: async () => ({ exists: docs.has(path), data: () => docs.get(path) }),
    set: async (v) => { docs.set(path, JSON.parse(JSON.stringify(v))); },
    collection: (name) => colRef(`${path}/${name}`),
  });
  return {
    docs,
    collection: (name) => colRef(name),
    runTransaction: async (fn) => fn({
      get: (ref) => ref.get(),
      set: (ref, v) => { docs.set(ref.path, JSON.parse(JSON.stringify(v))); },
    }),
  };
}

class HttpsError extends Error {
  constructor(code, message, details) { super(message); this.code = code; this.details = details; }
}

const T0 = Date.UTC(2026, 0, 10, 9, 0, 0);

function setup({ user = { purchasedCourses: [] }, admin = false, uid = 'u1' } = {}) {
  const db = makeDb();
  db.docs.set(`users/${uid}`, user);
  const clock = { now: T0 };
  const handler = createMeditationCourseHandler({
    db, HttpsError, nowFn: () => clock.now,
    isAdminRequest: (r) => admin && !!r.auth,
  });
  const call = (data, auth = { uid }) => handler({ auth, data });
  const memberUser = { membershipUntil: { toMillis: () => T0 + 365 * 86400000 } };
  return { db, clock, call, memberUser, uid };
}

const rejects = (p, code) => assert.rejects(p, (e) => e instanceof HttpsError && (!code || e.code === code));

/** Run one flawless round on an exercise, waiting out its real minimum time. */
async function flawless(env, id, note) {
  const it = content.items.find((i) => i.id === id);
  await env.call({ action: 'startRound', itemId: id });
  env.clock.now += (it.minRoundSeconds || it.roundSeconds) * 1000;
  return env.call({ action: 'completeRound', itemId: id, note });
}
/** Earn an exercise through the real rules. */
async function earn(env, id) {
  const it = content.items.find((i) => i.id === id);
  for (let n = 0; n < it.roundsRequired; n += 1) await flawless(env, id);
}
const status = (snap, id) => snap.items.find((i) => i.id === id).status;

// ── Access ───────────────────────────────────────────────────────────────────
test('signed-out callers are rejected', async () => {
  const env = setup();
  await rejects(env.call({ action: 'get' }, null), 'unauthenticated');
});

test('non-members get a preview with no course content and cannot act', async () => {
  const env = setup();
  const snap = await env.call({ action: 'get' });
  assert.equal(snap.access, 'preview');
  assert.equal(snap.summary, null);
  assert.equal(snap.items.length, content.items.length);
  assert.ok(snap.items.every((i) => i.status === 'locked' || i.status === 'soon'));
  const json = JSON.stringify(snap);
  assert.ok(!json.includes('"sections"') && !json.includes('"steps"') && !json.includes('videoId') && !json.includes('resetRule'), 'preview must not leak detail');
  await rejects(env.call({ action: 'item', itemId: 'ex-01' }), 'permission-denied');
  await rejects(env.call({ action: 'startRound', itemId: 'ex-01' }), 'permission-denied');
  await rejects(env.call({ action: 'completeLesson', itemId: 'lesson-welcome' }), 'permission-denied');
});

test('active membership, all_access and subscription grant access; expired membership and a single-course purchase do not', async () => {
  for (const user of [
    { membershipUntil: { toMillis: () => T0 + 1000 } },
    { purchasedCourses: ['all_access'] },
    { subscriptionStatus: 'ACTIVE' },
  ]) {
    const env = setup({ user });
    assert.equal((await env.call({ action: 'get' })).access, 'full');
  }
  assert.equal((await setup({ user: { membershipUntil: { toMillis: () => T0 - 1000 } } }).call({ action: 'get' })).access, 'preview');
  assert.equal((await setup({ user: { purchasedCourses: ['emotion_feelings_course'] } }).call({ action: 'get' })).access, 'preview');
});

test('item detail is withheld for locked exercises and omits team-only fields', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await rejects(env.call({ action: 'item', itemId: 'ex-02' }), 'permission-denied');
  const { item } = await env.call({ action: 'item', itemId: 'ex-01' });
  assert.equal(item.id, 'ex-01');
  assert.ok(item.steps.length > 0 && item.sections.length > 0 && item.resetRule && item.unlockBenchmark);
  assert.equal(item.sourceTab, undefined, 'source tab names are for the team');
  assert.equal(item.designerNote, undefined);
  assert.ok(item.videos.every((v) => 'videoId' in v));
  await rejects(env.call({ action: 'item', itemId: 'nope' }), 'not-found');
});

// ── Structure that comes from the source document ────────────────────────────
test('lessons, practices and bootcamp days never gate; Exercise 1 is open, 2 to 10 are locked', async () => {
  const env = setup({ user: setup().memberUser });
  const snap = await env.call({ action: 'get' });
  for (const id of ['lesson-welcome', 'practice-bodyscan', 'day-7', 'ex-01']) assert.equal(status(snap, id), 'open', id);
  for (let n = 2; n <= 10; n += 1) assert.equal(status(snap, `ex-${String(n).padStart(2, '0')}`), 'locked');
});

test('Phase 2 modules exist but are in development: readable, never startable, not counted', async () => {
  const env = setup({ user: { purchasedCourses: ['all_access'] } });
  const snap = await env.call({ action: 'get' });
  for (let n = 11; n <= 16; n += 1) assert.equal(status(snap, `mod-${n}`), 'soon');
  assert.equal(snap.summary.total, content.items.filter((i) => !i.comingSoon).length);
  const { item } = await env.call({ action: 'item', itemId: 'mod-11' });
  assert.match(item.objective, /etheric field/);
  assert.ok(item.framingNote, 'Phase 2 carries an honest framing note');
  await rejects(env.call({ action: 'startRound', itemId: 'mod-11' }), 'failed-precondition');
  // even after graduating Phase 1 they stay unstartable until a script exists
  for (let n = 1; n <= 10; n += 1) await earn(env, `ex-${String(n).padStart(2, '0')}`);
  const after = await env.call({ action: 'get' });
  assert.equal(status(after, 'ex-10'), 'done');
  assert.equal(status(after, 'mod-11'), 'soon');
  assert.equal(after.summary.pct, Math.round((after.summary.doneCount / after.summary.total) * 100));
  await rejects(env.call({ action: 'startRound', itemId: 'mod-11' }), 'failed-precondition');
});

test('counting exercises (1-3) use a pace floor; Exercises 4-10 need the full 10-minute session', async () => {
  const env = setup({ user: { purchasedCourses: ['all_access'] } });
  // Exercise 1: a count can finish before 10 minutes, but not instantly
  await env.call({ action: 'startRound', itemId: 'ex-01' });
  env.clock.now += 10 * 1000;
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-01' }), 'failed-precondition');
  env.clock.now += 40 * 1000;
  assert.equal((await env.call({ action: 'completeRound', itemId: 'ex-01' })).event.progress, 1);
  // Exercise 4: a round is a whole 10-minute session
  for (const id of ['ex-01', 'ex-02', 'ex-03']) await earn(env, id);
  await env.call({ action: 'startRound', itemId: 'ex-04' });
  env.clock.now += 300 * 1000;
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-04' }), 'failed-precondition');
  env.clock.now += 300 * 1000;
  assert.equal((await env.call({ action: 'completeRound', itemId: 'ex-04' })).event.progress, 1);
});

test('every exercise needs 10 consecutive flawless rounds to unlock the next, and each unlock is in order', async () => {
  const env = setup({ user: { purchasedCourses: ['all_access'] } });
  for (let n = 1; n <= 9; n += 1) {
    const id = `ex-${String(n).padStart(2, '0')}`; const nextId = `ex-${String(n + 1).padStart(2, '0')}`;
    for (let i = 0; i < 9; i += 1) {
      const r = await flawless(env, id);
      assert.equal(status(r.snapshot, nextId), 'locked', `${nextId} stays locked at ${i + 1}/10`);
    }
    const last = await flawless(env, id);
    assert.equal(last.event.completedItem, true);
    assert.equal(last.event.unlockedId, nextId);
    assert.equal(status(last.snapshot, nextId), 'open');
  }
});

// ── Progression rules ────────────────────────────────────────────────────────
test('cannot complete without starting, or complete a different exercise than the active round', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-01' }), 'failed-precondition');
  await env.call({ action: 'startRound', itemId: 'ex-01' });
  env.clock.now += 600 * 1000;
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-02' }), 'failed-precondition');
  await env.call({ action: 'completeRound', itemId: 'ex-01' });
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-01' }), 'failed-precondition');
});

test('a round left far past its end expires', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await env.call({ action: 'startRound', itemId: 'ex-01' });
  env.clock.now += 45 * 1000 + 16 * 60 * 1000;
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-01' }), 'failed-precondition');
});

test('a reset sends the in-a-row count to zero but keeps the best, and a completed exercise stays completed', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  for (let i = 0; i < 7; i += 1) await flawless(env, 'ex-01');
  await env.call({ action: 'startRound', itemId: 'ex-01' });
  env.clock.now += 5000;
  const reset = await env.call({ action: 'reset', itemId: 'ex-01' });
  assert.equal(reset.event.streakBefore, 7);
  const p = reset.snapshot.items.find((i) => i.id === 'ex-01').progress;
  assert.deepEqual([p.streak, p.resets, p.best], [0, 1, 7]);
  await earn(env, 'ex-01');
  await env.call({ action: 'startRound', itemId: 'ex-01' });
  const again = await env.call({ action: 'reset', itemId: 'ex-01' });
  assert.equal(status(again.snapshot, 'ex-01'), 'done');
  assert.equal(status(again.snapshot, 'ex-02'), 'open');
});

test('cannot start a locked exercise by calling the API directly; lessons have no rounds', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await rejects(env.call({ action: 'startRound', itemId: 'ex-05' }), 'failed-precondition');
  await rejects(env.call({ action: 'startRound', itemId: 'day-1' }), 'invalid-argument');
  await rejects(env.call({ action: 'bogus', itemId: 'ex-01' }), 'invalid-argument');
});

test('notes are trimmed and capped', async () => {
  const env = setup({ user: { purchasedCourses: ['all_access'] } });
  await env.call({ action: 'startRound', itemId: 'ex-01' }); env.clock.now += 60000;
  const r = await env.call({ action: 'completeRound', itemId: 'ex-01', note: `  ${'x'.repeat(500)}  ` });
  assert.equal(r.event.note.length, engine.NOTE_MAX);
});

test('lessons, practices and bootcamp days complete only when acknowledged', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  for (const id of ['lesson-welcome', 'practice-breathing', 'day-1']) {
    const r = await env.call({ action: 'completeLesson', itemId: id });
    assert.equal(status(r.snapshot, id), 'done');
  }
  await rejects(env.call({ action: 'completeLesson', itemId: 'ex-01' }), 'invalid-argument');
});

test('"up next" is the first open item at first, then the current exercise once training has started', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  assert.equal((await env.call({ action: 'get' })).summary.currentId, 'lesson-welcome');
  await env.call({ action: 'startRound', itemId: 'ex-01' });
  assert.equal((await env.call({ action: 'get' })).summary.currentId, 'ex-01');
  await earn(env, 'ex-01');
  assert.equal((await env.call({ action: 'get' })).summary.currentId, 'ex-02');
});

test('opening a video is recorded per slot, only for real slots on unlocked items', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await env.call({ action: 'openVideo', itemId: 'ex-01', slotId: 'explain' });
  const { item } = await env.call({ action: 'item', itemId: 'ex-01' });
  assert.equal(item.videos.find((v) => v.id === 'explain').opened, true);
  assert.equal(item.videos.find((v) => v.id === 'practice').opened, false);
  await rejects(env.call({ action: 'openVideo', itemId: 'ex-01', slotId: 'zzz' }), 'invalid-argument');
  await rejects(env.call({ action: 'openVideo', itemId: 'ex-04', slotId: 'explain' }), 'failed-precondition');
});

test('verified admins can preview every startable item; in-development modules still cannot start', async () => {
  const env = setup({ admin: true });
  const snap = await env.call({ action: 'get' });
  assert.equal(snap.access, 'full');
  assert.ok(snap.items.filter((i) => !i.comingSoon).every((i) => i.status === 'open'));
  assert.ok(snap.items.filter((i) => i.comingSoon).every((i) => i.status === 'soon'));
  await rejects(env.call({ action: 'startRound', itemId: 'mod-12' }), 'failed-precondition');
});

test('progress and training days persist and a streak counts consecutive days', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await flawless(env, 'ex-01');
  env.clock.now += 24 * 3600 * 1000;
  await flawless(env, 'ex-01');
  env.clock.now += 24 * 3600 * 1000;
  const r = await flawless(env, 'ex-01');
  assert.equal(r.snapshot.summary.streakDays, 3);
  assert.equal(r.snapshot.items.find((i) => i.id === 'ex-01').progress.streak, 3);
  env.clock.now += 3 * 24 * 3600 * 1000;
  const later = await env.call({ action: 'get' });
  assert.equal(later.summary.streakDays, 0);
  assert.ok(later.history.length > 0);
});

// ── The engine's other modes, tested on synthetic content (no shipped item uses them yet) ──
test('engine: session-count exercises with gentle resets never lose progress on a reset', () => {
  const synthetic = { items: [{ id: 'a', kind: 'exercise', phase: 'p', number: 1, requirement: 'sessions', roundsRequired: 2, roundSeconds: 10, resetBehavior: 'gentle', videos: [] },
    { id: 'b', kind: 'exercise', phase: 'p', number: 2, requirement: 'sessions', roundsRequired: 1, roundSeconds: 10, resetBehavior: 'gentle', videos: [] }] };
  let state = engine.emptyState(); let t = 1_000_000;
  const act = (a) => { const r = engine.applyAction(synthetic, state, a, { now: t, tz: 'UTC' }); state = r.state; return r; };
  act({ action: 'startRound', itemId: 'a' }); t += 11_000; act({ action: 'completeRound', itemId: 'a' });
  act({ action: 'startRound', itemId: 'a' }); t += 3_000; act({ action: 'reset', itemId: 'a' });
  assert.equal(state.ex.a.sessions, 1); assert.equal(state.ex.a.resets, 1);
  assert.equal(engine.statusMap(synthetic, state).b, 'locked');
  act({ action: 'startRound', itemId: 'a' }); t += 11_000; const done = act({ action: 'completeRound', itemId: 'a' });
  assert.equal(done.event.completedItem, true); assert.equal(done.event.unlockedId, 'b');
});

// ── Content integrity ────────────────────────────────────────────────────────
test('the course data matches the source document and is internally consistent', () => {
  const ids = content.items.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  const ex = content.items.filter((i) => i.kind === 'exercise');
  assert.deepEqual(ex.filter((i) => i.phase === 'phase1').map((i) => i.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(ex.filter((i) => i.phase === 'phase2').map((i) => i.number), [11, 12, 13, 14, 15, 16]);
  assert.equal(content.items.filter((i) => i.phase === 'bootcamp').length, 7, '7-day bootcamp');
  assert.equal(content.items.filter((i) => i.kind === 'practice').length, 3, 'posture, 5-5-5-5 breathing, white light body scan');
  const titles = Object.fromEntries(ex.map((i) => [i.number, i.title]));
  assert.match(titles[1], /100 to 0/); assert.match(titles[2], /Twos/); assert.match(titles[3], /Threes/);
  assert.match(titles[4], /Single-Word/); assert.match(titles[10], /Total Vacancy/);
  for (const i of content.items) {
    assert.ok(i.title && i.objective && Array.isArray(i.videos) && i.videos.length >= 1, i.id);
    assert.equal(i.provenance, 'source', i.id);
    assert.ok(i.sourceTab, `${i.id} names its source tab`);
    assert.ok(i.videos.every((v) => v.id && v.title && 'url' in v), i.id);
    assert.ok(i.sections && i.sections.length, `${i.id} has content`);
  }
  for (const i of ex.filter((x) => !x.comingSoon)) {
    for (const f of ['steps', 'resetRule', 'unlockBenchmark', 'completion', 'unlocks', 'preparation']) assert.ok(i[f] && (!Array.isArray(i[f]) || i[f].length), `${i.id} missing ${f}`);
    assert.deepEqual(i.videos.map((v) => v.id), ['explain', 'practice'], i.id);
    assert.equal(i.roundsRequired, 10, `${i.id}: the roadmap's 10 consecutive flawless rounds`);
    assert.equal(i.requirement, 'streak');
    assert.equal(i.resetBehavior, 'strict');
  }
  assert.ok(ex.filter((i) => i.number <= 3).every((i) => i.roundKind === 'count' && i.minRoundSeconds > 0), 'Exercises 1–3 are counts');
  assert.ok(ex.filter((i) => i.number >= 4 && i.number <= 10).every((i) => i.roundKind === 'session' && i.roundSeconds === 600), 'Exercises 4–10 are 10-minute sessions');
  assert.ok(ex.filter((i) => i.phase === 'phase2').every((i) => i.comingSoon && i.framingNote), 'Phase 2 is honest about what exists');
  assert.ok(content.course.reset.paragraphs.length >= 2);
});

test('toVideoId accepts ids and common URL forms', () => {
  assert.equal(toVideoId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(toVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3'), 'dQw4w9WgXcQ');
  assert.equal(toVideoId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(toVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(toVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(toVideoId(null), null);
  assert.equal(toVideoId('not a video'), null);
});
