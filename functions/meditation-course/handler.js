// Callable behind the Meditation Course. ONE entry point, `meditationCourse`,
// switched on `data.action`:
//
//   get            course outline + your progress (preview-only if not a member)
//   item           the full detail of one exercise (members, and only once unlocked)
//   enroll | startRound | completeRound | reset | openVideo | completeLesson
//                  progress actions, validated by ./engine.js
//
// Why a server function: the exercise detail and progress rules must not depend on
// anything the browser says. Entitlement is read from the user's own profile here
// (purchasedCourses / subscriptionStatus / membershipUntil — the same fields the
// app's isPremiumUser uses), progress is only ever written by this function, and
// Firestore rules deny client writes to the course's data.

const content = require('./content');
const engine = require('./engine');

const ACTIONS = new Set(['enroll', 'startRound', 'completeRound', 'reset', 'openVideo', 'completeLesson']);
const HISTORY_LIMIT = 20;

/** Accepts a bare 11-char id or any common YouTube URL; returns the id or null. */
function toVideoId(url) {
  if (!url || typeof url !== 'string') return null;
  const s = url.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('/')[0] || null;
    if (u.hostname.includes('youtube.com')) {
      if (u.searchParams.get('v')) return u.searchParams.get('v');
      const m = u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/);
      if (m) return m[1];
    }
  } catch { /* not a URL */ }
  return null;
}

const millis = (t) => (t && typeof t.toMillis === 'function' ? t.toMillis() : t ? new Date(t).getTime() : 0);

// Accounts that see the course exactly as a paying member does, even if they are
// admins elsewhere, so the step-by-step unlocking can be tested. Remove an address
// to give it back the admin view.
const PAID_TEST_EMAILS = ['simkatyal1@gmail.com'];

function createMeditationCourseHandler({ db, HttpsError, isAdminRequest, nowFn = () => Date.now() }) {
  /** Same fields the client's isPremiumUser reads, plus verified admins. */
  function entitlement(request, userData) {
    const token = (request.auth && request.auth.token) || {};
    if (token.email_verified === true && PAID_TEST_EMAILS.includes(String(token.email || '').toLowerCase())) {
      return { entitled: true, admin: false };
    }
    if (isAdminRequest(request)) return { entitled: true, admin: true };
    const u = userData || {};
    const courses = Array.isArray(u.purchasedCourses) ? u.purchasedCourses : [];
    const entitled =
      courses.includes('all_access') ||
      courses.includes('meditation_course') ||
      u.subscriptionStatus === 'ACTIVE' ||
      millis(u.membershipUntil) > nowFn();
    return { entitled, admin: false };
  }

  function summaryItem(it, status, state, full) {
    const base = {
      id: it.id, kind: it.kind, phase: it.phase, number: it.number, label: it.label || null, title: it.title,
      objective: it.objective, provenance: it.provenance, comingSoon: !!it.comingSoon,
    };
    if (!full) return { ...base, status: it.comingSoon ? 'soon' : 'locked' };
    const p = state.ex[it.id] || {};
    return {
      ...base,
      status,
      // For count rounds this is the minimum time a round can take; for sessions, the full length.
      roundSeconds: it.minRoundSeconds || it.roundSeconds || null,
      roundKind: it.roundKind || null,
      roundUnit: it.roundUnit || null,
      sessionSeconds: it.sessionSeconds || null,
      relatedExercise: it.relatedExercise || null,
      episode: it.episode || null,
      roundsRequired: it.roundsRequired || null,
      requirement: it.requirement || null,
      resetBehavior: it.resetBehavior || null,
      duration: it.duration || null,
      progress: {
        streak: p.streak || 0, best: p.best || 0, rounds: p.rounds || 0, resets: p.resets || 0,
        attempts: p.attempts || 0, sessions: p.sessions || 0, done: !!p.done, doneAt: p.doneAt || null,
      },
      hasVideo: (it.videos || []).some((v) => !!toVideoId(v.url)),
    };
  }

  function snapshot({ state, full, admin, tz, history }) {
    const now = nowFn();
    const status = engine.statusMap(content, state, admin);
    const c = content.course;
    return {
      access: full ? 'full' : 'preview',
      course: {
        id: c.id, title: c.title, subtitle: c.subtitle, intro: c.intro, philosophy: c.philosophy,
        whatItIs: c.whatItIs, duration: c.duration, learn: c.learn, expectations: c.expectations,
        system: c.system, evidenceNote: c.evidenceNote, reset: c.reset,
      },
      phases: content.phases,
      items: content.items.map((it) => summaryItem(it, status[it.id], state, full)),
      summary: full ? engine.summarize(content, state, admin, now, tz) : null,
      active: full ? state.active : null,
      enrolled: full ? !!state.enrolledAt : false,
      history: full ? history || [] : [],
      serverNow: now,
    };
  }

  /** One exercise's full detail. Creator-only fields never leave the server. */
  function detailOf(it, state, admin) {
    const out = { ...it };
    delete out.designerNote;
    delete out.sourceTab; // which tab of the source document it came from: for the team, not students
    out.roundSeconds = it.minRoundSeconds || it.roundSeconds || undefined;
    out.videos = (it.videos || []).map((v) => ({
      id: v.id, title: v.title, videoId: toVideoId(v.url), durationHint: v.durationHint || null,
      opened: !!(state.ex[it.id] && state.ex[it.id].videos && state.ex[it.id].videos[v.id]),
    }));
    return out;
  }

  const cleanTz = (tz) => (typeof tz === 'string' && tz.length <= 64 ? tz : 'UTC');

  return async function meditationCourse(request) {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Please sign in to open the course.');
    const data = request.data || {};
    const action = data.action;
    const uid = request.auth.uid;
    const tz = cleanTz(data.tz);

    const userRef = db.collection('users').doc(uid);
    const stateRef = userRef.collection('meditationCourse').doc('state');
    const eventsRef = stateRef.collection('events');

    const userSnap = await userRef.get();
    const { entitled, admin } = entitlement(request, userSnap.exists ? userSnap.data() : {});

    try {
      if (action === 'get') {
        if (!entitled) return snapshot({ state: engine.emptyState(), full: false, admin: false, tz });
        const stateSnap = await stateRef.get();
        const state = { ...engine.emptyState(), ...(stateSnap.exists ? stateSnap.data() : {}) };
        const evSnap = await eventsRef.orderBy('at', 'desc').limit(HISTORY_LIMIT).get();
        const history = evSnap.docs.map((d) => d.data());
        return snapshot({ state, full: true, admin, tz, history });
      }

      // Everything below is for members only.
      if (!entitled) throw new HttpsError('permission-denied', 'The Meditation Course is part of Mind Gym membership.');

      if (action === 'item') {
        const it = engine.findItem(content, data.itemId);
        if (!it) throw new HttpsError('not-found', 'Unknown item.');
        const stateSnap = await stateRef.get();
        const state = { ...engine.emptyState(), ...(stateSnap.exists ? stateSnap.data() : {}) };
        if (engine.statusMap(content, state, admin)[it.id] === 'locked') {
          throw new HttpsError('permission-denied', 'This exercise is still locked. Complete the previous exercise first.');
        }
        return { item: detailOf(it, state, admin) };
      }

      if (!ACTIONS.has(action)) throw new HttpsError('invalid-argument', 'Unknown action.');

      const result = await db.runTransaction(async (tx) => {
        const stateSnap = await tx.get(stateRef);
        const prev = { ...engine.emptyState(), ...(stateSnap.exists ? stateSnap.data() : {}) };
        const now = nowFn();
        const { state, event } = engine.applyAction(content, prev, { ...data, action }, { now, tz, bypass: admin });
        const summary = engine.summarize(content, state, admin, now, tz);
        tx.set(stateRef, { ...state, summary, updatedAt: now });
        if (event) tx.set(eventsRef.doc(), event);
        return { state, event };
      });

      const evSnap = await eventsRef.orderBy('at', 'desc').limit(HISTORY_LIMIT).get();
      return {
        event: result.event,
        snapshot: snapshot({ state: result.state, full: true, admin, tz, history: evSnap.docs.map((d) => d.data()) }),
      };
    } catch (e) {
      if (e instanceof engine.EngineError) throw new HttpsError(e.code, e.message, e.details);
      throw e;
    }
  };
}

module.exports = { createMeditationCourseHandler, toVideoId };
