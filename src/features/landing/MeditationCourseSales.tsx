import { usePageSeo } from '../../lib/seo';
import { useSiteTheme } from '../../lib/siteTheme';
import { SiteHeader, SiteFooter } from '../../components/site/SiteChrome';
import { siteNav } from '../../components/site/siteNav';
import SiteBackdrop from '../../components/site/SiteBackdrop';
import { usePageView } from '../../lib/analytics';
import { FLAGSHIP, priceOf, product } from '../catalog/catalog';

// ─────────────────────────────────────────────────────────────────────────────
// The Meditation Course: public sales page, /meditation-course
//
// The course is the flagship course: bought once on its own (course only, not the
// Mind Gym app), or included while an Adult Mind Gym membership is active. Prices
// come from the catalogue, never typed here.
//
// Truthfulness (see .agents/AGENTS.md §4): no testimonials, no results claims,
// no user counts. The roadmap's framing about energy and telekinesis is not
// stated as fact; the honest note below says what the course does and does not
// claim. Copy about the course itself follows docs/meditation-course.
// ─────────────────────────────────────────────────────────────────────────────

const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Outfit', system-ui, -apple-system, sans-serif";
const GOLD = '#C4913A';
const PLUM = '#4A3260';

const SYSTEM = [
  { title: 'The Reset Rule', text: 'The instant a stray thought intrudes during a round, you tap Reset. No judgement: noticing is the training.' },
  { title: 'Earn your unlocks', text: 'You cannot skip ahead. The next exercise opens once you log 10 complete, flawless rounds in a row.' },
  { title: 'Track your streaks', text: 'Watch your mental stamina grow day by day as you build lifelong discipline.' },
];

const PHASE1_TOPICS = ['Brainwave state control', 'Backward counting under strict reset rules', 'Single-word focus', '3D visual and sensory architecture', 'Ten minutes of complete mental silence'];
const BOOTCAMP = ['Day 1: space, posture and deep relaxation', 'Day 2: the brainwave shift and 5-5-5-5 breathing', 'Day 3: taming the monkey mind and the Reset Rule', 'Day 4: building mental stamina', 'Day 5: off-chair mind training in daily life', 'Day 6: pushing your streak', 'Day 7: graduation check-in'];
const PHASE2_TOPICS = ['Bio-energy palm sensitivity', 'Focus-directed micro-rotation with paper rotors under sealed glass', 'Advanced kinetic projection'];

const FAQ = [
  { q: 'Do I buy the course separately?', a: `Yes, it is sold on its own: ${priceOf('meditation_course')}, paid once and yours to keep. Buying the course unlocks the course only, not the rest of the Mind Gym app. If you are an Adult Mind Gym member (${priceOf('membership_monthly')} a month or ${priceOf('membership_yearly')} a year), the course is open to you for as long as your membership is active.` },
  { q: 'Can I see what is inside before I pay?', a: 'Yes. Sign in to Mind Gym for free and open The Meditation Course from the Courses menu to see its structure and phases. The exercises, videos and your progress tracker are for members.' },
  { q: 'How long does it take?', a: 'It is a 6-month to 1-year programme. Short, regular sessions beat long, rare ones, and each exercise opens only after you have earned it.' },
  { q: 'Are the teaching videos ready?', a: 'We are recording a video to explain each exercise and a guided practice for each. They are added as they are ready. Every exercise already has its full written instructions and the practice tracker, so you can begin straight away.' },
  { q: 'Does it promise telekinesis or energy powers?', a: 'No. Phase 2 is taught as personal observation and experiment, and every module separates what you may experience, what you observe, what is a hypothesis and what is established. The course does not claim that attention can physically move objects.' },
  { q: 'Is this medical or therapeutic advice?', a: 'No. It is an educational concentration and meditation programme, not a substitute for professional care. If you are struggling, please speak to a qualified professional.' },
];

export default function MeditationCourseSales() {
  const { palette, toggle: toggleTheme } = useSiteTheme();
  const isDark = palette.isDark;
  usePageView('PAGE_VISIT_MEDITATION_COURSE');

  usePageSeo({
    title: 'The Meditation Course: Train Your Mind Like a Muscle | Mind Gym',
    description: 'A step-by-step mind-training programme inside Mind Gym: build focus from calm breathing to ten minutes of mental silence, with the Reset Rule, earned unlocks and streak tracking. Buy it once, or get it with Adult Mind Gym.',
    url: 'https://www.skrmblissai.in/meditation-course',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'The Meditation Course',
      description: 'A step-by-step concentration and meditation programme inside the Mind Gym app, in two phases: Core Concentration, then Applied Energy and Subtle Kinetic Training taught as observation and experiment.',
      provider: { '@type': 'Organization', name: 'Soulful Intelligence Studio', sameAs: 'https://www.skrmblissai.in' },
      offers: { '@type': 'Offer', price: String(product('meditation_course').price.INR), priceCurrency: 'INR', availability: 'https://schema.org/InStock', url: 'https://www.skrmblissai.in/meditation-course' },
    },
  });

  const ink = isDark ? '#EDE9E3' : '#2A2118';
  const inkSub = isDark ? 'rgba(237,233,227,0.68)' : '#6B5744';
  const pageBg = isDark ? '#0D0A12' : '#F9F5EF';
  const cardBg = isDark ? 'rgba(255,255,255,0.035)' : '#FFFFFF';
  const borderC = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(196,181,160,0.42)';
  const accent = isDark ? GOLD : PLUM;

  const eyebrow: React.CSSProperties = { fontFamily: SANS, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase', color: accent, margin: 0 };
  const h2: React.CSSProperties = { fontFamily: SERIF, fontSize: 'clamp(29px, 3.8vw, 44px)', fontWeight: 400, lineHeight: 1.15, color: ink, margin: '14px 0 0', letterSpacing: '-0.01em' };
  const body: React.CSSProperties = { fontFamily: SANS, fontSize: 16, lineHeight: 1.75, color: inkSub, margin: 0 };
  const shell: React.CSSProperties = { maxWidth: 1060, margin: '0 auto', padding: '0 clamp(20px, 5vw, 48px)' };
  const sectionPad = 'clamp(48px, 7vw, 88px)';
  const card: React.CSSProperties = { background: cardBg, border: `1px solid ${borderC}`, borderRadius: 24, padding: 'clamp(20px, 3vw, 28px)' };
  const btn: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 52, padding: '0 28px', borderRadius: 999,
    background: isDark ? GOLD : PLUM, color: isDark ? '#1a1410' : '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none', fontFamily: SANS,
  };
  const btnGhost: React.CSSProperties = { ...btn, background: 'transparent', color: ink, border: `1.5px solid ${borderC}` };

  return (
    <div style={{ background: pageBg, color: ink, fontFamily: SANS, minHeight: '100vh', position: 'relative', overflowX: 'hidden' }}>
      <SiteBackdrop />
      <style>{`
        .mcs-cta:hover { filter: brightness(1.08); }
        .mcs-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
        .mcs-details summary { cursor: pointer; min-height: 44px; display: flex; align-items: center; }
        .mcs-btn:focus-visible, .mcs-details summary:focus-visible { outline: 2px solid ${accent}; outline-offset: 3px; }
      `}</style>

      <div style={{ position: 'relative', zIndex: 50 }}>
        <SiteHeader palette={palette} onToggleTheme={toggleTheme} links={siteNav()} cta={{ label: 'Enter Mind Gym →', href: '/mindgym' }} />
      </div>

      <main style={{ position: 'relative', zIndex: 2 }}>
        {/* 1 · Hero */}
        <section style={{ ...shell, paddingTop: 'clamp(40px, 6vw, 80px)', paddingBottom: 'clamp(32px, 5vw, 56px)', textAlign: 'center' }}>
          <p style={eyebrow}>Flagship course · Buy once, keep forever</p>
          <h1 style={{ ...h2, fontSize: 'clamp(40px, 6.4vw, 76px)', margin: '16px auto 0', maxWidth: 820 }}>{FLAGSHIP.name}</h1>
          <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 'clamp(22px, 3vw, 32px)', color: accent, margin: '10px 0 0' }}>{FLAGSHIP.tagline}</p>
          <p style={{ ...body, fontSize: 18, maxWidth: 640, margin: '24px auto 0' }}>
            We hit the gym to train our bodies. How often do we train the most powerful tool we own, our mind? This is a step-by-step regimen to ease the monkey mind and build single-pointed concentration.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginTop: 32 }}>
            <a className="mcs-btn mcs-cta" href={FLAGSHIP.unlockHref} style={btn}>Buy the course · {priceOf('meditation_course')} once →</a>
            <a className="mcs-btn" href={FLAGSHIP.openHref} style={btnGhost}>Preview it in the app</a>
          </div>
          <p style={{ ...body, fontSize: 14, marginTop: 16 }}>
            One-time payment, course only. Or get it with Adult Mind Gym from {priceOf('membership_monthly')}/month or {priceOf('membership_yearly')}/year, for as long as you are a member.
          </p>
        </section>

        {/* 2 · How it works */}
        <section style={{ ...shell, padding: `${sectionPad} clamp(20px, 5vw, 48px)` }}>
          <p style={eyebrow}>How the training works</p>
          <h2 style={h2}>Three rules. No shortcuts.</h2>
          <p style={{ ...body, marginTop: 14, maxWidth: 640 }}>
            You cannot hold an advanced practice if you cannot hold your attention on one thing for thirty seconds. So the course is sequential, and the app keeps you honest.
          </p>
          <div className="mcs-grid" style={{ marginTop: 28 }}>
            {SYSTEM.map((s, i) => (
              <div key={s.title} style={card}>
                <div style={{ fontFamily: SERIF, fontSize: 40, lineHeight: 1, color: accent, fontWeight: 300 }} aria-hidden="true">{i + 1}</div>
                <h3 style={{ fontFamily: SANS, fontSize: 17, fontWeight: 700, margin: '10px 0 6px' }}>{s.title}</h3>
                <p style={{ ...body, fontSize: 15 }}>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3 · The two phases */}
        <section style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(74,50,96,0.04)', padding: `${sectionPad} 0` }}>
          <div style={shell}>
            <p style={eyebrow}>The journey</p>
            <h2 style={h2}>A bootcamp, then two phases.</h2>
            <div className="mcs-grid" style={{ marginTop: 28 }}>
              <div style={card}>
                <p style={{ ...eyebrow, color: isDark ? '#E5A93C' : '#B46C1E' }}>Week 1</p>
                <h3 style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 500, margin: '8px 0 10px' }}>The 7-Day Bootcamp</h3>
                <p style={{ ...body, fontSize: 15 }}>Ten to fifteen minutes a day, a straight-backed chair and the app.</p>
                <ul style={{ ...body, fontSize: 15, margin: '14px 0 0', paddingLeft: 20, display: 'grid', gap: 6 }}>
                  {BOOTCAMP.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
              <div style={card}>
                <p style={{ ...eyebrow, color: isDark ? '#E5A93C' : '#B46C1E' }}>Phase 1 · Exercises 1 to 10</p>
                <h3 style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 500, margin: '8px 0 10px' }}>Core Concentration</h3>
                <p style={{ ...body, fontSize: 15 }}>Build your baseline mental stamina.</p>
                <ul style={{ ...body, fontSize: 15, margin: '14px 0 0', paddingLeft: 20, display: 'grid', gap: 6 }}>
                  {PHASE1_TOPICS.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
              <div style={card}>
                <p style={{ ...eyebrow, color: isDark ? '#E5A93C' : '#B46C1E' }}>Phase 2 · Modules 11 onward</p>
                <h3 style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 500, margin: '8px 0 10px' }}>Applied Energy &amp; Subtle Kinetic Training</h3>
                <p style={{ ...body, fontSize: 15 }}>Opens once you graduate Phase 1, taught as observation and experiment. Six modules are planned, and their lessons are still being written.</p>
                <ul style={{ ...body, fontSize: 15, margin: '14px 0 0', paddingLeft: 20, display: 'grid', gap: 6 }}>
                  {PHASE2_TOPICS.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 4 · Inside the app */}
        <section style={{ ...shell, padding: `${sectionPad} clamp(20px, 5vw, 48px)` }}>
          <p style={eyebrow}>Inside Mind Gym</p>
          <h2 style={h2}>A roadmap, a timer and a tracker.</h2>
          <div className="mcs-grid" style={{ marginTop: 28 }}>
            {[
              ['A visual roadmap', 'See where you are, what you have completed, and what opens next.'],
              ['Every exercise explained', 'Full written instructions for each exercise, with a video to explain it and a guided practice, added as each is recorded.'],
              ['Practice mode', 'A focused timer with the Reset button always within reach, and your flawless rounds counted toward the next unlock.'],
              ['Progress you can trust', 'Your rounds, resets and unlocks are checked on our servers, so your progress is real, not just a tick box.'],
            ].map(([t, d]) => (
              <div key={t} style={card}>
                <h3 style={{ fontFamily: SANS, fontSize: 17, fontWeight: 700, margin: '0 0 6px' }}>{t}</h3>
                <p style={{ ...body, fontSize: 15 }}>{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5 · One membership */}
        <section style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(74,50,96,0.04)', padding: `${sectionPad} 0` }}>
          <div style={{ ...shell, textAlign: 'center' }}>
            <p style={eyebrow}>One membership</p>
            <h2 style={{ ...h2, maxWidth: 680, margin: '14px auto 0' }}>Or get it with all of Mind Gym.</h2>
            <p style={{ ...body, maxWidth: 560, margin: '16px auto 0' }}>{product('membership_monthly').pitch}</p>
            <ul style={{ ...body, listStyle: 'none', padding: 0, margin: '24px auto 0', maxWidth: 460, textAlign: 'left', display: 'grid', gap: 10 }}>
              {['The Meditation Course', 'Daily practice, journal and Breathe', 'Every other course, including Feelings & Emotions', 'All mantras and all meditation music'].map((x) => (
                <li key={x} style={{ display: 'flex', gap: 10 }}><span style={{ color: accent, fontWeight: 800 }} aria-hidden="true">✓</span> {x}</li>
              ))}
            </ul>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginTop: 30 }}>
              <a className="mcs-btn mcs-cta" href={FLAGSHIP.memberHref} style={btn}>Choose a plan →</a>
              <a className="mcs-btn" href="/aboutmindgym" style={btnGhost}>About Adult Mind Gym</a>
            </div>
          </div>
        </section>

        {/* 6 · Honest note */}
        <section style={{ ...shell, padding: `${sectionPad} clamp(20px, 5vw, 48px)` }}>
          <div style={{ ...card, maxWidth: 760, margin: '0 auto' }}>
            <p style={eyebrow}>An honest note</p>
            <h2 style={{ ...h2, fontSize: 26 }}>About the language in this course</h2>
            <p style={{ ...body, marginTop: 14 }}>
              This course teaches concentration practices and, in Phase 2, personal observation experiments. Terms such as &ldquo;brainwave state&rdquo; and &ldquo;energy&rdquo; describe what practitioners experience and how the programme is organised. The course does not claim that brain activity is measured or controlled, or that attention can physically move objects. Sensations you notice are personal, subjective experience.
            </p>
          </div>
        </section>

        {/* 7 · FAQ */}
        <section style={{ ...shell, paddingBottom: sectionPad }}>
          <p style={eyebrow}>Questions</p>
          <h2 style={h2}>Good to know</h2>
          <div style={{ marginTop: 24, display: 'grid', gap: 12, maxWidth: 780 }}>
            {FAQ.map((f) => (
              <details key={f.q} className="mcs-details" style={{ ...card, padding: '4px 20px' }}>
                <summary style={{ fontWeight: 700, fontSize: 16.5, color: ink }}>{f.q}</summary>
                <p style={{ ...body, fontSize: 15, padding: '4px 0 16px' }}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 8 · Final call */}
        <section style={{ ...shell, textAlign: 'center', paddingBottom: sectionPad }}>
          <h2 style={{ ...h2, maxWidth: 640, margin: '0 auto' }}>Your mind is a muscle. Put it in the gym.</h2>
          <div style={{ marginTop: 28 }}>
            <a className="mcs-btn mcs-cta" href={FLAGSHIP.unlockHref} style={btn}>Buy the course · {priceOf('meditation_course')} →</a>
          </div>
        </section>
      </main>

      <SiteFooter palette={palette} />
    </div>
  );
}
