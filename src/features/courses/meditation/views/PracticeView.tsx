import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { fmtClock, itemById, itemLabel, progressNow, roundLength, roundNoun } from '../helpers';
import { useResults } from '../results';
import { ResultHistory, ResultLog } from './ResultLog';
import { LiveCount } from './LiveCount';
import type { ActionName, ActionResult, HistoryEvent, ItemDetail, Snapshot } from '../types';

interface Props {
  snap: Snapshot;
  clockOffset: number;
  itemId: string;
  loadItem: (id: string) => Promise<ItemDetail>;
  run: (a: ActionName, p?: { itemId?: string; slotId?: string; note?: string }) => Promise<ActionResult>;
  go: { exercise: (id: string) => void; roadmap: () => void; practice: (id: string) => void };
}

type Stage = 'ready' | 'running' | 'finished' | 'reset' | 'result';

/** A soft, short bell so eyes-closed practice has a clear end. */
function bell() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = 528;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.6);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 2.7);
    setTimeout(() => void ctx.close(), 3000);
  } catch { /* sound is optional */ }
  try { navigator.vibrate?.([180, 90, 180]); } catch { /* optional */ }
}

export function PracticeView({ snap, clockOffset, itemId, loadItem, run, go }: Props) {
  const it = itemById(snap, itemId);
  const resumed = snap.active && snap.active.itemId === itemId ? snap.active.startedAt : null;
  const [stage, setStage] = useState<Stage>(() => {
    if (resumed == null) return 'ready';
    const elapsed = (Date.now() + clockOffset - resumed) / 1000;
    // A session ends by the clock; a count (Exercises 1-3) ends when the person reaches the end.
    return it?.roundKind !== 'count' && it?.roundSeconds && elapsed >= it.roundSeconds ? 'finished' : 'running';
  });
  const [startedAt, setStartedAt] = useState<number | null>(resumed);
  const [left, setLeft] = useState(it?.roundSeconds ?? 0);
  const [elapsed, setElapsed] = useState(0);
  // Counting exercises are done inside a 10-minute app session; this is informational.
  const [sessionStart, setSessionStart] = useState<number | null>(null);
  const [sessionNow, setSessionNow] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [event, setEvent] = useState<HistoryEvent | null>(null);
  const [detail, setDetail] = useState<ItemDetail | null>(null);
  const { results, save, signedIn } = useResults();
  const [saved, setSaved] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const offsetRef = useRef(clockOffset);
  useEffect(() => { offsetRef.current = clockOffset; }, [clockOffset]);

  useEffect(() => { loadItem(itemId).then(setDetail).catch(() => undefined); }, [itemId, loadItem]);

  // Countdown, anchored to the server's start time and clock.
  const total = it?.roundSeconds ?? 0;
  useEffect(() => {
    if (stage !== 'running' || startedAt == null || !total) return;
    const tick = () => {
      const el = (Date.now() + offsetRef.current - startedAt) / 1000;
      setElapsed(el);
      setSessionNow(Date.now());
      if (it?.roundKind === 'count') return; // ends when the person reaches the end of the count
      const remaining = total - el;
      setLeft(remaining);
      if (remaining <= 0) { setStage('finished'); bell(); }
    };
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [stage, startedAt, total, it?.roundKind]);

  // Keep the screen awake while practising, where the browser allows it.
  useEffect(() => {
    if (stage !== 'running') return;
    let lock: { release: () => Promise<void> } | null = null;
    (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } })
      .wakeLock?.request('screen').then((l) => { lock = l; }).catch(() => undefined);
    return () => { void lock?.release().catch(() => undefined); };
  }, [stage]);

  const call = useCallback(async (action: ActionName, extra: { note?: string } = {}) => {
    setBusy(true); setErr(null);
    try { return await run(action, { itemId, ...extra }); }
    catch (e) { setErr((e as { message: string }).message); return null; }
    finally { setBusy(false); }
  }, [run, itemId]);

  if (!it || it.kind !== 'exercise' || !it.roundSeconds || !it.roundsRequired) return null;
  const strict = it.resetBehavior !== 'gentle';
  const need = it.roundsRequired;
  const now = progressNow(it);
  const unit = roundNoun(it);
  const isCount = it.roundKind === 'count';
  const sessionTotal = it.sessionSeconds || 600;
  const sessionLeft = sessionStart ? Math.max(0, sessionTotal - (sessionNow - sessionStart) / 1000) : sessionTotal;
  const nextItem = event?.unlockedId ? itemById(snap, event.unlockedId) : undefined;

  const begin = async () => {
    setSaved(null);
    const res = await call('startRound');
    if (res?.snapshot.active) {
      setStartedAt(res.snapshot.active.startedAt);
      setLeft(it.roundSeconds!);
      setElapsed(0);
      if (isCount && !sessionStart) { setSessionStart(Date.now()); setSessionNow(Date.now()); }
      setStage('running');
    }
  };
  const doReset = async () => {
    const res = await call('reset');
    if (res) { setEvent(res.event); setStage('reset'); setNote(''); }
  };
  const doComplete = async () => {
    const res = await call('completeRound', { note });
    if (res) { setEvent(res.event); setStage('result'); setNote(''); }
  };

  const unlocked = snap.items.filter((i) => i.kind === 'exercise' && !i.comingSoon && (i.status === 'open' || i.status === 'done'));
  const leaveLive = (last: HistoryEvent | null) => {
    setLive(false); setErr(null); setEvent(last);
    setStage(last?.type === 'round' ? 'result' : last?.type === 'reset' ? 'reset' : 'ready');
  };

  if (live && isCount) {
    return (
      <div className="mc-appear mc-practice">
        <LiveCount snap={snap} it={it} clockOffset={clockOffset} run={run} onExit={leaveLive} />
      </div>
    );
  }

  const progress = Math.min(1, Math.max(0, isCount ? elapsed / total : 1 - left / total));
  const R = 150; const C = 2 * Math.PI * R;
  const label = isCount ? 'Time counting' : `Session length ${roundLength(total)}`;
  const ready2flawless = !isCount || elapsed >= total;

  return (
    <div className="mc-appear mc-practice">
      <div className="mc-practice__top">
        <div style={{ textAlign: 'left' }}>
          <span className="mc-kicker">{itemLabel(it)}</span>
          <p className="mc-h3" style={{ marginTop: 2 }}>{it.title}</p>
        </div>
        <button className="mc-btn mc-btn--ghost mc-btn--sm" onClick={() => go.exercise(itemId)} aria-label="Close practice and return to the exercise"><X size={16} aria-hidden="true" /> Close</button>
      </div>

      {/* Progress toward the unlock — always visible */}
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div className="mc-dots" style={{ justifyContent: 'center', margin: '0 0 6px' }} role="progressbar" aria-valuemin={0} aria-valuemax={need} aria-valuenow={now} aria-label={`${now} of ${need} ${unit}`}>
          {Array.from({ length: need }).map((_, i) => <i key={i} data-on={i < now ? '1' : '0'} />)}
        </div>
        <p className="mc-small" aria-live="polite">{it.status === 'done' ? `Completed · practising for fun (${now} / ${need})` : `${now} / ${need} ${unit}${it.requirement === 'streak' ? ' in a row' : ''}`}</p>
      </div>

      {(stage === 'ready' || stage === 'running' || stage === 'finished') && (
        <div className="mc-timer" role="timer" aria-label={label}>
          <svg viewBox="0 0 340 340" aria-hidden="true">
            <circle cx="170" cy="170" r={R} fill="none" stroke="rgba(176,166,255,0.14)" strokeWidth="6" />
            <circle cx="170" cy="170" r={R} fill="none" stroke="#b9acff" strokeWidth="6" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - (stage === 'ready' ? 0 : progress))} style={{ transition: 'stroke-dashoffset 0.3s linear' }} />
          </svg>
          {stage === 'running' && <div className="mc-timer__breath" aria-hidden="true" />}
          <div style={{ position: 'relative' }}>
            <div className="mc-timer__time">{fmtClock(isCount ? (stage === 'ready' ? 0 : elapsed) : (stage === 'ready' ? total : Math.max(0, left)))}</div>
            <span className="mc-timer__sub">{isCount ? (stage === 'ready' ? 'Count from 100' : 'Counting') : stage === 'ready' ? roundLength(total) + ' session' : stage === 'running' ? 'Stay with it' : 'Time'}</span>
          </div>
        </div>
      )}

      {err && <div className="mc-error" role="alert" style={{ width: '100%', maxWidth: 440 }}>{err}</div>}

      {stage === 'ready' && (
        <>
          {unlocked.length > 1 && (
            <div className="mc-note" style={{ maxWidth: 520 }}>
              <label htmlFor="mc-pick">Practising</label>
              <select id="mc-pick" className="mc-res__input" style={{ width: '100%' }} value={itemId} onChange={(e) => go.practice(e.target.value)}>
                {unlocked.map((i) => <option key={i.id} value={i.id}>{itemLabel(i)}: {i.title}</option>)}
              </select>
            </div>
          )}
          {detail?.preparation && detail.preparation.length > 0 && (
            <div className="mc-panel" style={{ width: '100%', maxWidth: 520, textAlign: 'left', padding: 18 }}>
              <span className="mc-kicker">Before you start</span>
              <ol className="mc-steps" style={{ marginTop: 12, gap: 12 }}>{detail.preparation.map((s, i) => <li key={i} style={{ fontSize: '0.98rem' }}><span>{s}</span></li>)}</ol>
            </div>
          )}
          <p className="mc-practice__msg">
            {isCount
              ? 'Count backwards in your mind. If a stray thought intrudes, or you skip a number, tap Reset and start again. No judgement: noticing is the training.'
              : strict
                ? 'Hold the practice for the whole session. If a stray thought pulls you away, tap Reset. No judgement: noticing is the training.'
                : 'Observe with an open mind. If your attention leaves, end the session without counting it, and begin again when ready.'}
          </p>
          <div className="mc-practice__actions">
            {isCount && <button className="mc-btn mc-btn--block" onClick={() => { setSaved(null); setLive(true); }} disabled={busy}>Live session: the app counts with me</button>}
            <button className={isCount ? 'mc-btn mc-btn--ghost mc-btn--block' : 'mc-btn mc-btn--block'} onClick={begin} disabled={busy}>{isCount ? 'Begin the count' : `Begin ${Math.round(total / 60)}-minute session`}</button>
          </div>
          <ResultHistory item={it} results={results} />
          {detail?.steps && (
            <details className="mc-acc" style={{ width: '100%', maxWidth: 520, textAlign: 'left' }}>
              <summary>Read the steps first</summary>
              <div className="mc-acc__body"><ol className="mc-steps" style={{ marginTop: 0 }}>{detail.steps.map((s, i) => <li key={i}><span>{s}</span></li>)}</ol></div>
            </details>
          )}
        </>
      )}

      {stage === 'running' && (
        <>
          <p className="mc-practice__msg" aria-live="off">
            {isCount ? 'Count backwards in your mind. When you reach the end with no slip, tap the button below.' : 'Breathe, and keep your attention on the practice.'}
          </p>
          {isCount && sessionStart && (
            <p className="mc-small" role="status">
              {sessionLeft > 0 ? `Session: ${fmtClock(sessionLeft)} left of ${fmtClock(sessionTotal)}` : 'Session time complete. Finish this count, or stop here.'}
            </p>
          )}
          <div className="mc-practice__actions">
            {isCount && (
              <button className="mc-btn mc-btn--block" onClick={doComplete} disabled={busy || !ready2flawless}>
                <Check size={18} aria-hidden="true" /> {ready2flawless ? 'I reached the end — flawless round' : `Available after ${total}s`}
              </button>
            )}
            <button className="mc-btn mc-btn--ghost mc-btn--block" onClick={doReset} disabled={busy}>
              <RotateCcw size={18} aria-hidden="true" /> {strict ? 'A thought arrived — Reset' : 'My attention left — end session'}
            </button>
          </div>
        </>
      )}

      {stage === 'finished' && (
        <>
          <p className="mc-practice__msg" role="status">
            {strict ? 'Time. Did your attention stay with the practice for the whole session?' : 'Time. Well done for staying with it.'}
          </p>
          {!strict && (
            <div className="mc-note">
              <label htmlFor="mc-note">What did you notice? Be honest, and “nothing” is a valid answer. (Optional)</label>
              <textarea id="mc-note" maxLength={280} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
          )}
          <div className="mc-practice__actions">
            <button className="mc-btn mc-btn--block" onClick={doComplete} disabled={busy}>
              <Check size={18} aria-hidden="true" /> {strict ? 'Flawless — count this session' : 'Complete session'}
            </button>
            <button className="mc-btn mc-btn--ghost mc-btn--block" onClick={doReset} disabled={busy}>
              <RotateCcw size={18} aria-hidden="true" /> {strict ? 'A thought intruded — Reset' : 'My attention left — don’t count it'}
            </button>
          </div>
        </>
      )}

      {stage === 'reset' && (
        <>
          <div className="mc-toast" role="status" style={{ maxWidth: 460 }}>
            {strict ? (
              <>That was a stray thought, and you noticed it. That <em>is</em> the skill. Your count returns to 0{event?.streakBefore ? `, and your best of ${Math.max(event.streakBefore, it.progress?.best ?? 0)} stays on record` : ''}. {isCount ? 'Go back to 100 and begin again.' : 'Take one slow breath, then begin again.'}</>
            ) : (
              <>That session is not counted, and nothing you have earned is lost. Take a slow breath and begin again when you are ready.</>
            )}
          </div>
          <div className="mc-practice__actions">
            <ResultLog item={it} results={results} save={save} signedIn={signedIn} onSaved={setSaved} />
            <button className="mc-btn mc-btn--block" onClick={() => { setStage('ready'); setErr(null); }}>Begin again</button>
            <button className="mc-btn mc-btn--ghost mc-btn--block" onClick={() => go.exercise(itemId)}>Finish for today</button>
          </div>
        </>
      )}

      {stage === 'result' && (
        <>
          {event?.completedItem ? (
            <div className="mc-achieve" role="status">
              <span className="mc-kicker mc-kicker--champ">Completed</span>
              <h2 className="mc-h2">{itemLabel(it)} complete</h2>
              <p className="mc-p">
                {strict ? `${need} ${unit} in a row, earned honestly.` : `${need} sessions completed.`}
                {nextItem ? ` ${itemLabel(nextItem)} is now open: ${nextItem.title}.` : ' This is the last step currently in the course.'}
                {saved ? ` Today's result is saved: ${saved}.` : ''}
              </p>
              <div style={{ marginTop: 18, display: 'grid', justifyItems: 'center' }}><ResultLog item={it} results={results} save={save} signedIn={signedIn} onSaved={setSaved} /></div>
              <div className="mc-practice__actions" style={{ marginTop: 20, maxWidth: 'none' }}>
                {nextItem && <button className="mc-btn mc-btn--block" onClick={() => go.exercise(nextItem.id)}>Continue to {itemLabel(nextItem)} <ArrowRight size={18} aria-hidden="true" /></button>}
                <button className="mc-btn mc-btn--ghost mc-btn--block" onClick={go.roadmap}>See the roadmap</button>
              </div>
            </div>
          ) : (
            <>
              <div className="mc-toast" role="status" style={{ maxWidth: 460 }}>
                {strict ? (isCount ? 'Round counted.' : 'Session counted.') : 'Session recorded.'} <strong>{now} / {need}</strong> {unit}{strict ? ' in a row' : ''}.{' '}
                {need - now > 0 ? `${need - now} more to go.` : ''}
                {saved ? ` Today's result saved: ${saved}.` : ''}
              </div>
              <ResultLog item={it} results={results} save={save} signedIn={signedIn} onSaved={setSaved} />
              <ResultHistory item={it} results={results} />
              <div className="mc-practice__actions">
                <button className="mc-btn mc-btn--block" onClick={() => { setStage('ready'); setErr(null); }}>{isCount ? 'Count again from 100' : 'Another session'}</button>
                <button className="mc-btn mc-btn--ghost mc-btn--block" onClick={() => go.exercise(itemId)}>Done for today</button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
