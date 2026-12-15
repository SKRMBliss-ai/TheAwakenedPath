import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { usePageSeo } from '../../lib/seo';
import { useSiteTheme } from '../../lib/siteTheme';
import { SiteHeader, SiteFooter } from '../../components/site/SiteChrome';
import { siteNav } from '../../components/site/siteNav';
import EmojiBackdrop from '../../components/site/EmojiBackdrop';
import { usePageView } from '../../lib/analytics';
import { BootcampWeek, DayStrip, FocusPicture, Ladder, TryRound, VISUALS_CSS } from './MeditationCourseVisuals';
import { INTRO_VIDEO_ID } from '../courses/meditation/components/IntroVideo';
import { CURRENCY, FLAGSHIP, priceOf, product, refundOf } from '../catalog/catalog';
import { COURSE_PLAYLIST_ID } from '../../config/studios';
import { PlaylistVideos } from '../videos/PlaylistVideos';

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
const PLUM = '#50727A';
const IMG = '/SoulfulStudios/Meditation';

// The one buy button and the price lines under it (all from the catalogue).
// The pale plum also seen behind the small icons.
const LAVENDER = '#E2DDE7';
const MAUVE = '#A498A7';

const BUY = {
  label: 'Buy the course',
  href: FLAGSHIP.unlockHref,
  priceLine: () => `${priceOf('meditation_course')}, paid once and yours to keep. Course only. ${refundOf('meditation_course')}`,
  memberLine: () => `Or get it with Adult Mind Gym: ${priceOf('membership_monthly')}/month or ${priceOf('membership_yearly')}/year, while you are a member.`,
  priceShort: () => `${priceOf('meditation_course')} once`,
};

const FOR_YOU = [
  'You know your attention is scattered and want a structure, not just a track to listen to.',
  'You have tried meditation apps and want something you can measure round by round.',
  'You like clear rules, steady progress and doing a little each day.',
];
const NOT_FOR = 'It is not a quick fix or a therapy. It is an educational concentration programme, 10 to 15 minutes a day, over months.';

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

  const [playIntro, setPlayIntro] = useState(false);
  const course = product('meditation_course');
  // People who already have the course get a way in instead of a price.
  const { profile, isPremiumUser } = useAuth();
  const owns = isPremiumUser || !!profile?.purchasedCourses?.some((c) => c === 'meditation_course' || c === 'all_access');
  const cta = owns ? { label: 'Open your course', href: '/mindgym?tab=meditation-course' } : BUY;
  const plan = product('membership_monthly');
  usePageSeo({
    title: 'The Meditation Course: Train Focus, Calm and Awareness | Mind Gym',
    description: `A step-by-step meditation course by Sim Katyal inside Mind Gym: a 7-day bootcamp, then ten exercises that build focus from calm breathing to ten minutes of mental silence. Buy it once for ${priceOf('meditation_course')}, or get it with Adult Mind Gym. ${refundOf('meditation_course')}`,
    url: 'https://www.skrmblissai.in/meditation-course',
    image: `https://www.skrmblissai.in${IMG}/ritual-objects.webp`,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'The Meditation Course',
      description: 'A step-by-step concentration and meditation programme inside the Mind Gym app: a 7-day bootcamp, Phase 1 Core Concentration (ten exercises), then Phase 2 Applied Energy and Subtle Kinetic Training, taught as observation and experiment.',
      url: 'https://www.skrmblissai.in/meditation-course',
      image: `https://www.skrmblissai.in${IMG}/ritual-objects.webp`,
      provider: { '@type': 'Organization', name: 'Soulful Mind Studio', sameAs: 'https://www.skrmblissai.in' },
      offers: {
        '@type': 'Offer',
        name: 'The Meditation Course (one-time purchase)',
        price: String(course.price[CURRENCY]),
        priceCurrency: CURRENCY,
        url: 'https://www.skrmblissai.in/meditation-course',
        availability: 'https://schema.org/InStock',
      },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT15M' },
    }, {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    }],
  });

  const ink = isDark ? '#EDE9E3' : '#2A2118';
  const inkSub = isDark ? 'rgba(237,233,227,0.76)' : '#5E4B3A';
  const pageBg = isDark ? '#0D0A12' : '#F9F5EF';
  const cardBg = isDark ? 'rgba(255,255,255,0.045)' : '#FFFFFF';
  const borderC = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(196,181,160,0.5)';
  const accent = isDark ? '#E0AC55' : PLUM;
  const band = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(80,114,122,0.05)';

  const eyebrow: React.CSSProperties = { fontFamily: SANS, fontSize: 11.5, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: accent, margin: 0 };
  const h2: React.CSSProperties = { fontFamily: SERIF, fontSize: 'clamp(29px, 3.8vw, 44px)', fontWeight: 500, lineHeight: 1.15, color: ink, margin: '12px 0 0', letterSpacing: '-0.01em' };
  const body: React.CSSProperties = { fontFamily: SANS, fontSize: 16, lineHeight: 1.7, color: inkSub, margin: 0 };
  const shell: React.CSSProperties = { maxWidth: 1060, margin: '0 auto', padding: '0 clamp(20px, 5vw, 48px)' };
  const sectionPad = 'clamp(48px, 7vw, 88px)';
  const card: React.CSSProperties = { background: cardBg, border: `1px solid ${borderC}`, borderRadius: 24, padding: 'clamp(20px, 3vw, 28px)' };
  const btn: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 52, padding: '0 30px', borderRadius: 999,
    background: isDark ? GOLD : PLUM, color: isDark ? '#1a1410' : '#fff', fontWeight: 700, fontSize: 16.5, textDecoration: 'none', fontFamily: SANS,
    boxShadow: isDark ? '0 8px 28px rgba(196,145,58,0.28)' : '0 8px 28px rgba(80,114,122,0.28)',
  };
  const btnGhost: React.CSSProperties = { ...btn, background: 'transparent', color: ink, border: `1.5px solid ${borderC}`, boxShadow: 'none' };

  return (
    <div style={{ background: pageBg, color: ink, fontFamily: SANS, minHeight: '100vh', position: 'relative', overflowX: 'hidden',
      ...({ '--ink': ink, '--sub': inkSub, '--card': cardBg, '--solid': isDark ? '#17121f' : '#FFFFFF', '--line': borderC, '--face': isDark ? cardBg : MAUVE, '--face-ink': isDark ? accent : '#241E24', '--accent': accent, '--on-accent': isDark ? '#1a1410' : '#fff' } as React.CSSProperties) }}>
      <EmojiBackdrop set="meditation" />
      <style>{`
        .mcs-cta:hover { filter: brightness(1.08); transform: translateY(-1px); }
        .mcs-btn { transition: filter .2s, transform .2s; }
        .mcs-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
        .mcs-details summary { cursor: pointer; min-height: 44px; display: flex; align-items: center; }
        .mcs-btn:focus-visible, .mcs-details summary:focus-visible { outline: 2px solid ${accent}; outline-offset: 3px; }
        .mcs-hero { position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; min-height: min(86vh, 760px); text-align: center; background: ${isDark ? '#141019' : '#EFE5D4'}; }
        .mcs-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: blur(3px) saturate(1.05); transform: scale(1.06); }
        .mcs-veil { position: absolute; inset: 0; background: radial-gradient(ellipse 68% 62% at 50% 44%, ${isDark ? 'rgba(13,10,18,0.86), rgba(13,10,18,0.55) 70%, rgba(13,10,18,0.35)' : 'rgba(250,245,235,0.92), rgba(250,245,235,0.66) 68%, rgba(250,245,235,0.18)'} 100%), linear-gradient(to bottom, transparent 74%, ${pageBg} 100%); }
        .mcs-obj { position: absolute; z-index: 1; pointer-events: none; filter: drop-shadow(0 14px 20px rgba(60,35,10,.35)); }
        .mcs-title { font-family: ${SERIF}; font-weight: 600; font-size: clamp(42px, 6.2vw, 80px); line-height: 1.04; letter-spacing: -0.015em; color: ${ink}; margin: 18px 0 0; text-shadow: 0 2px 22px ${isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,250,240,0.9)'}; }
        .mcs-title em { display: block; font-style: italic; font-weight: 600; color: transparent; background: linear-gradient(100deg, ${isDark ? '#F3D08A, #C4913A 55%, #F3D08A' : '#50727A, #8A5A1E 55%, #50727A'}); -webkit-background-clip: text; background-clip: text; text-shadow: none; padding: 0 0.12em 0.1em; }
        .mcs-rule { width: 88px; height: 2px; margin: 18px auto 0; background: linear-gradient(90deg, transparent, ${GOLD}, transparent); }
        .mcs-hero .mcs-actions { justify-content: center; }
        .mcs-facts { list-style: none; padding: 0; margin: 20px 0 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
        .mcs-facts li { border: 1px solid ${borderC}; background: ${cardBg}; border-radius: 999px; padding: 8px 14px; font-size: 14px; font-weight: 600; }
        @media (max-width: 860px) { .mcs-facts { justify-content: center; } }
        .mcs-bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 60; display: none; align-items: center; justify-content: space-between; gap: 12px;
          padding: 10px 16px calc(10px + env(safe-area-inset-bottom)); background: ${isDark ? 'rgba(13,10,18,0.92)' : 'rgba(249,245,239,0.94)'}; backdrop-filter: blur(10px); border-top: 1px solid ${borderC}; transform: translateY(110%); transition: transform .3s ease; }
        .mcs-bar.on { transform: none; }
        @media (max-width: 860px) {
          .mcs-hero { min-height: 0; }
          .mcs-obj { opacity: .9; }
          .mcs-bar { display: flex; padding-right: 84px; }
          .mcs-pad { padding-bottom: 76px; }
        }
        @media (prefers-reduced-motion: reduce) { video.mcs-bg { display: none; } .mcs-btn, .mcs-bar { transition: none; } }
      `}</style>

      <style>{VISUALS_CSS}</style>

      <div style={{ position: 'relative', zIndex: 50 }}>
        <SiteHeader palette={palette} onToggleTheme={toggleTheme} links={siteNav()} cta={{ label: 'Open the app', href: '/mindgym' }} />
      </div>

      <main className="mcs-pad" style={{ position: 'relative', zIndex: 2 }}>
        {/* 1 · Hero: the calm loop, softly blurred, with the headline on it */}
        <section className="mcs-hero">
          <img className="mcs-bg" src={`${IMG}/ritual-objects.webp`} width={1600} height={640} alt="" aria-hidden="true" />
          <video className="mcs-bg" src={`${IMG}/calm-loop.mp4`} poster={`${IMG}/ritual-objects.webp`} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} />
          <div className="mcs-veil" aria-hidden="true" />
          <img className="mcs-obj" src={`${IMG}/bowl.webp`} width={520} height={429} alt="" aria-hidden="true" style={{ width: 'clamp(90px, 17vw, 260px)', height: 'auto', left: '3%', bottom: '4%' }} loading="eager" />
          <img className="mcs-obj" src={`${IMG}/candle-on.webp`} width={800} height={667} alt="" aria-hidden="true" style={{ width: 'clamp(84px, 14vw, 220px)', height: 'auto', right: '3%', bottom: '3%' }} loading="eager" />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 960, padding: 'clamp(40px, 6vw, 76px) 22px clamp(96px, 12vw, 120px)' }}>
            <p style={eyebrow}>The Meditation Course · by Sim Katyal</p>
            <h1 className="mcs-title">Your mind is a muscle. <em>Train it.</em></h1>
            <div className="mcs-rule" aria-hidden="true" />
            <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 'clamp(22px, 3vw, 32px)', color: accent, margin: '16px 0 0' }}>We train our bodies. When did you last train your focus?</p>
            <p style={{ ...body, fontSize: 18, maxWidth: 560, margin: '16px auto 0', color: ink }}>
              A step-by-step course you practise in the app. 10 to 15 minutes a day, from counting backwards to ten minutes of mental silence.
            </p>
            <ul className="mcs-facts">
              {['10 to 15 min a day', '7-day starter week', '10 levels to unlock'].map((f) => <li key={f}>{f}</li>)}
            </ul>
            <div className="mcs-actions" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
              <a className="mcs-btn mcs-cta" href={cta.href} style={btn}>{cta.label} →</a>
              <a className="mcs-btn" href="#try" style={{ ...btnGhost, background: cardBg }}>Try 30 seconds free</a>
            </div>
            <p style={{ ...body, fontSize: 14.5, marginTop: 16, color: ink }}>{owns ? 'This course is already yours.' : <>{BUY.priceLine()}<br />{BUY.memberLine()}</>}</p>
          </div>
        </section>

        {/* Introduction video: the player loads only when pressed */}
        <section style={{ ...shell, paddingTop: sectionPad, paddingBottom: sectionPad, textAlign: 'center' }}>
          <p style={eyebrow}>Watch first</p>
          <h2 style={h2}>Meet the course.</h2>
          <div style={{ position: 'relative', maxWidth: 780, margin: '24px auto 0', aspectRatio: '16 / 9', borderRadius: 24, overflow: 'hidden', border: `1px solid ${borderC}`, background: '#1b1424' }}>
            {playIntro ? (
              <iframe src={`https://www.youtube-nocookie.com/embed/${INTRO_VIDEO_ID}?autoplay=1&rel=0`} title="Meditation Course introduction"
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
            ) : (
              <button type="button" onClick={() => setPlayIntro(true)} aria-label="Play the course introduction" className="mcs-btn"
                style={{ position: 'absolute', inset: 0, width: '100%', padding: 0, border: 0, cursor: 'pointer', background: `center / cover url(https://i.ytimg.com/vi/${INTRO_VIDEO_ID}/hqdefault.jpg)` }}>
                <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', width: 72, height: 72, borderRadius: '50%', background: GOLD, color: '#1a1410', fontSize: 26 }}>▶</span>
              </button>
            )}
          </div>
        </section>

        {/* 2 · Why */}
        <section style={{ background: band, padding: `${sectionPad} 0`, scrollMarginTop: 72 }}>
          <div style={{ ...shell, textAlign: 'center' }}>
            <p style={eyebrow}>Why train your mind</p>
            <h2 style={h2}>Scattered now. Steady with practice.</h2>
            <FocusPicture />
            <p style={{ ...body, fontSize: 14.5, marginTop: 18 }}>Results vary from person to person. The course gives you the structure; the practice is yours.</p>
          </div>
        </section>

        {/* 3 · Try it */}
        <section id="try" style={{ padding: `${sectionPad} 0`, scrollMarginTop: 72 }}>
          <div style={{ ...shell, textAlign: 'center' }}>
            <p style={eyebrow}>Try it now</p>
            <h2 style={h2}>Can you stay with one thing for 30 seconds?</h2>
            <TryRound />
          </div>
        </section>

        <PlaylistVideos playlistId={COURSE_PLAYLIST_ID} heading="Free videos: meditation for beginners" exclude={[INTRO_VIDEO_ID]} oldestFirst>
          <a className="mcs-btn mcs-cta" href={cta.href} style={btn}>{cta.label} →</a>
        </PlaylistVideos>

        {/* 4 · A day */}
        <section style={{ background: band, padding: `${sectionPad} 0`, scrollMarginTop: 72 }}>
          <div style={{ ...shell, textAlign: 'center' }}>
            <p style={eyebrow}>Every day</p>
            <h2 style={h2}>Four simple steps, about 15 minutes.</h2>
            <DayStrip />
          </div>
        </section>

        {/* 5 · First week */}
        <section style={{ padding: `${sectionPad} 0`, scrollMarginTop: 72 }}>
          <div style={{ ...shell, textAlign: 'center' }}>
            <p style={eyebrow}>Your first week</p>
            <h2 style={h2}>The 7-day bootcamp.</h2>
            <BootcampWeek />
          </div>
        </section>

        {/* 6 · Levels */}
        <section id="path" style={{ background: band, padding: `${sectionPad} 0`, scrollMarginTop: 72 }}>
          <div style={{ ...shell, textAlign: 'center' }}>
            <p style={eyebrow}>After week one</p>
            <h2 style={h2}>Ten levels. Each one opens when you earn it.</h2>
            <p style={{ ...body, marginTop: 10 }}>Tap a card to flip it. The method is inside the course.</p>
            <Ladder />
            <p style={{ ...body, marginTop: 18 }}>Most dedicated practitioners take 3 to 6 months for these ten.</p>
            <p style={{ ...body, fontSize: 14.5, marginTop: 8 }}>After level 10, Phase 2 is taught as personal observation and experiment. Its lessons are still being written.</p>
            <p style={{ marginTop: 26 }}><a className="mcs-btn mcs-cta" href={cta.href} style={btn}>{cta.label} →</a></p>
          </div>
        </section>

        {/* 7 · Who it is for */}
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
              <img src="/SoulfulStudios/Mind/soulful-mind-studio-logo.webp" width={640} height={640} loading="lazy" decoding="async" alt="Soulful Mind Studio logo" style={{ width: 96, height: 96, flex: 'none', borderRadius: '50%' }} />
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
              style={{ width: '100%', maxWidth: 360, height: 'auto', background: isDark ? LAVENDER : MAUVE, borderRadius: 28, border: `1px solid ${borderC}`, margin: '0 auto' }} />
            <div>
              <p style={eyebrow}>Your teacher</p>
              <h2 style={h2}>Sim Katyal</h2>
              <p style={{ ...body, marginTop: 14 }}>
                Sim teaches presence, healing and transformation at Soulful Mind Studio. For a decade she has studied and practised every teaching against her own experience before teaching it to anyone else, and she built this course as a disciplined, structured path for the mind.
              </p>
              <p style={{ marginTop: 16 }}><a className="mcs-btn" href="/aboutus" style={{ ...btnGhost, minHeight: 44, padding: '0 22px', fontSize: 15 }}>Read Sim&rsquo;s story</a></p>
              <p style={{ marginTop: 16 }}><a className="mcs-btn mcs-cta" href={cta.href} style={btn}>{cta.label} →</a></p>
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
            <img src={`${IMG}/ritual-objects.webp`} width={1600} height={640} loading="lazy" decoding="async" alt="" aria-hidden="true"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }} />
            <div style={{ position: 'relative' }}>
              <h2 style={{ ...h2, color: '#F4EEE6', maxWidth: 640, margin: '0 auto' }}>Your mind is a muscle. Put it in the gym.</h2>
              <p style={{ ...body, color: 'rgba(244,238,230,0.85)', margin: '14px auto 0', maxWidth: 520 }}>{owns ? 'This course is already yours.' : BUY.priceLine()}</p>
              <p style={{ marginTop: 26 }}><a className="mcs-btn mcs-cta" href={cta.href} style={{ ...btn, background: GOLD, color: '#1a1410' }}>{cta.label} →</a></p>
            </div>
          </div>
        </section>
      </main>

      {/* Sticky buy bar, phones only */}
      <div className={`mcs-bar${showBar ? ' on' : ''}`} aria-hidden={!showBar}>
        <div style={{ lineHeight: 1.25 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: ink }}>Meditation Course</div>
          <div style={{ fontSize: 13, color: inkSub }}>{owns ? 'Already yours' : BUY.priceShort()}</div>
        </div>
        <a className="mcs-btn mcs-cta" href={cta.href} tabIndex={showBar ? 0 : -1} style={{ ...btn, minHeight: 46, padding: '0 18px', fontSize: 15, whiteSpace: 'nowrap' }}>{cta.label}</a>
      </div>

      <SiteFooter palette={palette} />
    </div>
  );
}
