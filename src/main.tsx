import { createRoot } from 'react-dom/client'
import './index.css'
import UntetheredApp from './UntetheredSoulApp'
import AboutJournal from './features/landing/AboutJournal'
import EmotionalHealthCheck from './features/landing/EmotionalHealthCheck'
import EmotionFeelingsCourse from './features/landing/EmotionFeelingsCourse'
import KidsMindGymSales from './features/landing/KidsMindGymSales'
import KidsChallengeFlyer from './features/landing/KidsChallengeFlyer'
import Policies from './features/landing/Policies'
import AboutUs from './features/landing/AboutUs'
import SoulfulHome from './features/landing/SoulfulHome'
import ContentHub from './features/content/ContentHub'
import ProgrammaticContentView from './features/content/ProgrammaticContentView'
import MasterKnowledgeHub from './features/content/MasterKnowledgeHub'
import ProgrammaticGlossaryView from './features/content/ProgrammaticGlossaryView'
import ProgrammaticVideoView from './features/content/ProgrammaticVideoView'
import EditorialIntelligenceView from './features/content/EditorialIntelligenceView'
import SiteWidgets from './components/site/SiteWidgets'
import NotFoundView from './components/site/NotFoundView'
import { matchGymRoute } from './features/gym/lib/gymRouter'
import { findMantra } from './features/mantras/mantraData'
import { AuthProvider } from './features/auth/AuthContext'
import { ThemeProvider } from './theme/ThemeSystem'
import { VoiceService } from './services/voiceService'
import { AchievementsProvider } from './features/achievements/useAchievements'
import { Component, type ReactNode, lazy, Suspense } from 'react'
import { track } from './lib/analytics'
import { installGlobalErrorReporting } from './lib/errorReporter'
import { CacheAdmin } from './features/practise/kids-v1/admin/CacheAdmin'

// Silence non-critical speech synthesis errors in development/unsupported environments
VoiceService.init();

// Was defined (with a comment saying crashes "surface in the admin
// Engagement Report") but never actually called anywhere — window.onerror
// and unhandledrejection were going uncaught. React ErrorBoundary crashes
// were still reported (ErrorBoundary.tsx calls reportError directly), but
// async throws and event-handler errors outside React's render cycle had no
// path to error_logs at all.
installGlobalErrorReporting();

// Monitor service worker registration for errors
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistration().then((reg) => {
    if (reg) {
      console.log('[ServiceWorker] Registered and ready');
      reg.onupdatefound = () => {
        const newWorker = reg.installing;
        if (newWorker) {
          newWorker.onstatechange = () => {
            if (newWorker.state === 'activated') {
              console.log('[ServiceWorker] Updated and activated');
            }
          };
        }
      };
    }
  }).catch((err) => {
    console.error('[ServiceWorker] Registration failed:', err);
  });
}

class ErrorBoundary extends Component<
  { children: ReactNode; featureName?: string },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode; featureName?: string }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: unknown) {
    console.error(`ErrorBoundary caught error in ${this.props.featureName || 'App'}:`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          background: '#0D0A12',
          color: '#EDE9E3',
          fontFamily: "'Outfit', system-ui, sans-serif",
          textAlign: 'center',
        }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32, marginBottom: 12, color: '#FFDF9E' }}>
            A Moment of Stillness
          </h2>
          <p style={{ maxWidth: 440, color: 'rgba(237,233,227,0.7)', fontSize: 15, marginBottom: 24, lineHeight: 1.6 }}>
            Something unexpected occurred while rendering this experience. Take a deep breath.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '12px 28px',
              borderRadius: 999,
              background: '#C4913A',
              color: '#1E1426',
              border: 'none',
              fontWeight: 800,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Route definitions for standalone landing pages
const isAboutJournalRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return p === '/aboutmindgym' || p === '/aboutmindgym/index.html'
    || p === '/aboutawakenedpath' || p === '/aboutawakenedpath/index.html';
})();

const isEmotionalHealthRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return p === '/knowyouremotionalhealth' || p === '/knowyouremotionalhealth/index.html';
})();

const isFeelingsCourseRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  // /checkout is the course page's own dedicated payment step, rendered by the
  // same component — it must resolve here rather than falling through to 404.
  return p === '/feelingsandemotioncourse' || p === '/feelingsandemotioncourse/index.html'
    || p === '/feelingsandemotioncourse/checkout';
})();

const isKidsChallengeRegisterRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  // Retired: the old donation-based 3-day challenge sign-up. Kids Mind Gym is
  // now a membership, so the old address goes to its page (hosting also
  // redirects it with a 301 in firebase.json).
  const retired = p === '/tiny-kids-transformations/register' || p === '/tiny-kids-transformations/register/index.html';
  if (retired) window.location.replace('/tiny-kids-transformations');
  return retired;
})();

// The printable flyer (KidsChallengeFlyer.tsx) still exists and still works —
// it lost its route entirely when /kidschallenge was renamed to
// /tiny-kids-transformations, since only the register and hub routes were
// carried over. Nothing else in the app links to it (confirmed by grep), so
// this had gone silently unreachable rather than erroring.
const isKidsChallengeFlyerRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return p === '/tiny-kids-transformations/flyer' || p === '/tiny-kids-transformations/flyer/index.html';
})();

const isKidsChallengeRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return p === '/tiny-kids-transformations' || p === '/tiny-kids-transformations/index.html';
})();

const isAboutUsRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return p === '/about-us' || p === '/about-us/index.html' || p === '/aboutus';
})();

const isMeditationCourseRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return p === '/meditation-course' || p === '/meditation-course/index.html';
})();

const isPoliciesRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return p === '/policies' || p === '/policies/index.html';
})();

// The one page where everything is bought. Old checkout URLs forward here.
const isPricingRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const forward: Record<string, string> = {
    '/mantras/lifetime-pass/checkout': 'mantra_lifetime_pass',
    '/meditation-music/checkout': 'meditation_music_pass',
    '/meditation-music/lifetime-pass/checkout': 'meditation_music_pass',
    '/feelingsandemotioncourse/checkout': 'emotion_feelings_course',
  };
  if (forward[p]) { window.location.replace(`/pricing?select=${forward[p]}`); return true; }
  return p === '/pricing' || p === '/pricing/index.html';
})();

// Soulful Mantra Studio: /mantras (library) and /mantras/<slug> (one mantra).
// An unknown slug is left unmatched so it falls through to the 404 below.
const mantraRoute = (() => {
  if (typeof window === 'undefined') return null;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  type R = { slug?: string; view?: 'pass' | 'order' | 'music' | 'musichub' };
  if (p === '/meditation-music' || p === '/meditation-music/index.html') return { view: 'musichub' } as R;
  if (p === '/meditation-music/lifetime-pass' || p === '/meditation-music/lifetime-pass/index.html') return { view: 'music' } as R;
  if (p === '/mantras' || p === '/mantras/index.html') return {} as R;
  if (p === '/mantras/lifetime-pass' || p === '/mantras/lifetime-pass/index.html') return { view: 'pass' } as R;
  if (p === '/mantras/lifetime-pass/checkout') return { view: 'order' } as R;
  const m = p.match(/^\/mantras\/([a-z0-9-]+)(?:\/index\.html)?$/);
  return m && findMantra(m[1]) ? ({ slug: m[1] } as R) : null;
})();

// Share link for one mantra (YouTube descriptions): /listen/<slug>. Opens the mantra library
// with that mantra first, so it and the next two are free to play, and the rest stay locked.
const listenSlug = (() => {
  if (typeof window === 'undefined') return null;
  const m = window.location.pathname.replace(/\/+$/, '').toLowerCase().match(/^\/listen\/([a-z0-9-]+)$/);
  return m && findMantra(m[1]) ? m[1] : null;
})();

// Master Knowledge Platform route matching (/knowledge, /learn, /editorial, /glossary/:term, /videos/:id, /guides/:slug)
const knowledgeInfo = (() => {
  if (typeof window === 'undefined') return { type: 'none', slug: null };
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();

  if (p === '/editorial' || p === '/editorial/index.html' || p === '/knowledge/editorial') {
    return { type: 'editorial', slug: null };
  }
  if (p === '/knowledge' || p === '/knowledge/index.html' || p === '/learn' || p === '/learn/index.html') {
    return { type: 'knowledgeHub', slug: null };
  }
  if (p === '/guides' || p === '/guides/index.html') {
    return { type: 'contentHub', slug: null };
  }
  if (p.startsWith('/glossary/')) {
    const slug = p.split('/').pop() || null;
    return { type: 'glossary', slug };
  }
  if (p.startsWith('/videos/')) {
    const slug = p.split('/').pop() || null;
    return { type: 'video', slug };
  }
  if (p.startsWith('/guides/') || p.startsWith('/learn/')) {
    const slug = p.split('/').pop() || null;
    return { type: 'guide', slug };
  }
  return { type: 'none', slug: null };
})();

// Brand home (Soulful Intelligence umbrella) — the ROOT of skrmblissai.in
const isHomeRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return p === '' || p === '/index.html';
})();

// The Mind Gym app itself. This is the ONLY path that should fall through to the
// app render below — every other real path is either matched explicitly above or
// shipped as a static file (/twinsouls, /emotions, /habitquest2026,
// /kids-adventure, /og,
// /assets), which Hosting serves directly without ever reaching this bundle.
// Anything else is a bad URL and must render NotFoundView rather than silently
// showing the app on top of the home page's prerendered HTML.
const isMindGymRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return p === '/mindgym' || p === '/mindgym/index.html';
})();

// MY BEST EVERY DAY — the Practice Gym. The whole /mindgymfor* family is matched
// as ONE branch and handed to <GymApp>, which owns which gym is showing and
// navigates between them client-side. Matching each URL separately here would
// mean a full page reload on every move between gyms, and three duplicate
// application shells. Disjoint from isMindGymRoute above, which is an exact
// match on /mindgym, so the existing app is unaffected.
const gymRoute = (() => {
  if (typeof window === 'undefined') return null;
  return matchGymRoute(window.location.pathname);
})();

// Mind Gym for Kids content admin (stories, feelings and thoughts, games,
// teaching words). Checked before gymRoute, which only matches whole paths
// and would send /mindgymforkidsv1/admin to the 404 below.
const isKidsAdminRoute = (() => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return p === '/mindgymforkids/admin' || p.startsWith('/mindgymforkids/admin/');
})();

// Admin cache panel access via ?admin=<token> query parameter
const isAdminRoute = (() => {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return !!params.get('admin');
})();

// Track /mindgym (main app) visits
if (!isAboutJournalRoute && !isEmotionalHealthRoute && !isFeelingsCourseRoute && !isPoliciesRoute && !isAboutUsRoute && !isMeditationCourseRoute && !isHomeRoute && typeof window !== 'undefined') {
  const p = window.location.pathname.toLowerCase();
  if (p === '/mindgym' || p === '/mindgym/') {
    track('PAGE_VISIT_APP', '', '/mindgym');
  }
}

const root = createRoot(document.getElementById('root')!);


// DEV-ONLY visual harness for the practice-path components. The real screens
// sit behind auth; this renders them against sample data so layout can be
// checked without signing in. import.meta.env.DEV is false in any production
// build, so this branch and its import are tree-shaken away entirely.
const isPracticePreviewRoute = import.meta.env.DEV
  && typeof window !== 'undefined'
  && window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/__practice-preview';

// DEV-ONLY: the two sound libraries without signing in (tree-shaken from builds).
const isLibraryPreviewRoute = import.meta.env.DEV
  && typeof window !== 'undefined'
  && window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/__library-preview';

if (isLibraryPreviewRoute) {
  const Libs = lazy(() => import('./features/catalog/Libraries').then((m) => ({
    default: () => {
      const q = new URLSearchParams(window.location.search);
      const guest = q.get('guest') === '1';
      return q.get('lib') === 'sounds' ? <m.SacredSoundsLibrary previewAsGuest={guest} /> : <m.MantraLibrary previewAsGuest={guest} previewAsOwner={q.get('owner') === '1'} />;
    },
  })));
  root.render(
    <AuthProvider><ThemeProvider><Suspense fallback={null}><div style={{ minHeight: '100vh', background: 'var(--bg-color)' }}><Libs /></div></Suspense></ThemeProvider></AuthProvider>,
  );
} else if (isAdminRoute) {
  root.render(
    <ErrorBoundary featureName="CacheAdmin">
      <ThemeProvider>
        <CacheAdmin />
      </ThemeProvider>
    </ErrorBoundary>,
  );
} else if (isPracticePreviewRoute) {
  const PracticePathPreview = lazy(() => import('./features/practice-path/__preview'));
  root.render(
    <Suspense fallback={<div style={{ padding: 40, color: '#888' }}>Loading preview…</div>}>
      <PracticePathPreview />
    </Suspense>,
  );
} else if (listenSlug) {
  const Libs = lazy(() => import('./features/catalog/Libraries').then((m) => ({
    default: () => <m.MantraLibrary featured={listenSlug} />,
  })));
  root.render(
    <ErrorBoundary featureName="MantraListen">
      <AuthProvider><ThemeProvider><Suspense fallback={null}>
        <div style={{ minHeight: '100vh', background: 'var(--bg-color)' }}><Libs /></div>
      </Suspense></ThemeProvider></AuthProvider>
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (isHomeRoute) {
  root.render(
    <ErrorBoundary featureName="SoulfulHome">
      <SoulfulHome />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (isAboutJournalRoute) {
  root.render(
    <ErrorBoundary featureName="AboutJournal">
      <AboutJournal />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (isEmotionalHealthRoute) {
  root.render(
    <ErrorBoundary featureName="EmotionalHealthCheck">
      <EmotionalHealthCheck />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (isFeelingsCourseRoute) {
  root.render(
    <ErrorBoundary featureName="EmotionFeelingsCourse">
      <EmotionFeelingsCourse />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (isKidsChallengeRegisterRoute) {
  // Redirecting (see isKidsChallengeRegisterRoute); render nothing meanwhile.
} else if (isKidsChallengeFlyerRoute) {
  root.render(
    <ErrorBoundary featureName="KidsChallengeFlyer">
      <KidsChallengeFlyer />
    </ErrorBoundary>,
  );

} else if (isKidsChallengeRoute) {
  root.render(
    <ErrorBoundary featureName="KidsMindGymSales">
      <KidsMindGymSales />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (isPricingRoute) {
  const PricingPage = lazy(() => import('./features/catalog/PricingPage'));
  root.render(
    <ErrorBoundary featureName="PricingPage">
      <Suspense fallback={null}>
        <PricingPage />
      </Suspense>
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (mantraRoute) {
  const MantraStudio = lazy(() => import('./features/mantras/MantraStudio'));
  root.render(
    <ErrorBoundary featureName="MantraStudio">
      <Suspense fallback={null}>
        <MantraStudio slug={mantraRoute.slug} view={mantraRoute.view} />
      </Suspense>
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (isMeditationCourseRoute) {
  const MeditationCourseSales = lazy(() => import('./features/landing/MeditationCourseSales'));
  root.render(
    <ErrorBoundary featureName="MeditationCourseSales">
      <Suspense fallback={null}>
        <AuthProvider><MeditationCourseSales /></AuthProvider>
      </Suspense>
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (isAboutUsRoute) {
  root.render(
    <ErrorBoundary featureName="AboutUs">
      <AboutUs />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (isPoliciesRoute) {
  root.render(
    <ErrorBoundary featureName="Policies">
      <Policies />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (knowledgeInfo.type === 'editorial') {
  root.render(
    <ErrorBoundary featureName="EditorialIntelligenceView">
      <AuthProvider>
        <EditorialIntelligenceView />
        <SiteWidgets />
      </AuthProvider>
    </ErrorBoundary>,
  );
} else if (knowledgeInfo.type === 'knowledgeHub') {
  root.render(
    <ErrorBoundary featureName="MasterKnowledgeHub">
      <MasterKnowledgeHub />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (knowledgeInfo.type === 'contentHub') {
  root.render(
    <ErrorBoundary featureName="ContentHub">
      <ContentHub />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (knowledgeInfo.type === 'glossary' && knowledgeInfo.slug) {
  root.render(
    <ErrorBoundary featureName="ProgrammaticGlossaryView">
      <ProgrammaticGlossaryView termSlug={knowledgeInfo.slug} />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (knowledgeInfo.type === 'video' && knowledgeInfo.slug) {
  root.render(
    <ErrorBoundary featureName="ProgrammaticVideoView">
      <ProgrammaticVideoView videoId={knowledgeInfo.slug} />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (knowledgeInfo.type === 'guide' && knowledgeInfo.slug) {
  root.render(
    <ErrorBoundary featureName="ProgrammaticContentView">
      <ProgrammaticContentView slug={knowledgeInfo.slug} />
      <SiteWidgets />
    </ErrorBoundary>,
  );
} else if (isMindGymRoute) {
  root.render(
    <ErrorBoundary featureName="Root">
      <AuthProvider>
        <ThemeProvider>
          <AchievementsProvider>
            {/* No <SiteWidgets /> here — MindGymDock owns the corner inside
                the app, and mounting both put two launchers in it. */}
            <UntetheredApp />
          </AchievementsProvider>
        </ThemeProvider>
      </AuthProvider>
    </ErrorBoundary>,
  );
} else if (isKidsAdminRoute) {
  const KidsAdmin = lazy(() => import('./features/practise/kids-v1/admin/KidsAdmin'));
  root.render(
    <ErrorBoundary featureName="KidsContentAdmin">
      <Suspense fallback={null}>
        <KidsAdmin />
      </Suspense>
    </ErrorBoundary>,
  );
} else if (
  window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/breathwork' &&
  window.location.pathname !== '/breathwork'
) {
  // The breathing app is a static page (public/breathwork/index.html) that
  // hosting serves at /breathwork. Send /Breathwork and similar spellings there.
  window.location.replace('/breathwork' + window.location.search);
} else if (gymRoute) {
  const GymApp = lazy(() => import('./features/gym/GymApp'));
  root.render(
    <ErrorBoundary featureName="MindGym-PracticeGym">
      <Suspense fallback={null}>
        <GymApp initialRoute={gymRoute} />
      </Suspense>
    </ErrorBoundary>,
  );
} else {
  // Unrecognised path — render an honest 404 (and noindex it) instead of
  // quietly showing the app over the home page's prerendered markup.
  root.render(
    <ErrorBoundary featureName="NotFound">
      <ThemeProvider>
        <NotFoundView />
      </ThemeProvider>
    </ErrorBoundary>,
  );
}
