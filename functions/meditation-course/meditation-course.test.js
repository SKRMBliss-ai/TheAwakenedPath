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

/** Run one flawless round on an exercise, waiting out its real duration. */
async function flawless(env, id, note) {
  const it = content.items.find((i) => i.id === id);
  await env.call({ action: 'startRound', itemId: id });
  env.clock.now += it.roundSeconds * 1000;
  return env.call({ action: 'completeRound', itemId: id, note });
}

// ── Access ───────────────────────────────────────────────────────────────────
test('signed-out callers are rejected', async () => {
  const env = setup();
  await rejects(env.call({ action: 'get' }, null), 'unauthenticated');
});

test('non-members get a preview with no exercise content and cannot act', async () => {
  const env = setup();
  const snap = await env.call({ action: 'get' });
  assert.equal(snap.access, 'preview');
  assert.equal(snap.summary, null);
  assert.equal(snap.items.length, content.items.length);
  assert.ok(snap.items.every((i) => i.status === 'locked'));
  const json = JSON.stringify(snap);
  assert.ok(!json.includes('"steps"') && !json.includes('videoId') && !json.includes('whenLost'), 'preview must not leak detail');
  await rejects(env.call({ action: 'item', itemId: 'ex-01' }), 'permission-denied');
  await rejects(env.call({ action: 'startRound', itemId: 'ex-01' }), 'permission-denied');
  await rejects(env.call({ action: 'completeLesson', itemId: 'lesson-welcome' }), 'permission-denied');
});

test('active membership, all_access and subscription all grant access; expired membership does not', async () => {
  for (const user of [
    { membershipUntil: { toMillis: () => T0 + 1000 } },
    { purchasedCourses: ['all_access'] },
    { subscriptionStatus: 'ACTIVE' },
  ]) {
    const env = setup({ user });
    assert.equal((await env.call({ action: 'get' })).access, 'full');
  }
  const expired = setup({ user: { membershipUntil: { toMillis: () => T0 - 1000 } } });
  assert.equal((await expired.call({ action: 'get' })).access, 'preview');
  // A single-course purchase is NOT an entitlement to this course.
  const other = setup({ user: { purchasedCourses: ['emotion_feelings_course'] } });
  assert.equal((await other.call({ action: 'get' })).access, 'preview');
});

test('item detail is withheld for locked exercises and omits creator-only fields', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await rejects(env.call({ action: 'item', itemId: 'ex-02' }), 'permission-denied');
  const { item } = await env.call({ action: 'item', itemId: 'ex-01' });
  assert.equal(item.id, 'ex-01');
  assert.ok(item.steps.length > 0);
  assert.equal(item.designerNote, undefined);
  assert.ok(item.videos.every((v) => v.outline === undefined && 'videoId' in v));
  await rejects(env.call({ action: 'item', itemId: 'nope' }), 'not-found');
});

// ── Progression ──────────────────────────────────────────────────────────────
test('lessons do not gate exercises; Exercise 1 is open, 2 onward locked', async () => {
  const env = setup({ user: setup().memberUser });
  const snap = await env.call({ action: 'get' });
  const st = Object.fromEntries(snap.items.map((i) => [i.id, i.status]));
  assert.equal(st['lesson-welcome'], 'open');
  assert.equal(st['ex-01'], 'open');
  assert.equal(st['ex-02'], 'locked');
  assert.equal(st['mod-11'], 'locked');
});

test('a round cannot be completed before its time has really passed', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await env.call({ action: 'startRound', itemId: 'ex-01' });
  env.clock.now += 20 * 1000;
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-01' }), 'failed-precondition');
  env.clock.now += 40 * 1000;
  const r = await env.call({ action: 'completeRound', itemId: 'ex-01' });
  assert.equal(r.event.progress, 1);
});

test('cannot complete without starting, or complete a different exercise than the active round', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-01' }), 'failed-precondition');
  await env.call({ action: 'startRound', itemId: 'ex-01' });
  env.clock.now += 600 * 1000;
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-02' }), 'failed-precondition'); // locked + not active
  // the same round cannot be completed twice
  await env.call({ action: 'completeRound', itemId: 'ex-01' });
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-01' }), 'failed-precondition');
});

test('a round left far past its end expires', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await env.call({ action: 'startRound', itemId: 'ex-01' });
  env.clock.now += 60 * 1000 + 16 * 60 * 1000;
  await rejects(env.call({ action: 'completeRound', itemId: 'ex-01' }), 'failed-precondition');
});

test('strict reset sends the in-a-row count to zero and is recorded; 10 in a row unlocks the next exercise', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  for (let i = 0; i < 7; i += 1) await flawless(env, 'ex-01');
  let snap = (await env.call({ action: 'get' }));
  assert.equal(snap.items.find((i) => i.id === 'ex-01').progress.streak, 7);

  await env.call({ action: 'startRound', itemId: 'ex-01' });
  env.clock.now += 5000;
  const reset = await env.call({ action: 'reset', itemId: 'ex-01' });
  assert.equal(reset.event.streakBefore, 7);
  const afterReset = reset.snapshot.items.find((i) => i.id === 'ex-01');
  assert.equal(afterReset.progress.streak, 0);
  assert.equal(afterReset.progress.resets, 1);
  assert.equal(afterReset.progress.best, 7);
  assert.equal(afterReset.status, 'open');

  for (let i = 0; i < 9; i += 1) {
    const r = await flawless(env, 'ex-01');
    assert.equal(r.event.completedItem, false);
    assert.equal(r.snapshot.items.find((x) => x.id === 'ex-02').status, 'locked');
  }
  const last = await flawless(env, 'ex-01');
  assert.equal(last.event.completedItem, true);
  assert.equal(last.event.unlockedId, 'ex-02');
  assert.equal(last.snapshot.items.find((x) => x.id === 'ex-01').status, 'done');
  assert.equal(last.snapshot.items.find((x) => x.id === 'ex-02').status, 'open');
  assert.equal(last.snapshot.items.find((x) => x.id === 'ex-03').status, 'locked');
});

test('a completed exercise stays completed after later resets', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  for (let i = 0; i < 10; i += 1) await flawless(env, 'ex-01');
  await env.call({ action: 'startRound', itemId: 'ex-01' });
  const r = await env.call({ action: 'reset', itemId: 'ex-01' });
  assert.equal(r.snapshot.items.find((x) => x.id === 'ex-01').status, 'done');
  assert.equal(r.snapshot.items.find((x) => x.id === 'ex-02').status, 'open');
});

test('cannot start a locked exercise by calling the API directly', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await rejects(env.call({ action: 'startRound', itemId: 'ex-05' }), 'failed-precondition');
  await rejects(env.call({ action: 'startRound', itemId: 'mod-11' }), 'failed-precondition');
  await rejects(env.call({ action: 'startRound', itemId: 'lesson-welcome' }), 'invalid-argument');
  await rejects(env.call({ action: 'bogus', itemId: 'ex-01' }), 'invalid-argument');
});

test('Exercise 10 needs 3 flawless rounds and graduates into Phase 2; Phase 2 sessions use gentle resets', async () => {
  const env = setup({ user: { purchasedCourses: ['all_access'] } });
  // Walk the whole of Phase 1 through the real server rules.
  for (const it of content.items.filter((i) => i.phase === 'phase1')) {
    for (let n = 0; n < it.roundsRequired; n += 1) await flawless(env, it.id);
  }
  const snap = await env.call({ action: 'get' });
  const st = Object.fromEntries(snap.items.map((i) => [i.id, i.status]));
  assert.equal(st['ex-10'], 'done');
  assert.equal(st['mod-11'], 'open');
  assert.equal(st['mod-12'], 'locked');

  // Gentle reset: recorded, takes nothing away.
  await flawless(env, 'mod-11', 'warmth in the centre of the palms');
  await env.call({ action: 'startRound', itemId: 'mod-11' });
  env.clock.now += 3000;
  const r = await env.call({ action: 'reset', itemId: 'mod-11' });
  const p = r.snapshot.items.find((i) => i.id === 'mod-11').progress;
  assert.equal(p.sessions, 1);
  assert.equal(p.resets, 1);
  assert.equal(r.event.behavior, 'gentle');
  for (let i = 0; i < 9; i += 1) await flawless(env, 'mod-11');
  const done = await env.call({ action: 'get' });
  assert.equal(done.items.find((i) => i.id === 'mod-11').status, 'done');
  assert.equal(done.items.find((i) => i.id === 'mod-12').status, 'open');
  // observation notes are kept in the history
  assert.ok(done.history.some((h) => h.note === 'warmth in the centre of the palms'));
});

test('notes are trimmed and capped', async () => {
  const env = setup({ user: { purchasedCourses: ['all_access'] } });
  env.db.docs.get('users/u1').purchasedCourses = ['all_access'];
  const r = await (async () => { await env.call({ action: 'startRound', itemId: 'ex-01' }); env.clock.now += 60000; return env.call({ action: 'completeRound', itemId: 'ex-01', note: `  ${'x'.repeat(500)}  ` }); })();
  assert.equal(r.event.note.length, engine.NOTE_MAX);
});

test('lessons complete only when acknowledged, and only once', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  let snap = await env.call({ action: 'get' });
  assert.equal(snap.items.find((i) => i.id === 'lesson-welcome').status, 'open');
  const r = await env.call({ action: 'completeLesson', itemId: 'lesson-welcome' });
  assert.equal(r.snapshot.items.find((i) => i.id === 'lesson-welcome').status, 'done');
  await rejects(env.call({ action: 'completeLesson', itemId: 'ex-01' }), 'invalid-argument');
});

test('opening a video is recorded per slot, and only for real slots on unlocked items', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await env.call({ action: 'openVideo', itemId: 'ex-01', slotId: 'explain' });
  const { item } = await env.call({ action: 'item', itemId: 'ex-01' });
  assert.equal(item.videos.find((v) => v.id === 'explain').opened, true);
  assert.equal(item.videos.find((v) => v.id === 'practice').opened, false);
  await rejects(env.call({ action: 'openVideo', itemId: 'ex-01', slotId: 'zzz' }), 'invalid-argument');
  await rejects(env.call({ action: 'openVideo', itemId: 'ex-04', slotId: 'explain' }), 'failed-precondition');
});

test('verified admins can preview every item without being entitled by purchase', async () => {
  const env = setup({ admin: true });
  const snap = await env.call({ action: 'get' });
  assert.equal(snap.access, 'full');
  assert.ok(snap.items.every((i) => i.status === 'open'));
});

test('progress and training days persist across calls and a streak counts consecutive days', async () => {
  const env = setup(); env.db.docs.set('users/u1', env.memberUser);
  await flawless(env, 'ex-01');
  env.clock.now += 24 * 3600 * 1000;
  await flawless(env, 'ex-01');
  env.clock.now += 24 * 3600 * 1000;
  const r = await flawless(env, 'ex-01');
  assert.equal(r.snapshot.summary.streakDays, 3);
  assert.equal(r.snapshot.items.find((i) => i.id === 'ex-01').progress.streak, 3);
  // a missed day breaks the streak
  env.clock.now += 3 * 24 * 3600 * 1000;
  const later = await env.call({ action: 'get' });
  assert.equal(later.summary.streakDays, 0);
  assert.ok(later.history.length > 0);
});

test('the course data is complete and consistent', () => {
  const ids = content.items.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  const ex = content.items.filter((i) => i.kind === 'exercise');
  assert.deepEqual(ex.filter((i) => i.phase === 'phase1').map((i) => i.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(ex.filter((i) => i.phase === 'phase2').map((i) => i.number), [11, 12, 13, 14, 15]);
  for (const i of content.items) {
    assert.ok(i.title && i.objective && Array.isArray(i.videos) && i.videos.length >= 1, i.id);
    assert.ok(['source', 'designed'].includes(i.provenance), i.id);
    assert.ok(i.videos.every((v) => v.id && v.title && 'url' in v), i.id);
  }
  for (const i of ex) {
    for (const f of ['skill', 'whyFollows', 'steps', 'duration', 'resetRule', 'flawless', 'progression', 'difficulties', 'whenLost', 'completion', 'practiceExperience', 'tracking', 'unlocks']) {
      assert.ok(i[f] && (!Array.isArray(i[f]) || i[f].length), `${i.id} missing ${f}`);
    }
    assert.deepEqual(i.videos.map((v) => v.id), ['explain', 'practice'], i.id);
    assert.ok(i.videos.every((v) => v.outline && v.outline.length), `${i.id} video outline`);
    assert.ok(i.roundSeconds > 0 && i.roundsRequired > 0, i.id);
  }
  // every Phase 1 exercise except the final graduation uses the roadmap's 10-in-a-row rule
  assert.ok(ex.filter((i) => i.phase === 'phase1' && i.number < 10).every((i) => i.roundsRequired === 10 && i.requirement === 'streak'));
  assert.ok(ex.filter((i) => i.phase === 'phase2').every((i) => i.evidence && i.evidence.established && i.resetBehavior === 'gentle'));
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
