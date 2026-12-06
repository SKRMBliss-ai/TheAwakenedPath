import { useEffect, useState } from 'react';
import { usePageSeo } from '../../lib/seo';
import { useSiteTheme } from '../../lib/siteTheme';
import { SiteHeader, SiteFooter } from '../../components/site/SiteChrome';
import { siteNav } from '../../components/site/siteNav';
import SiteBackdrop from '../../components/site/SiteBackdrop';
import { usePageView } from '../../lib/analytics';
import { CURRENCY, FLAGSHIP, priceOf, product, refundOf } from '../catalog/catalog';

// ─────────────────────────────────────────────────────────────────────────────
// The Meditation Course: public sales page, /meditation-course
//
// The course is the flagship: bought once on its own (course only), or open while
// an Adult Mind Gym membership is active. Every price, and the refund
// line, is read from the catalogue (src/features/catalog/catalog.ts), never
// typed here. To change how the course is sold, edit BUY below and the FAQ.
//
// Truthfulness (see .agents/AGENTS.md §4): no testimonials, no results claims,
// no counters or countdowns, no medical or therapy claims. Everything in the
// path, the practice and the included list comes from
// functions/meditation-course/content.js (docs/meditation-course).
// ─────────────────────────────────────────────────────────────────────────────

const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Outfit', system-ui, -apple-system, sans-serif";
const GOLD = '#C4913A';
const PLUM = '#4A3260';
const IMG = '/SoulfulStudios/Meditation';

// The one buy button and the price lines under it (all from the catalogue).
const BUY = {
  label: 'Buy the course',
  href: FLAGSHIP.unlockHref,
  priceLine: () => `${priceOf('meditation_course')}, paid once and yours to keep. Course only. ${refundOf('meditation_course')}`,
  memberLine: () => `Or get it with Adult Mind Gym: ${priceOf('membership_monthly')}/month or ${priceOf('membership_yearly')}/year, while you are a member.`,
  priceShort: () => `${priceOf('meditation_course')} once`,
};

const TRAINS = [
  { title: 'Focus', text: 'Hold your attention on one thing, from counting backwards to a single word, and notice the moment it drifts.' },
  { title: 'Calm', text: 'Slow, structured breathing and relaxed posture settle the body so the mind can follow.' },
  { title: 'Awareness', text: 'Every stray thought is something you notice and reset, without judgement. Noticing is the training.' },
];

const FOR_YOU = [
  'You know your attention is scattered and want a structure, not just a track to listen to.',
  'You have tried meditation apps and want something you can measure round by round.',
  'You like clear rules, steady progress and doing a little each day.',
];
const NOT_FOR = 'It is not a quick fix or a therapy. It is an educational concentration programme, 10 to 15 minutes a day, over months.';

const PATH = [
  { tag: 'Week 1', title: 'The 7-Day Bootcamp', text: 'A gentle start: space, posture, breathing and your first rounds.', items: ['Day 1: space, posture and deep relaxation', 'Day 2: the brainwave shift and 5-5-5-5 breathing', 'Day 3: taming the monkey mind and the Reset Rule', 'Day 4: building mental stamina', 'Day 5: off-chair mind training in daily life', 'Day 6: pushing your streak', 'Day 7: graduation check-in'] },
  { tag: 'Phase 1 · Exercises 1 to 3', title: 'Mental arithmetic and state control', text: 'Counting by 1s, 2s and 3s under strict reset rules.', items: [] },
  { tag: 'Exercise 4', title: 'Single-word focus', text: 'Total thought lockdown on one word.', items: [] },
  { tag: 'Exercises 5 to 8', title: 'Visual and sensory focus', text: 'Examine an object in your mind: still, by touch, turning in 3D, then whole environments.', items: [] },
  { tag: 'Exercise 9', title: 'Pure auditory isolation', text: 'Stay with the sound of a ticking clock and nothing else.', items: [] },
  { tag: 'Exercise 10', title: 'Ten minutes of mental silence', text: 'Complete, unbroken stillness: the goal of Phase 1. Most dedicated practitioners take 3 to 6 months to reach it.', items: [] },
  { tag: 'Phase 2 · Modules 11 onward', title: 'Applied Energy & Subtle Kinetic Training', text: 'Opens once you graduate Phase 1 and is taught as personal observation and experiment. Six modules are planned and their lessons are still being written.', items: ['Bio-energy palm sensitivity', 'Focus-directed micro-rotation with paper rotors under sealed glass', 'Advanced kinetic projection'] },
];

const DAY = [
  { title: 'Settle', text: 'A straight-backed chair, a quiet corner, a few slow breaths.' },
  { title: 'Breathe', text: 'Shift gears with the 5-5-5-5 breathing pattern from the Bootcamp.' },
  { title: 'Practise a round', text: 'Open practice mode, start the timer and hold your focus. The moment a stray thought intrudes, tap Reset.' },
  { title: 'Log it', text: 'Flawless rounds and your streak are recorded, and count toward the next unlock.' },
];

const RULES = [
  { title: 'The Reset Rule', text: 'The instant a stray thought intrudes during a round, you tap Reset. No judgement: noticing is the training.' },
  { title: 'Earn your unlocks', text: 'You cannot skip ahead. The next exercise opens once you log 10 complete, flawless rounds in a row.' },
  { title: 'Track your streaks', text: 'Watch your mental stamina grow day by day as you build lifelong discipline.' },
];

const INCLUDED = [
  ['A visual roadmap', 'See where you are, what you have completed and what opens next.'],
  ['Full written instructions', 'Every exercise explained step by step. Teaching videos and guided practices are added as each is recorded.'],
  ['Practice mode', 'A focused timer with Reset always in reach, counting your flawless rounds.'],
  ['Progress you can trust', 'Your rounds, resets and unlocks are checked on our servers, so progress is real, not a tick box.'],
];

const WITH_MEMBERSHIP = ['The Meditation Course', 'Daily practice, journal and Breathe', 'Every other course, including Feelings & Emotions', 'All mantras and all meditation music'];

const FAQ = [
  { q: 'Do I buy the course separately?', a: `Yes, it is sold on its own: ${priceOf('meditation_course')}, paid once and yours to keep. Buying the course unlocks the course only, not the rest of the Mind Gym app. If you are an Adult Mind Gym member (${priceOf('membership_monthly')} a month or ${priceOf('membership_yearly')} a year), the course is open to you for as long as your membership is active.` },
  { q: 'What if it is not for me?', a: `${refundOf('meditation_course')} Ask by email and it is granted without an interrogation. The full terms are on our refund policy page.` },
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

  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowBar(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const course = product('meditation_course');
  const plan = product('membership_monthly');
  usePageSeo({
    title: 'The Meditation Course: Train Focus, Calm and Awareness | Mind Gym',
    description: `A step-by-step meditation course by Sim Katyal inside Mind Gym: a 7-day bootcamp, then ten exercises that build focus from calm breathing to ten minutes of mental silence. Buy it once for ${priceOf('meditation_course')}, or get it with Adult Mind Gym. ${refundOf('meditation_course')}`,
    url: 'https://www.skrmblissai.in/meditation-course',
    image: `https://www.skrmblissai.in${IMG}/banner.webp`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'The Meditation Course',
      description: 'A step-by-step concentration and meditation programme inside the Mind Gym app: a 7-day bootcamp, Phase 1 Core Concentration (ten exercises), then Phase 2 Applied Energy and Subtle Kinetic Training, taught as observation and experiment.',
      url: 'https://www.skrmblissai.in/meditation-course',
      image: `https://www.skrmblissai.in${IMG}/banner.webp`,
      provider: { '@type': 'Organization', name: 'Soulful Intelligence Studio', sameAs: 'https://www.skrmblissai.in' },
      offers: {
        '@type': 'Offer',
        name: 'The Meditation Course (one-time purchase)',
        price: String(course.price[CURRENCY]),
        priceCurrency: CURRENCY,
        url: 'https://www.skrmblissai.in/meditation-course',
        availability: 'https://schema.org/InStock',
      },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT15M per day' },
    },
  });

  const ink = isDark ? '#EDE9E3' : '#2A2118';
  const inkSub = isDark ? 'rgba(237,233,227,0.76)' : '#5E4B3A';
  const pageBg = isDark ? '#0D0A12' : '#F9F5EF';
  const cardBg = isDark ? 'rgba(255,255,255,0.045)' : '#FFFFFF';
  const borderC = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(196,181,160,0.5)';
  const accent = isDark ? '#E0AC55' : PLUM;
  const band = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(74,50,96,0.05)';

  const eyebrow: React.CSSProperties = { fontFamily: SANS, fontSize: 11.5, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: accent, margin: 0 };
  const h2: React.CSSProperties = { fontFamily: SERIF, fontSize: 'clamp(29px, 3.8vw, 44px)', fontWeight: 500, lineHeight: 1.15, color: ink, margin: '12px 0 0', letterSpacing: '-0.01em' };
  const body: React.CSSProperties = { fontFamily: SANS, fontSize: 16, lineHeight: 1.7, color: inkSub, margin: 0 };
  const shell: React.CSSProperties = { maxWidth: 1060, margin: '0 auto', padding: '0 clamp(20px, 5vw, 48px)' };
  const sectionPad = 'clamp(48px, 7vw, 88px)';
  const card: React.CSSProperties = { background: cardBg, border: `1px solid ${borderC}`, borderRadius: 24, padding: 'clamp(20px, 3vw, 28px)' };
  const btn: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 52, padding: '0 30px', borderRadius: 999,
    background: isDark ? GOLD : PLUM, color: isDark ? '#1a1410' : '#fff', fontWeight: 700, fontSize: 16.5, textDecoration: 'none', fontFamily: SANS,
    boxShadow: isDark ? '0 8px 28px rgba(196,145,58,0.28)' : '0 8px 28px rgba(74,50,96,0.28)',
  };
  const btnGhost: React.CSSProperties = { ...btn, background: 'transparent', color: ink, border: `1.5px solid ${borderC}`, boxShadow: 'none' };
  const tint = isDark ? '#E5A93C' : '#9A5A14';

  return (
    <div style={{ background: pageBg, color: ink, fontFamily: SANS, minHeight: '100vh', position: 'relative', overflowX: 'hidden' }}>
      <SiteBackdrop />
      <style>{`
        .mcs-cta:hover { filter: brightness(1.08); transform: translateY(-1px); }
        .mcs-btn { transition: filter .2s, transform .2s; }
        .mcs-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
        .mcs-details summary { cursor: pointer; min-height: 44px; display: flex; align-items: center; }
        .mcs-btn:focus-visible, .mcs-details summary:focus-visible { outline: 2px solid ${accent}; outline-offset: 3px; }
        .mcs-hero { display: grid; gap: clamp(28px, 5vw, 56px); grid-template-columns: 1.05fr 0.95fr; align-items: center; position: relative; }
        .mcs-glow { position: absolute; inset: -10% -6%; z-index: 0; pointer-events: none; transition: filter .5s ease; filter: blur(0);
          background: radial-gradient(ellipse at 78% 40%, ${isDark ? 'rgba(196,145,58,0.22)' : 'rgba(196,145,58,0.26)'}, transparent 60%), radial-gradient(ellipse at 10% 80%, ${isDark ? 'rgba(120,80,170,0.25)' : 'rgba(74,50,96,0.12)'}, transparent 55%); }
        .mcs-hero:has(.mcs-fg:hover) .mcs-glow { filter: blur(14px); }
        .mcs-media { position: relative; border-radius: 28px; overflow: hidden; border: 1px solid ${borderC}; aspect-ratio: 5 / 4; background: #1b1424; box-shadow: 0 24px 60px rgba(30,15,50,${isDark ? '0.55' : '0.22'}); }
        .mcs-media video, .mcs-media img.mcs-poster { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .mcs-media .mcs-obj { position: absolute; pointer-events: none; filter: drop-shadow(0 8px 14px rgba(0,0,0,.4)); }
        .mcs-step { display: grid; grid-template-columns: 44px 1fr; gap: 16px; position: relative; }
        .mcs-step::before { content: ''; position: absolute; left: 21px; top: 44px; bottom: -16px; width: 2px; background: ${borderC}; }
        .mcs-step:last-child::before { display: none; }
        .mcs-num { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-family: ${SANS}; background: ${isDark ? GOLD : PLUM}; color: ${isDark ? '#1a1410' : '#fff'}; }
        .mcs-bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 60; display: none; align-items: center; justify-content: space-between; gap: 12px;
          padding: 10px 16px calc(10px + env(safe-area-inset-bottom)); background: ${isDark ? 'rgba(13,10,18,0.92)' : 'rgba(249,245,239,0.94)'}; backdrop-filter: blur(10px); border-top: 1px solid ${borderC}; transform: translateY(110%); transition: transform .3s ease; }
        .mcs-bar.on { transform: none; }
        @media (max-width: 860px) {
          .mcs-hero { grid-template-columns: 1fr; text-align: center; }
          .mcs-hero .mcs-actions { justify-content: center; }
          .mcs-glow { filter: blur(6px); }
          .mcs-hero:has(.mcs-fg:hover) .mcs-glow { filter: blur(6px); }
          .mcs-bar { display: flex; padding-right: 84px; }
          .mcs-pad { padding-bottom: 76px; }
        }
        @media (prefers-reduced-motion: reduce) { .mcs-media video { display: none; } .mcs-btn, .mcs-glow, .mcs-bar { transition: none; } }
      `}</style>

      <div style={{ position: 'relative', zIndex: 50 }}>
        <SiteHeader palette={palette} onToggleTheme={toggleTheme} links={siteNav()} cta={{ label: 'Enter Mind Gym →', href: '/mindgym' }} />
      </div>

      <main className="mcs-pad" style={{ position: 'relative', zIndex: 2 }}>
        {/* 1 · Hero */}
        <section style={{ ...shell, paddingTop: 'clamp(32px, 5vw, 64px)', paddingBottom: 'clamp(40px, 6vw, 72px)' }}>
          <div className="mcs-hero">
            <div className="mcs-glow" aria-hidden="true" />
            <div className="mcs-fg" style={{ position: 'relative', zIndex: 1 }}>
              <p style={eyebrow}>Flagship course by Sim Katyal</p>
              <h1 style={{ ...h2, fontSize: 'clamp(40px, 6vw, 70px)', margin: '14px 0 0', lineHeight: 1.05 }}>{FLAGSHIP.name}</h1>
              <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 'clamp(22px, 2.8vw, 30px)', color: accent, margin: '10px 0 0' }}>{FLAGSHIP.tagline}</p>
              <p style={{ ...body, fontSize: 18, maxWidth: 560, margin: '20px auto 0 0' }}>
                A step-by-step programme that trains focus, calm and awareness, from your first slow breaths to ten minutes of complete mental silence. For anyone who wants a real practice to follow, not just something to listen to.
              </p>
              <div className="mcs-actions" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
                <a className="mcs-btn mcs-cta" href={BUY.href} style={btn}>{BUY.label} →</a>
                <a className="mcs-btn" href="#path" style={btnGhost}>See the path</a>
              </div>
              <p style={{ ...body, fontSize: 14.5, marginTop: 16 }}>{BUY.priceLine()}<br />{BUY.memberLine()}</p>
            </div>
            <div className="mcs-fg" style={{ position: 'relative', zIndex: 1 }}>
              <div className="mcs-media">
                <img className="mcs-poster" src={`${IMG}/banner.webp`} width={1600} height={640} alt="" aria-hidden="true" />
                <video src={`${IMG}/hero.mp4`} poster={`${IMG}/banner.webp`} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} />
                <img className="mcs-obj" src={`${IMG}/bowl.webp`} width={520} height={429} alt="A singing bowl" style={{ width: '30%', left: '5%', bottom: '5%' }} loading="eager" />
                <img className="mcs-obj" src={`${IMG}/candle-on.webp`} width={800} height={667} alt="A lit candle" style={{ width: '24%', right: '6%', bottom: '4%' }} loading="eager" />
              </div>
            </div>
          </div>
        </section>

        {/* 2 · What it trains */}
        <section style={{ background: band, padding: `${sectionPad} 0` }}>
          <div style={shell}>
            <p style={eyebrow}>What you train</p>
            <h2 style={h2}>Three skills, built round by round.</h2>
            <div className="mcs-grid" style={{ marginTop: 28 }}>
              {TRAINS.map((s) => (
                <div key={s.title} style={card}>
                  <h3 style={{ fontFamily: SERIF, fontSize: 30, fontWeight: 500, margin: 0, color: accent }}>{s.title}</h3>
                  <p style={{ ...body, fontSize: 15.5, marginTop: 8 }}>{s.text}</p>
                </div>
              ))}
            </div>
            <p style={{ ...body, fontSize: 14.5, marginTop: 18 }}>Results vary from person to person. The course gives you the structure; the practice is yours.</p>
          </div>
        </section>

        {/* 3 · Who it is for */}
        <section style={{ ...shell, padding: `${sectionPad} clamp(20px, 5vw, 48px)` }}>
          <div className="mcs-grid" style={{ alignItems: 'center', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 36 }}>
            <div>
              <p style={eyebrow}>Who it is for</p>
              <h2 style={h2}>If your mind will not sit still, start here.</h2>
              <ul style={{ ...body, listStyle: 'none', padding: 0, margin: '20px 0 0', display: 'grid', gap: 12 }}>
                {FOR_YOU.map((x) => (
                  <li key={x} style={{ display: 'flex', gap: 10 }}><span style={{ color: accent, fontWeight: 800 }} aria-hidden="true">✓</span> {x}</li>
                ))}
              </ul>
              <p style={{ ...body, fontSize: 14.5, marginTop: 18 }}>{NOT_FOR}</p>
            </div>
            <img src={`${IMG}/ritual-objects.webp`} width={900} height={600} loading="lazy" decoding="async"
              alt="Meditation objects arranged together: a singing bowl, tingsha bells, a flute and candles"
              style={{ width: '100%', height: 'auto', borderRadius: 24, border: `1px solid ${borderC}` }} />
          </div>
        </section>

        {/* 4 · The path */}
        <section id="path" style={{ background: band, padding: `${sectionPad} 0`, scrollMarginTop: 72 }}>
          <div style={{ ...shell, maxWidth: 820 }}>
            <p style={eyebrow}>The path</p>
            <h2 style={h2}>A bootcamp, then two phases.</h2>
            <p style={{ ...body, marginTop: 14 }}>
              You cannot hold an advanced practice if you cannot hold your attention on one thing for thirty seconds. So the course is sequential, and the app keeps you honest.
            </p>
            <div style={{ marginTop: 32, display: 'grid', gap: 16 }}>
              {PATH.map((s, i) => (
                <div key={s.title} className="mcs-step">
                  <div className="mcs-num" aria-hidden="true">{i + 1}</div>
                  <div style={{ ...card, padding: '18px 22px' }}>
                    <p style={{ ...eyebrow, color: tint }}>{s.tag}</p>
                    <h3 style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 500, margin: '6px 0 6px', color: ink }}>{s.title}</h3>
                    <p style={{ ...body, fontSize: 15.5 }}>{s.text}</p>
                    {s.items.length > 0 && (
                      <ul style={{ ...body, fontSize: 15, margin: '12px 0 0', paddingLeft: 20, display: 'grid', gap: 4 }}>
                        {s.items.map((t) => <li key={t}>{t}</li>)}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5 · A day of practice */}
        <section style={{ ...shell, padding: `${sectionPad} clamp(20px, 5vw, 48px)` }}>
          <div className="mcs-grid" style={{ alignItems: 'center', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 36 }}>
            <div style={{ textAlign: 'center' }}>
              <img src={`${IMG}/lantern-on.webp`} width={560} height={875} loading="lazy" decoding="async" alt="A glowing lantern"
                style={{ width: 'min(260px, 60%)', height: 'auto', filter: 'drop-shadow(0 12px 28px rgba(196,145,58,0.35))' }} />
            </div>
            <div>
              <p style={eyebrow}>A day of practice</p>
              <h2 style={h2}>Ten to fifteen minutes.</h2>
              <ol style={{ ...body, listStyle: 'none', padding: 0, margin: '20px 0 0', display: 'grid', gap: 14 }}>
                {DAY.map((d, i) => (
                  <li key={d.title} style={{ display: 'flex', gap: 14 }}>
                    <span className="mcs-num" style={{ width: 36, height: 36, flex: 'none', fontSize: 15 }} aria-hidden="true">{i + 1}</span>
                    <span><strong style={{ color: ink }}>{d.title}.</strong> {d.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 6 · Rules + included */}
        <section style={{ background: band, padding: `${sectionPad} 0` }}>
          <div style={shell}>
            <p style={eyebrow}>Three rules. No shortcuts.</p>
            <h2 style={h2}>How the training keeps you honest.</h2>
            <div className="mcs-grid" style={{ marginTop: 28 }}>
              {RULES.map((s, i) => (
                <div key={s.title} style={card}>
                  <div style={{ fontFamily: SERIF, fontSize: 40, lineHeight: 1, color: accent, fontWeight: 400 }} aria-hidden="true">{i + 1}</div>
                  <h3 style={{ fontFamily: SANS, fontSize: 17, fontWeight: 700, margin: '10px 0 6px', color: ink }}>{s.title}</h3>
                  <p style={{ ...body, fontSize: 15 }}>{s.text}</p>
                </div>
              ))}
            </div>

            <h2 style={{ ...h2, marginTop: 'clamp(40px, 6vw, 72px)' }}>What is included</h2>
            <div className="mcs-grid" style={{ marginTop: 24 }}>
              {INCLUDED.map(([t, d]) => (
                <div key={t} style={card}>
                  <h3 style={{ fontFamily: SANS, fontSize: 17, fontWeight: 700, margin: '0 0 6px', color: ink }}>{t}</h3>
                  <p style={{ ...body, fontSize: 15 }}>{d}</p>
                </div>
              ))}
            </div>
            <div style={{ ...card, marginTop: 20, display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
              <img src={`${IMG}/emblem.webp`} width={640} height={640} loading="lazy" decoding="async" alt="Meditation Studio emblem" style={{ width: 96, height: 96, flex: 'none' }} />
              <div style={{ flex: '1 1 260px' }}>
                <h3 style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 500, margin: 0, color: ink }}>Or get it with all of Adult Mind Gym</h3>
                <p style={{ ...body, fontSize: 15, marginTop: 6 }}>{plan.pitch}</p>
                <ul style={{ ...body, fontSize: 15, listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 6 }}>
                  {WITH_MEMBERSHIP.map((x) => (
                    <li key={x} style={{ display: 'flex', gap: 10 }}><span style={{ color: accent, fontWeight: 800 }} aria-hidden="true">✓</span> {x}</li>
                  ))}
                </ul>
                <p style={{ marginTop: 16 }}><a className="mcs-btn" href={FLAGSHIP.memberHref} style={{ ...btnGhost, minHeight: 44, padding: '0 22px', fontSize: 15 }}>See Adult Mind Gym plans</a></p>
              </div>
            </div>
          </div>
        </section>

        {/* 7 · About Sim */}
        <section style={{ ...shell, padding: `${sectionPad} clamp(20px, 5vw, 48px)` }}>
          <div className="mcs-grid" style={{ alignItems: 'center', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 36 }}>
            <img src="/marketing/sim.webp" width={860} height={900} loading="lazy" decoding="async" alt="Sim Katyal, who teaches the Meditation Course"
              style={{ width: '100%', maxWidth: 360, height: 'auto', borderRadius: 28, border: `1px solid ${borderC}`, margin: '0 auto' }} />
            <div>
              <p style={eyebrow}>Your teacher</p>
              <h2 style={h2}>Sim Katyal</h2>
              <p style={{ ...body, marginTop: 14 }}>
                Sim teaches presence, healing and transformation at Soulful Intelligence Studio. For a decade she has studied and practised every teaching against her own experience before teaching it to anyone else, and she built this course as a disciplined, structured path for the mind.
              </p>
              <p style={{ marginTop: 16 }}><a className="mcs-btn" href="/aboutus" style={{ ...btnGhost, minHeight: 44, padding: '0 22px', fontSize: 15 }}>Read Sim&rsquo;s story</a></p>
            </div>
          </div>
        </section>

        {/* 8 · Honest note */}
        <section style={{ ...shell, paddingBottom: sectionPad }}>
          <div style={{ ...card, maxWidth: 760, margin: '0 auto' }}>
            <p style={eyebrow}>An honest note</p>
            <h2 style={{ ...h2, fontSize: 26 }}>About the language in this course</h2>
            <p style={{ ...body, marginTop: 14 }}>
              This course teaches concentration practices and, in Phase 2, personal observation experiments. Terms such as &ldquo;brainwave state&rdquo; and &ldquo;energy&rdquo; describe what practitioners experience and how the programme is organised. The course does not claim that brain activity is measured or controlled, or that attention can physically move objects. Sensations you notice are personal, subjective experience.
            </p>
          </div>
        </section>

        {/* 9 · FAQ */}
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

        {/* 10 · Final call */}
        <section style={{ ...shell, paddingBottom: sectionPad }}>
          <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 32, textAlign: 'center', padding: 'clamp(44px, 7vw, 80px) 24px', background: '#1b1424', color: '#F4EEE6' }}>
            <img src={`${IMG}/banner.webp`} width={1600} height={640} loading="lazy" decoding="async" alt="" aria-hidden="true"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }} />
            <div style={{ position: 'relative' }}>
              <h2 style={{ ...h2, color: '#F4EEE6', maxWidth: 640, margin: '0 auto' }}>Your mind is a muscle. Put it in the gym.</h2>
              <p style={{ ...body, color: 'rgba(244,238,230,0.85)', margin: '14px auto 0', maxWidth: 520 }}>{BUY.priceLine()}</p>
              <p style={{ marginTop: 26 }}><a className="mcs-btn mcs-cta" href={BUY.href} style={{ ...btn, background: GOLD, color: '#1a1410' }}>{BUY.label} →</a></p>
            </div>
          </div>
        </section>
      </main>

      {/* Sticky buy bar, phones only */}
      <div className={`mcs-bar${showBar ? ' on' : ''}`} aria-hidden={!showBar}>
        <div style={{ lineHeight: 1.25 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: ink }}>Meditation Course</div>
          <div style={{ fontSize: 13, color: inkSub }}>{BUY.priceShort()}</div>
        </div>
        <a className="mcs-btn mcs-cta" href={BUY.href} tabIndex={showBar ? 0 : -1} style={{ ...btn, minHeight: 46, padding: '0 18px', fontSize: 15, whiteSpace: 'nowrap' }}>{BUY.label}</a>
      </div>

      <SiteFooter palette={palette} />
    </div>
  );
}
