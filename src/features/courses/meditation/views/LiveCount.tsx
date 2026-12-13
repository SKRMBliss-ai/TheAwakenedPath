import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import { progressNow } from '../helpers';
import { cue } from '../cues';
import type { ActionName, ActionResult, HistoryEvent, ItemSummary, Snapshot } from '../types';

// Live guided counting for Exercises 1 to 3: the app counts down at a steady pace
// (on screen, and aloud with the browser's own voice, which is free) and stops a few
// numbers before the end. You carry on silently, then answer: clean, or a thought came.
// Every round still goes through the same server actions as the plain timer
// (startRound / completeRound / reset), so unlocks are exactly as honest as before.

const START = 100;
const STOP_AT = 5;
const TEMPOS = [{ label: 'Slow', ms: 1500 }, { label: 'Steady', ms: 1000 }, { label: 'Brisk', ms: 750 }];

/** Exercise 1 counts by 1s, Exercise 2 by 2s, Exercise 3 by 3s. */
export const stepOf = (it: Pick<ItemSummary, 'number'>) => Math.min(3, Math.max(1, it.number ?? 1));

type Phase = 'counting' | 'waiting' | 'between';

function speak(text: string, on: boolean) {
  if (!on) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95; u.volume = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch { /* the voice is optional */ }
}

export function LiveCount({ snap, it, clockOffset, run, onExit }: {
  snap: Snapshot;
  it: ItemSummary;
  clockOffset: number;
  run: (a: ActionName, p?: { itemId?: string }) => Promise<ActionResult>;
  /** Leave live mode. Gets the last event so the screen can show the result log or the unlock. */
  onExit: (last: HistoryEvent | null) => void;
}) {
  const step = stepOf(it);
  const [phase, setPhase] = useState<Phase>('counting');
  const [n, setN] = useState(START);
  const [round, setRound] = useState(1);
  const [voice, setVoice] = useState(true);
  const [tempo, setTempo] = useState(1);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [wait, setWait] = useState(0);
  const lastEvent = useRef<HistoryEvent | null>(null);
  const startedAt = useRef<number | null>(null);
  const voiceRef = useRef(voice);
  useEffect(() => { voiceRef.current = voice; }, [voice]);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; try { window.speechSynthesis.cancel(); } catch { /* ok */ } }; }, []);

  const call = useCallback(async (a: ActionName) => {
    setBusy(true); setErr(null);
    try { return await run(a, { itemId: it.id }); }
    catch (e) { setErr((e as { message: string }).message); return null; }
    finally { if (alive.current) setBusy(false); }
  }, [run, it.id]);

  const beginRound = useCallback(async () => {
    const res = await call('startRound');
    if (!res || !alive.current) return;
    startedAt.current = res.snapshot.active?.startedAt ?? null;
    setN(START); setMsg(null); setPhase('counting'); setStarted(true);
    speak(String(START), voiceRef.current);
  }, [call]);

  // Start round 1 as soon as live mode opens.
  useEffect(() => { void beginRound(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  // The count itself: one number per tick, stopping at STOP_AT.
  useEffect(() => {
    if (phase !== 'counting' || !started) return;
    const t = setTimeout(() => {
      const next = n - step;
      if (next < STOP_AT) {
        setPhase('waiting'); speak('Carry on silently to zero, then tell me.', voiceRef.current);
        return;
      }
      setN(next); speak(String(next), voiceRef.current);
    }, TEMPOS[tempo].ms);
    return () => clearTimeout(t);
  }, [phase, n, step, tempo, started]);

  // Gap between rounds: a calm 5-second breath, then the next round starts by itself.
  useEffect(() => {
    if (phase !== 'between') return;
    setWait(5);
    const t = setInterval(() => setWait((w) => w - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase === 'between' && wait <= 0) { setRound((r) => r + 1); void beginRound(); }
  }, [phase, wait, beginRound]);

  const clean = async () => {
    const res = await call('completeRound');
    if (!res) return;
    lastEvent.current = res.event;
    cue('good');
    if (res.event?.completedItem) { onExit(res.event); return; }
    setMsg(`Round ${round} counted: ${res.event?.progress ?? progressNow(it)} of ${res.event?.required ?? it.roundsRequired} in a row.`);
    setPhase('between');
  };
  const thought = async () => {
    const res = await call('reset');
    if (!res) return;
    lastEvent.current = res.event;
    cue('reset');
    setMsg(`That thought was noticed, and that is the skill. Round ${round + 1} is starting.`);
    speak(`Round ${round + 1} is starting.`, voiceRef.current);
    setPhase('between');
  };
  const stop = async () => {
    // Finishing is not a slip: an unfinished round is simply left, and the next one replaces it.
    onExit(lastEvent.current);
  };

  const need = it.roundsRequired ?? 10;
  const now = progressNow(snap.items.find((i) => i.id === it.id) ?? it);
  const startTxt = `${START}${step > 1 ? `, by ${step}s` : ''}`;
  // Clean is only offered once the server's pace floor has passed (it always has at these tempos, but never assume).
  const el = startedAt.current ? (Date.now() + clockOffset - startedAt.current) / 1000 : 0;
  const tooSoon = !!it.roundSeconds && el < it.roundSeconds - 1;

  return (
    <div className="mc-live" role="region" aria-label="Live counting session">
      <div className="mc-live__bar">
        <span className="mc-kicker">Round {round} · {now} / {need} in a row</span>
        <button className="mc-btn mc-btn--ghost mc-btn--sm" onClick={() => setVoice((v) => !v)} aria-pressed={voice} aria-label={voice ? 'Turn the voice off' : 'Turn the voice on'}>
          {voice ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />} {voice ? 'Voice on' : 'Voice off'}
        </button>
      </div>

      <div className="mc-live__num" aria-live="off">{phase === 'counting' ? n : phase === 'waiting' ? '…' : ''}</div>

      {phase === 'counting' && <p className="mc-practice__msg">Counting from {startTxt}. Follow along, eyes closed if you like. If a thought comes, you can restart at any time.</p>}
      {phase === 'waiting' && <p className="mc-practice__msg" role="status">I have stopped. Carry on silently down to 0 on your own, then tell me how it went.</p>}
      {phase === 'between' && <p className="mc-toast" role="status" style={{ maxWidth: 460 }}>{msg} Next round in {Math.max(0, wait)}…</p>}
      {err && <div className="mc-error" role="alert" style={{ width: '100%', maxWidth: 440 }}>{err}</div>}

      <div className="mc-practice__actions">
        {(phase === 'waiting' || phase === 'counting') && (
          <>
            {phase === 'waiting' && (
              <button className="mc-btn mc-btn--block" onClick={clean} disabled={busy || tooSoon}><Check size={18} aria-hidden="true" /> I reached 0 with no slip</button>
            )}
            <button className="mc-btn mc-btn--block mc-btn--reset" onClick={thought} disabled={busy}><RotateCcw size={26} aria-hidden="true" /> Reset</button>
          </>
        )}
        {phase === 'between' && <button className="mc-btn mc-btn--block" onClick={() => setWait(0)} disabled={busy}>Start round {round + 1} now</button>}
        <button className="mc-btn mc-btn--ghost mc-btn--block" onClick={stop} disabled={busy}><Square size={16} aria-hidden="true" /> Finish for today</button>
      </div>

      <div className="mc-live__tempo" role="group" aria-label="Counting pace">
        {TEMPOS.map((t, i) => <button key={t.label} className="mc-chip" aria-pressed={tempo === i} data-on={tempo === i ? '1' : '0'} onClick={() => setTempo(i)}>{t.label}</button>)}
      </div>
    </div>
  );
}
