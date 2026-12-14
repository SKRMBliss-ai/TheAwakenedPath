import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Wind, X } from 'lucide-react';
import { fmtClock, itemById, itemLabel, progressNow, roundLength, roundNoun } from '../helpers';
import { useResults } from '../results';
import { ResultLog } from './ResultLog';
import { LiveCount } from './LiveCount';
import { Relax } from './Relax';
import { Lotus } from '../components/Lotus';
import { Guide } from '../components/Guide';
import { Soundscape } from '../components/Soundscape';
import { cue, unlockAudio } from '../cues';
import type { ActionName, ActionResult, HistoryEvent, ItemDetail, Snapshot } from '../types';

interface Props {
  snap: Snapshot;
  clockOffset: number;
  itemId: string;
  loadItem: (id: string) => Promise<ItemDetail>;
  run: (a: ActionName, p?: { itemId?: string; slotId?: string; note?: string }) => Promise<ActionResult>;
  go: { home: () => void; journal: () => void };
}

type Stage = 'prepare' | 'relax' | 'running' | 'finished' | 'reset' | 'result';

export function PracticeView({ snap, clockOffset, itemId, loadItem, run, go }: Props) {
  const it = itemById(snap, itemId);
  const resumed = snap.active && snap.active.itemId === itemId ? snap.active.startedAt : null;
  const [stage, setStage] = useState<Stage>(() => {
    if (resumed == null) return 'prepare';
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
  const [aloud, setAloud] = useState(true);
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
      if (remaining <= 0) { setStage('finished'); cue('end'); }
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
    if (res) { cue('reset'); setEvent(res.event); setStage('reset'); setNote(''); }
  };
  const doComplete = async () => {
    const res = await call('completeRound', { note });
    if (res) { cue('good'); setEvent(res.event); setStage('result'); setNote(''); }
  };

  /** Straight into the practice, with the app counting along on countdown levels if chosen. */
  const start = () => {
    unlockAudio(); setErr(null); setSaved(null);
    if (isCount && aloud) { setLive(true); return; }
    setStage('prepare');
    void begin();
  };
  const leaveLive = (last: HistoryEvent | null) => {
    setLive(false); setErr(null); setEvent(last);
    setStage(last?.type === 'round' ? 'result' : last?.type === 'reset' ? 'reset' : 'prepare');
  };

  if (live && isCount) {
    return (
      <div className="mc-appear mc-practice">
        <Soundscape />
        <LiveCount snap={snap} it={it} clockOffset={clockOffset} run={run} onExit={leaveLive} />
      </div>
    );
  }

  const progress = Math.min(1, Math.max(0, isCount ? elapsed / total : 1 - left / total));
  const R = 150; const C = 2 * Math.PI * R;
  const extra = detail?.preparation && detail.preparation.length > 3 ? detail.preparation[0] : null;
  const label = isCount ? 'Time counting' : `Session length ${roundLength(total)}`;
  const ready2flawless = !isCount || elapsed >= total;

  return (
    <div className="mc-appear mc-practice">
      <div className="mc-practice__top">
        <div style={{ textAlign: 'left' }}>
          <span className="mc-kicker">{itemLabel(it)}</span>
          <p className="mc-h3" style={{ marginTop: 2 }}>{it.title}</p>
        </div>
        <button className="mc-btn mc-btn--ghost mc-btn--sm" onClick={go.home} aria-label="Close practice and return home"><X size={16} aria-hidden="true" /> Close</button>
      </div>

      {/* Progress toward the unlock — always visible */}
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div className="mc-dots" style={{ justifyContent: 'center', margin: '0 0 6px' }} role="progressbar" aria-valuemin={0} aria-valuemax={need} aria-valuenow={now} aria-label={`${now} of ${need} ${unit}`}>
          {Array.from({ length: need }).map((_, i) => <i key={i} data-on={i < now ? '1' : '0'} />)}
        </div>
        <p className="mc-small" aria-live="polite">{it.status === 'done' ? `Completed · practising for fun (${now} / ${need})` : `${now} / ${need} ${unit}${it.requirement === 'streak' ? ' in a row' : ''}`}</p>
      </div>

      {(stage === 'running' || stage === 'finished') && (
        <div className="mc-timer" role="timer" aria-label={label}>
          <svg viewBox="0 0 340 340" aria-hidden="true">
            <circle cx="170" cy="170" r={R} fill="none" stroke="rgba(224, 172, 85,0.14)" strokeWidth="6" />
            <circle cx="170" cy="170" r={R} fill="none" stroke="#e0ac55" strokeWidth="6" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - progress)} style={{ transition: 'stroke-dashoffset 0.3s linear' }} />
          </svg>
          {stage === 'running' && <div className="mc-timer__breath" aria-hidden="true" />}
          <div style={{ position: 'relative' }}>
            <div className="mc-timer__time">{fmtClock(isCount ? elapsed : Math.max(0, left))}</div>
            <span className="mc-timer__sub">{isCount ? 'Counting' : stage === 'running' ? 'Stay with it' : 'Time'}</span>
          </div>
        </div>
      )}

      {(stage === 'prepare' || stage === 'relax' || stage === 'running') && <Soundscape />}
      {stage === 'prepare' && detail && (
        <Guide id={`prepare-${itemId}`} text={`${itemLabel(it)}, ${it.title}. ${detail.objective} First, get ready. Sit upright on a firm chair in a quiet place, hands face down on your knees. Then tap Breathe and relax. ${strict ? `If your attention slips, tap Reset. Ten clean ${isCount ? 'rounds' : 'sessions'} in a row open the next level.` : ''}`} />
      )}
      {stage === 'running' && (
        <Guide id={`running-${itemId}`} text={isCount ? 'Begin your count now. When you reach the end without a slip, tap the button. If a thought pulls you away, tap the large Reset button and start again.' : 'Your session has begun. Stay with the practice. If your attention wanders, tap Reset. A bell will tell you when the time is over.'} />
      )}
      {stage === 'finished' && <Guide id={`finished-${itemId}`} text="Time is up. Be honest with yourself. If your attention stayed the whole way, count this session. If not, tap the other button. There is no failure here." />}
      {stage === 'reset' && <Guide id="reset" text="Noticing the thought is the skill. Take one slow breath, then tap Begin again. You can also record how far you got." />}
      {stage === 'result' && <Guide id="result" text="Well done. One more petal is open. Record how far you got, then close with one quiet breath of gratitude." />}

      {err && <div className="mc-error" role="alert" style={{ width: '100%', maxWidth: 440 }}>{err}</div>}

      {stage === 'prepare' && (
        <>
          <h2 className="mc-h2">Get ready</h2>
          <ul className="mc-check">
            {extra && <li><Check size={18} aria-hidden="true" /> {extra}</li>}
            <li><Check size={18} aria-hidden="true" /> A quiet, private spot. Incense if it helps you settle.</li>
            <li><Check size={18} aria-hidden="true" /> A firm chair. Sit upright, without leaning back.</li>
            <li><Check size={18} aria-hidden="true" /> Hands face down on your knees. Eyes closed.</li>
          </ul>
          {isCount && (
            <label className="mc-res__check"><input type="checkbox" checked={aloud} onChange={(e) => setAloud(e.target.checked)} /> Count with me, with a soft bell</label>
          )}
          <div className="mc-practice__actions">
            <button className="mc-btn mc-btn--block mc-btn--xl" onClick={() => { unlockAudio(); setErr(null); setStage('relax'); }} disabled={busy}><Wind size={20} aria-hidden="true" /> Breathe and relax</button>
            <button className="mc-btn mc-btn--ghost mc-btn--block" onClick={start} disabled={busy}>Skip, start now</button>
          </div>
          {detail?.steps && (
            <details className="mc-acc" style={{ width: '100%', maxWidth: 440, textAlign: 'left' }}>
              <summary>What do I do in this level?</summary>
              <div className="mc-acc__body"><ol className="mc-steps" style={{ marginTop: 0 }}>{detail.steps.map((s, i) => <li key={i}><span>{s}</span></li>)}</ol></div>
            </details>
          )}
        </>
      )}

      {stage === 'relax' && <Relax onDone={start} />}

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
            <button className="mc-btn mc-btn--block mc-btn--reset" onClick={doReset} disabled={busy}>
              <RotateCcw size={26} aria-hidden="true" /> {strict ? 'Reset' : 'End session'}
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
            <button className="mc-btn mc-btn--block mc-btn--xl" onClick={start} disabled={busy}>Begin again</button>
            <button className="mc-btn mc-btn--ghost mc-btn--block" onClick={go.home}>Finish for today</button>
          </div>
          <ResultLog item={it} results={results} save={save} signedIn={signedIn} onSaved={setSaved} />
        </>
      )}

      {stage === 'result' && (
        <>
          {event?.completedItem ? (
            <div className="mc-achieve" role="status">
              <Lotus done={need} total={need} label={`${itemLabel(it)} complete`} />
              <span className="mc-kicker mc-kicker--champ">Completed</span>
              <h2 className="mc-h2">{itemLabel(it)} complete</h2>
              <p className="mc-p">
                {strict ? `${need} ${unit} in a row, earned honestly.` : `${need} sessions completed.`}
                {nextItem ? ` ${itemLabel(nextItem)} is now open: ${nextItem.title}.` : ' This is the last step currently in the course.'}
                {saved ? ` Today's result is saved: ${saved}.` : ''}
              </p>
              <div style={{ marginTop: 18, display: 'grid', justifyItems: 'center' }}><ResultLog item={it} results={results} save={save} signedIn={signedIn} onSaved={setSaved} /></div>
              <div className="mc-practice__actions" style={{ marginTop: 20, maxWidth: 'none' }}>
                {nextItem && <button className="mc-btn mc-btn--block" onClick={() => go.home()}>Go to {itemLabel(nextItem)} <ArrowRight size={18} aria-hidden="true" /></button>}
                <button className="mc-btn mc-btn--ghost mc-btn--block" onClick={go.home}>See your path</button>
              </div>
            </div>
          ) : (
            <>
              {strict && <Lotus done={now} total={need} label={`${now} of ${need} ${unit} in a row`} />}
              <div className="mc-toast" role="status" style={{ maxWidth: 460 }}>
                {strict ? (isCount ? 'Round counted.' : 'Session counted.') : 'Session recorded.'} <strong>{now} / {need}</strong> {unit}{strict ? ' in a row' : ''}.{' '}
                {need - now > 0 ? `${need - now} more to go.` : ''}
                {saved ? ` Today's result saved: ${saved}.` : ''}
              </div>
              <ResultLog item={it} results={results} save={save} signedIn={signedIn} onSaved={setSaved} />
              <p className="mc-small">Close with one quiet breath of gratitude.</p>
              <button type="button" className="mc-link" onClick={go.journal}>Stay a moment: write in your journal</button>
              <div className="mc-practice__actions">
                <button className="mc-btn mc-btn--block" onClick={start} disabled={busy}>{isCount ? 'Count again from 100' : 'Another session'}</button>
                <button className="mc-btn mc-btn--ghost mc-btn--block" onClick={go.home}>Done for today</button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
