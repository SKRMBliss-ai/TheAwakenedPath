import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BatteryLow, Check, Compass, Feather, Heart, ListChecks, Sprout, Wind } from 'lucide-react';
import { useJournal, type Draft } from '../journal';
import { Guide } from '../components/Guide';

// A gentle self-discovery journal: a four-step guided session, two short forms
// for low-energy days, and a weekly look back. One small thing on each screen.

const MOODS = [
  { tone: 'bright', name: 'Bright', words: ['Hopeful', 'Excited', 'Joyful', 'Proud'] },
  { tone: 'tense', name: 'Stirred up', words: ['Frustrated', 'Restless', 'Anxious', 'Overwhelmed'] },
  { tone: 'calm', name: 'Settled', words: ['Calm', 'Grateful', 'Relieved', 'Content'] },
  { tone: 'low', name: 'Low', words: ['Tired', 'Sad', 'Lonely', 'Numb'] },
];

const PROMPTS = [
  { name: 'My feelings', icon: <Heart size={22} aria-hidden="true" />, list: [
    'How am I really feeling beneath the surface today, and where do I notice it in my body?',
    'What emotion has been visiting me most this week, and what might it be trying to tell me?',
    'What do I need most right now, emotionally or practically?',
  ] },
  { name: 'What energises me', icon: <Compass size={22} aria-hidden="true" />, list: [
    'What happened this week that gave me energy, and what drained me?',
    'When did I feel most like myself lately, and who was I with or what was I doing?',
    'What is one small choice I can make this week that matches what I actually care about?',
  ] },
  { name: 'Being kind to myself', icon: <Sprout size={22} aria-hidden="true" />, list: [
    'How have I been speaking to myself when I struggle, and what would a good friend say instead?',
    'What is one effort or small win I handled well recently and have not given myself credit for?',
    'What am I allowed to be imperfect at right now?',
  ] },
  { name: 'Calming worry', icon: <Wind size={22} aria-hidden="true" />, list: [
    'What happened, step by step, in the situation bothering me, and what part of it is within my control?',
    'What story am I telling myself about this, and what is one other plausible explanation?',
    'What is one small, manageable step I can take today so this feels lighter?',
  ] },
];

const SAY = {
  home: 'This is your quiet page. For a full session choose Guided session. If you are tired, choose one sentence, or the three two one check-in.',
  line: 'Write one honest sentence about what you are feeling or avoiding. That is enough.',
  '321': 'Write three things you feel thankful for, two things you noticed today, and one intention for tomorrow.',
  saved: 'Closed for today. Take one slow breath before you go.',
  guided: [
    'Step one. Take a slow breath. Tap the word that is closest to how you feel.',
    'Step two. Pick just one question, and write what is true right now.',
    'Step three. If a harsh thought showed up, write it down and answer it as you would answer a friend. If not, continue.',
    'Step four. Name one small thing you need or can do today. Then close your journal.',
  ],
};

type Mode = 'home' | 'guided' | 'line' | '321' | 'saved';
const EMPTY = { feeling: '', body: '', prompt: '', answer: '', thought: '', facts: '', friend: '', next: '', one: '', three: '', two: '' };

function Area({ label, hint, value, onChange, rows = 3 }: { label: string; hint?: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="mc-jr__field">
      <span>{label}</span>
      <textarea rows={rows} maxLength={2000} value={value} placeholder={hint} onChange={(e) => onChange(e.target.value)} />
      {/\bwhy\b/i.test(value) && <small role="status">Gently try “what” instead of “why”: What am I feeling? What helps next?</small>}
    </label>
  );
}

export function JournalView({ onHome }: { onHome: () => void }) {
  const { entries, save } = useJournal();
  const [mode, setMode] = useState<Mode>('home');
  const [step, setStep] = useState(0);
  const [cat, setCat] = useState(0);
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = (k: keyof typeof EMPTY) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  const open = (m: Mode) => { setF(EMPTY); setStep(0); setErr(null); setMode(m); };
  const written = Object.entries(f).some(([k, v]) => k !== 'prompt' && v.trim());
  const leave = () => {
    if (mode !== 'home' && mode !== 'saved' && written && !window.confirm('Leave without saving what you wrote?')) return;
    if (mode === 'home') onHome(); else setMode('home');
  };

  const lines = (pairs: [string, string][]) => pairs.filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`).join('\n');
  const draft = (): Draft => {
    const text = mode === 'line' ? f.one.trim()
      : mode === '321' ? lines([['3 thankful', f.three], ['2 noticed', f.two], ['1 intention', f.next]])
      : lines([['Feeling', f.feeling], ['In my body', f.body], [f.prompt || 'Reflection', f.answer], ['The thought', f.thought], ['Facts that do not fit', f.facts], ['To a friend I would say', f.friend], ['My next small step', f.next]]);
    return { feeling: f.feeling, body: f.body.trim(), thought: f.thought.trim(), next: f.next.trim(), text };
  };

  const submit = async () => {
    setBusy(true); setErr(null);
    try { await save(draft()); setMode('saved'); }
    catch (e) { setErr((e as Error).message || 'Could not save. Your words are still here; please try again.'); }
    finally { setBusy(false); }
  };

  const saveButton = (label: string) => (
    <button type="button" className="mc-btn mc-btn--block mc-btn--xl" disabled={busy || !draft().text} onClick={() => void submit()}>
      <Check size={20} aria-hidden="true" /> {label}
    </button>
  );

  let body: ReactNode;
  if (mode === 'home') {
    const week = entries.filter((e) => Date.now() - e.at < 7 * 86400000);
    const counts = new Map<string, number>();
    week.forEach((e) => e.feeling && counts.set(e.feeling, (counts.get(e.feeling) ?? 0) + 1));
    body = (
      <>
        <header className="mc-jr__head">
          <h1 className="mc-h2">Your quiet page</h1>
          <p className="mc-p">Notice what is true for you right now. One honest line is enough.</p>
        </header>
        <button type="button" className="mc-jr__tile mc-jr__tile--main" onClick={() => open('guided')}>
          <Feather size={28} aria-hidden="true" /><span><strong>Guided session</strong><small>4 gentle steps · 5 to 10 minutes</small></span><ArrowRight size={20} aria-hidden="true" />
        </button>
        <p className="mc-kicker">Low on energy?</p>
        <div className="mc-jr__grid">
          <button type="button" className="mc-jr__tile" onClick={() => open('line')}><BatteryLow size={22} aria-hidden="true" /><span><strong>One sentence</strong><small>Then you are done</small></span></button>
          <button type="button" className="mc-jr__tile" onClick={() => open('321')}><ListChecks size={22} aria-hidden="true" /><span><strong>3-2-1 check-in</strong><small>Thanks, notice, intend</small></span></button>
        </div>
        {entries.length > 0 && (
          <section className="mc-card2">
            <h2 className="mc-kicker">Look back, once a week</h2>
            {counts.size > 0 && (
              <p className="mc-jr__tags">{[...counts].sort((a, b) => b[1] - a[1]).map(([w, n]) => <span key={w} className="mc-chip">{w}{n > 1 ? ` × ${n}` : ''}</span>)}</p>
            )}
            <ol className="mc-jr__ask">
              <li>What keeps coming up?</li>
              <li>Where did I hold back?</li>
              <li>“What I am noticing about myself lately is…”</li>
            </ol>
            {entries.slice(0, 10).map((e) => (
              <details key={e.id} className="mc-jr__entry">
                <summary>{new Date(e.at).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}{e.feeling ? ` · ${e.feeling}` : ''}</summary>
                <p>{e.text}</p>
              </details>
            ))}
          </section>
        )}
        <details className="mc-card2 mc-fold-card">
          <summary>Three rules that make it stick</summary>
          <ul className="mc-points">
            <li><strong>Short and unhurried</strong>5 to 10 minutes, one to three times a week. Missed days cost nothing.</li>
            <li><strong>Write only for yourself</strong>No one to impress, no spelling to fix.</li>
            <li><strong>One honest line is enough</strong>It still counts as showing up.</li>
          </ul>
          <p className="mc-small">If something feels too heavy to hold alone, pause, drink some water, take a short walk, and consider talking with someone you trust, a doctor or a mental health professional.</p>
        </details>
      </>
    );
  } else if (mode === 'saved') {
    body = (
      <div className="mc-jr__done" role="status">
        <div className="mc-jr__bloom" aria-hidden="true"><Check size={40} /></div>
        <h1 className="mc-h2">Closed for today</h1>
        <p className="mc-p">Saved to your Journal. Take one slow breath before you go.</p>
        <button type="button" className="mc-btn mc-btn--block" onClick={onHome}>Back to home</button>
        <button type="button" className="mc-link" onClick={() => setMode('home')}>See my entries</button>
      </div>
    );
  } else if (mode === 'line') {
    body = (<><Area label="One honest sentence about what you are feeling or avoiding" value={f.one} onChange={set('one')} />{saveButton('I am done for today')}</>);
  } else if (mode === '321') {
    body = (
      <>
        <Area label="3 things I feel thankful for" hint="A warm meal, a quiet moment…" value={f.three} onChange={set('three')} />
        <Area label="2 small things I noticed today" value={f.two} onChange={set('two')} rows={2} />
        <Area label="1 intention for tomorrow" value={f.next} onChange={set('next')} rows={2} />
        {saveButton('I am closing this for today')}
      </>
    );
  } else {
    const titles = ['Pause and name it', 'One question', 'Be kind to it', 'One small step'];
    body = (
      <>
        <ol className="mc-jr__steps" aria-label={`Step ${step + 1} of 4`}>{titles.map((t, i) => <li key={t} data-on={i <= step ? '1' : '0'} />)}</ol>
        <header className="mc-jr__head"><p className="mc-kicker">Step {step + 1} of 4</p><h1 className="mc-h2">{titles[step]}</h1></header>
        {step === 0 && (
          <>
            <p className="mc-p">Take one slow breath. Which word is closest?</p>
            <div className="mc-jr__grid">
              {MOODS.map((m) => (
                <fieldset key={m.name} className="mc-jr__mood" data-tone={m.tone}>
                  <legend>{m.name}</legend>
                  {m.words.map((w) => <button key={w} type="button" aria-pressed={f.feeling === w} onClick={() => set('feeling')(f.feeling === w ? '' : w)}>{w}</button>)}
                </fieldset>
              ))}
            </div>
            <Area label="Where do you notice it in your body? (optional)" hint="Tight shoulders, light chest…" value={f.body} onChange={set('body')} rows={2} />
          </>
        )}
        {step === 1 && (
          <>
            <p className="mc-p">Pick just one, whichever fits today.</p>
            <div className="mc-jr__grid">
              {PROMPTS.map((c, i) => <button key={c.name} type="button" className="mc-jr__tile" aria-pressed={cat === i} onClick={() => setCat(i)}>{c.icon}<span><strong>{c.name}</strong></span></button>)}
            </div>
            <div className="mc-jr__prompts">
              {PROMPTS[cat].list.map((p) => <button key={p} type="button" aria-pressed={f.prompt === p} onClick={() => set('prompt')(p)}>{p}</button>)}
            </div>
            {f.prompt && <Area label={f.prompt} hint="Write what is true in this moment." value={f.answer} onChange={set('answer')} rows={5} />}
          </>
        )}
        {step === 2 && (
          <>
            <p className="mc-p">Did a harsh or worried thought show up? If not, simply continue.</p>
            <Area label="The exact thought" hint="“I always mess things up”" value={f.thought} onChange={set('thought')} rows={2} />
            {f.thought.trim() && (
              <>
                <Area label="What real facts do not fit this thought?" value={f.facts} onChange={set('facts')} rows={2} />
                <Area label="What would you say to a close friend who felt this way?" value={f.friend} onChange={set('friend')} rows={2} />
              </>
            )}
          </>
        )}
        {step === 3 && <Area label="One small thing you need, want to remember, or can do today" hint="A walk, a boundary, a message to a friend" value={f.next} onChange={set('next')} />}
        {step < 3
          ? <button type="button" className="mc-btn mc-btn--block mc-btn--xl" onClick={() => setStep(step + 1)}>Continue <ArrowRight size={20} aria-hidden="true" /></button>
          : saveButton('I am closing this for today')}
        {step > 0 && <button type="button" className="mc-link" onClick={() => setStep(step - 1)}>Previous step</button>}
      </>
    );
  }

  return (
    <div className="mc-jr mc-appear" key={`${mode}-${step}`}>
      <button type="button" className="mc-btn mc-btn--ghost mc-btn--sm mc-jr__back" onClick={leave}><ArrowLeft size={16} aria-hidden="true" /> {mode === 'home' ? 'Home' : 'Journal'}</button>
      <Guide key={`${mode}-${step}`} id={`journal-${mode}-${mode === 'guided' ? step : 0}`} text={mode === 'guided' ? SAY.guided[step] : SAY[mode]} />
      {body}
      {err && <div className="mc-error" role="alert">{err}</div>}
    </div>
  );
}
