import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Sparkle } from 'lucide-react';
import { todayKey } from '../../practice-path/dailyRhythm';
import { Screen } from '../kit';
import { GAMES, shortEmotion, type GameId } from '../scale';
import { keepsOf } from '../sharing';
import type { DayLog, Gym, Mark } from '../store';
import { dateOf, dayFor, dropMark, logOf, patterns, pointsOf, short } from './log';
import { Sheet } from './Sheet';

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const said = (l: DayLog) => [l.hours.length ? `${l.hours.length} ${l.hours.length === 1 ? 'check-in' : 'check-ins'}` : l.night && 'checked in', l.plays?.length && 'played'].filter(Boolean).join(', ') || 'nothing logged';

/** Fills with each hourly look (eight make a full ring) and glows once the night is done. */
export function DayRing({ log, label }: { log: DayLog; label?: string }) {
  const part = Math.min(1, log.hours.length / 8);
  return <span className={`hc-ring${log.night ? ' is-full' : ''}`} style={{ background: log.night ? undefined : `conic-gradient(#e8a93a ${part * 360}deg, var(--border-default) 0)` }}>
    <b aria-hidden="true">{label ?? (log.night ? <Check size={18} strokeWidth={3} /> : log.hours.length || '')}</b><span className="sr-only">{said(log)}</span></span>;
}

function Logged({ mark, title, onDrop }: { mark: Mark; title: string; onDrop: () => void }) {
  return (
    <li><p className="ag-keep-kind">{title}</p>
      <p>{mark.traits.length ? mark.traits.map(short).join(', ') : 'All clear'}</p>
      {mark.turn && <p>Instead of {short(mark.turn.trait).toLowerCase()}: <b>{mark.turn.to}</b></p>}
      {mark.good && <p>The good: <b>{mark.good}</b></p>}
      <button type="button" className="ag-link" onClick={() => { if (window.confirm('Remove this entry? Its points go too.')) onDrop(); }}>Remove</button></li>
  );
}

function Day({ gym, day, onLog }: { gym: Gym; day: string; onLog: () => void }) {
  const log = logOf(gym.data, day), today = day === dayFor();
  const kept = keepsOf(gym.data).filter((k) => k.day === day), felt = gym.data.states.filter((s) => s.day === day);
  const checked = log.hours.length > 0 || !!log.night;
  return (
    <section className="hc-day" aria-label="The day you chose">
      <h3 className="ag-title">{dateOf(day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
      <h4>Hourly Self-Analysis</h4>
      {checked ? <>
        <p className="hc-strip"><span><b>{pointsOf(log)}</b> points</span><span><b>{log.hours.length || 1}</b> {log.hours.length > 1 ? 'check-ins' : 'check-in'}</span></p>
        <ul>{[...log.hours].sort((a, b) => a.at - b.at).map((h) => <Logged key={h.at} mark={h} title={time(h.at)} onDrop={() => dropMark(gym, day, h.at)} />)}
          {log.night && (!log.hours.length || log.night.turn || log.night.good) && <Logged mark={log.night} title={`The whole day · ${time(log.night.at)}`} onDrop={() => log.night && dropMark(gym, day, log.night.at)} />}</ul>
      </> : <p>{day > dayFor() ? 'This day is still to come.' : 'No check-in on this day. Every new day is a fresh start.'}</p>}
      {today && <button type="button" className="ag-main" onClick={onLog}>Log now</button>}
      <h4>Games</h4>
      {felt.length > 0 && <p>You felt: {felt.map((s) => shortEmotion(s.level)).join(', then ')}</p>}
      {log.plays?.length ? <ul>{log.plays.map((p) => <li key={p.at}><p><b>{GAMES[p.game as GameId]?.name ?? p.game}</b> · {time(p.at)}</p></li>)}</ul> : !kept.length && !felt.length && <p>No games on this day.</p>}
      {kept.map((k) => <details key={k.id} className="ag-all"><summary>{k.kind}: {k.title}</summary>{k.lines.map((l, i) => <p key={i}>{l}</p>)}</details>)}
      {(kept.length > 0 || !!log.plays?.length) && <p className="ag-timer">Only what you pictured or chose to keep is here. Your other game answers aren’t saved.</p>}
    </section>
  );
}

function Patterns({ gym }: { gym: Gym }) {
  const [days, setDays] = useState(7);
  const top = patterns(gym.data, days).slice(0, 8), most = top[0]?.count ?? 1;
  return (
    <>
      <div className="ag-chips" role="group" aria-label="How far back">{[7, 28].map((d) => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{d === 7 ? '7 days' : '4 weeks'}</button>)}</div>
      {top.length ? <ol className="hc-bars">{top.map((p) => <li key={p.n}><span>{short(p.n)}</span><i style={{ width: `${(p.count / most) * 100}%` }} /><small>{p.count} {p.count === 1 ? 'day' : 'days'}</small></li>)}</ol> : <p>Nothing noticed in this time. As you check in, what comes up most will show here.</p>}
      <p className="ag-timer">Noticing something often isn’t going backwards. It means you’re seeing it.</p>
      <h3 className="ag-sub">The 4-week sheet</h3>
      <Sheet data={gym.data} today={dayFor()} />
    </>
  );
}

export function History({ gym, onLog }: { gym: Gym; onLog: () => void }) {
  const today = dayFor();
  const [tab, setTab] = useState<'days' | 'patterns'>('days');
  const [day, setDay] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [y, m] = month.split('-').map(Number);
  const before = (new Date(y, m - 1, 1).getDay() + 6) % 7, count = new Date(y, m, 0).getDate();
  const turn = (n: number) => setMonth(todayKey(new Date(y, m - 1 + n, 1, 12)).slice(0, 7));
  return (
    <Screen title="Looking back" lead="Only you can see this.">
      <div className="ag-chips" role="group" aria-label="Show"><button type="button" aria-pressed={tab === 'days'} onClick={() => setTab('days')}>Calendar</button><button type="button" aria-pressed={tab === 'patterns'} onClick={() => setTab('patterns')}>Patterns</button></div>
      {tab === 'patterns' ? <Patterns gym={gym} /> : <>
        <div className="hc-month"><button type="button" aria-label="Month before" onClick={() => turn(-1)}><ChevronLeft size={24} /></button>
          <h3 role="status">{new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h3>
          <button type="button" aria-label="Month after" disabled={month >= today.slice(0, 7)} onClick={() => turn(1)}><ChevronRight size={24} /></button>
          <button type="button" className="hc-today" onClick={() => { setDay(today); setMonth(today.slice(0, 7)); }}>Today</button></div>
        <div className="hc-cal">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <small key={i} aria-hidden="true">{d}</small>)}
          {Array.from({ length: before }, (_, i) => <span key={`x${i}`} />)}
          {Array.from({ length: count }, (_, i) => {
            const d = `${month}-${String(i + 1).padStart(2, '0')}`, log = logOf(gym.data, d);
            const played = !!log.plays?.length || gym.data.states.some((s) => s.day === d);
            return <button key={d} type="button" disabled={d > today} aria-pressed={d === day} aria-label={`${i + 1}: ${said(log)}`} className={log.night ? 'is-lit' : undefined} onClick={() => setDay(d)}>
              <DayRing log={log} label={String(i + 1)} />{played && <Sparkle className="hc-spark" size={14} aria-hidden="true" />}</button>;
          })}</div>
        <p className="hc-key"><span><i className="is-full" /> checked in</span><span><Sparkle size={16} aria-hidden="true" /> played</span></p>
        <Day key={day} gym={gym} day={day} onLog={onLog} />
      </>}
    </Screen>
  );
}
