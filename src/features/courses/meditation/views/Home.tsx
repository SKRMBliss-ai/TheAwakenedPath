import { IntroVideo } from '../components/IntroVideo';
import { ArrowRight, Check, Feather, Lock, RotateCcw } from 'lucide-react';
import { useJournal } from '../journal';
import { itemLabel, progressNow, relativeDay } from '../helpers';
import { dayKey, useResults } from '../results';
import { ResultHistory } from './ResultLog';
import { Lotus } from '../components/Lotus';
import { Guide } from '../components/Guide';
import { Reminder } from '../components/Reminder';
import type { ItemSummary, Snapshot } from '../types';

/**
 * The course's one home screen: today, the streak toward the next level, the
 * path of levels and the person's own record. Everything shown comes from the
 * server's snapshot and the person's saved daily results.
 */
export function Home({ snap, onPractise, onOpen, onJournal }: { snap: Snapshot; onPractise: (id: string) => void; onOpen: (id: string) => void; onJournal: () => void }) {
  const { results } = useResults();
  const { entries } = useJournal();
  const wrote = entries.some((e) => e.day === dayKey());
  const levels = snap.items.filter((i) => i.kind === 'exercise' && i.phase === 'phase1');
  const later = snap.items.filter((i) => i.kind === 'exercise' && i.phase !== 'phase1');
  const guide = snap.items.filter((i) => i.kind !== 'exercise');
  const cur = levels.find((l) => l.status === 'open');
  const curNo = cur ? levels.indexOf(cur) + 1 : levels.length;
  const need = cur?.roundsRequired ?? 10;
  const now = cur ? progressNow(cur) : 0;
  const nextLevel = cur ? levels[curNo] : undefined;
  const minutes = Math.round((cur?.sessionSeconds || 600) / 60);
  const unit = cur?.roundKind === 'count' ? 'clean countdowns' : `clean ${minutes}-minute sessions`;

  const trainedDays = new Set([
    ...results.map((r) => r.day),
    ...snap.history.filter((h) => h.type === 'round' || h.type === 'reset').map((h) => dayKey(new Date(h.at))),
  ]);
  const doneToday = trainedDays.has(dayKey());
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d; });
  const isNew = !!cur && !cur.progress?.attempts && curNo === 1;
  const basics = guide.find((g) => g.status === 'open');
  const logged = levels.filter((l) => results.some((r) => r.itemId === l.id));

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="mc-home mc-appear">
      <IntroVideo />
      <p className="mc-greet">{greeting}. {doneToday ? 'You showed up today. Rest in that.' : 'A few quiet minutes are waiting for you.'}</p>
      <Guide id="home" text={cur
        ? `Welcome. This is your home. You are on level ${curNo} of ${levels.length}, ${cur.title}. Each petal of the flower is one clean round in a row, and you need ${need} to open the next level. When you are ready, tap Start today's practice.`
        : 'Welcome. You have completed every level. Tap any level to practise it again.'} />

      <section className="mc-card2 mc-now" aria-labelledby="mc-now-h">
        <div className="mc-now__head">
          <p className="mc-kicker mc-kicker--champ">{cur ? `Level ${curNo} of ${levels.length}` : `All ${levels.length} levels complete`}</p>
          <p className="mc-badge" data-done={doneToday ? '1' : '0'} role="status">
            {doneToday ? <><Check size={14} aria-hidden="true" /> Done today</> : 'Not done today'}
          </p>
        </div>
        <h1 className="mc-h2" id="mc-now-h">{cur ? cur.title : 'You have graduated Phase 1'}</h1>
        {cur ? (
          <>
            <Lotus done={now} total={need} label={`${now} of ${need} ${unit} in a row`} />
            <p className="mc-now__rule">
              <strong>{now} of {need}</strong> in a row. {need - now} more {unit} {nextLevel ? `opens Level ${curNo + 1}` : 'completes Phase 1'}.
            </p>
            <button type="button" className="mc-btn mc-btn--block mc-btn--xl" onClick={() => onPractise(cur.id)}>
              {doneToday ? 'Practise again' : 'Start today’s practice'} <ArrowRight size={20} aria-hidden="true" />
            </button>
            <p className="mc-small"><RotateCcw size={13} aria-hidden="true" /> Attention slips? Tap Reset and the {need} start again. That is the training.</p>
            <div className="mc-now__links">
              <button type="button" className="mc-link" onClick={() => onOpen(cur.id)}>How to do Level {curNo}</button>
              {isNew && basics && <button type="button" className="mc-link" onClick={() => onOpen(basics.id)}>New here? Read the basics</button>}
            </div>
          </>
        ) : <p className="mc-p">Tap any level below to practise it again.</p>}
      </section>

      <button type="button" className="mc-jr__tile mc-jr__tile--main" onClick={onJournal}>
        <Feather size={26} aria-hidden="true" />
        <span><strong>{wrote ? 'Journal: written today' : 'Reflect for 5 minutes'}</strong><small>{wrote ? 'Open your quiet page' : 'A gentle self-discovery journal'}</small></span>
        {wrote ? <Check size={20} aria-hidden="true" /> : <ArrowRight size={20} aria-hidden="true" />}
      </button>

      <section className="mc-card2" aria-labelledby="mc-week-h">
        <h2 className="mc-kicker" id="mc-week-h">Your days</h2>
        <ol className="mc-week">
          {week.map((d) => {
            const on = trainedDays.has(dayKey(d));
            return (
              <li key={dayKey(d)} data-on={on ? '1' : '0'}>
                <span aria-hidden="true">{d.toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
                <i>{on ? <Check size={15} aria-hidden="true" /> : null}</i>
                <span className="mc-sr">{relativeDay(d.getTime())}: {on ? 'practised' : 'no practice'}</span>
              </li>
            );
          })}
        </ol>
        <p className="mc-small"><strong>{snap.summary?.streakDays ?? 0}</strong> day streak{cur?.progress?.best ? ` · best run on this level: ${cur.progress.best} in a row` : ''}</p>
        {logged.length > 0 && (
          <details className="mc-fold">
            <summary>My daily results</summary>
            {logged.map((l) => (
              <div key={l.id}>
                <p className="mc-kicker">{itemLabel(l)}</p>
                <ResultHistory item={l} results={results} />
              </div>
            ))}
          </details>
        )}
      </section>

      <section className="mc-card2" aria-labelledby="mc-path-h">
        <h2 className="mc-kicker" id="mc-path-h">Your path</h2>
        <ol className="mc-levels">
          {levels.map((l, i) => <Level key={l.id} it={l} no={i + 1} current={l.id === cur?.id} opensNext={l.id === nextLevel?.id} onOpen={onOpen} />)}
        </ol>
        {later.length > 0 && <p className="mc-later"><Lock size={14} aria-hidden="true" /> Later: applied energy experiments (Phase 2). Still being written.</p>}
      </section>

      <Reminder />

      {guide.length > 0 && (
        <details className="mc-card2 mc-fold-card">
          <summary>Course guide: setup, breathing and the first week</summary>
          <ol className="mc-levels">
            {guide.map((g) => (
              <li key={g.id}>
                <button type="button" className="mc-lv" disabled={g.status === 'locked'} onClick={() => onOpen(g.id)}>
                  <span className="mc-lv__n" data-s={g.status}>{g.status === 'done' ? <Check size={16} aria-label="Done" /> : g.status === 'locked' ? <Lock size={14} aria-label="Locked" /> : '•'}</span>
                  <span className="mc-lv__t"><span>{g.title}</span><small>{itemLabel(g)}</small></span>
                </button>
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}

function Level({ it, no, current, opensNext, onOpen }: { it: ItemSummary; no: number; current: boolean; opensNext: boolean; onOpen: (id: string) => void }) {
  const locked = it.status === 'locked';
  const done = it.status === 'done';
  const sub = done ? 'Done' : current ? 'You are here' : opensNext ? `Next: opens after Level ${no - 1}` : locked ? 'Locked' : 'Open';
  return (
    <li>
      <button type="button" className="mc-lv" data-current={current ? '1' : '0'} disabled={locked} onClick={() => onOpen(it.id)}>
        <span className="mc-lv__n" data-s={it.status}>{done ? <Check size={16} aria-hidden="true" /> : locked ? <Lock size={14} aria-hidden="true" /> : no}</span>
        <span className="mc-lv__t"><span>{it.title}</span><small>Level {no} · {sub}</small></span>
      </button>
    </li>
  );
}
