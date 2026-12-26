import { StrictMode, useState, useEffect, useCallback } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import LandingPage from './LandingPage.tsx'
import SimJourney from './components/SimJourney.tsx'
import SocialFab from './components/SocialFab.tsx'
import { SiteHeader, SiteFooter } from './components/SiteChrome.tsx'
import { siteNav } from './components/siteNav.ts'
import { useSiteTheme } from './siteTheme.ts'

type ViewMode = 'coin' | 'shruti' | 'smriti';

function getViewFromPath(): ViewMode {
  if (typeof window === 'undefined') return 'coin';
  const p = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  if (p.endsWith('/shrutikhungar') || p.endsWith('/shruti')) return 'shruti';
  if (p.endsWith('/simkatyal')) return 'smriti';
  return 'coin';
}

function Main() {
  const [view, setView] = useState<ViewMode>(getViewFromPath);

  // Theme comes from the site-wide store (the `si-theme` key), so the mode a
  // visitor picked on skrmblissai.in carries into /twinsouls and back out
  // again. Light is the default; dark is opt-in and remembered.
  const { palette, isDark, toggle: toggleTheme } = useSiteTheme();

  // Handle browser back / forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setView(getViewFromPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Update document title dynamically
  useEffect(() => {
    if (view === 'shruti') {
      document.title = 'Shruti Khungar — Product Builder & Designer | Soulful Mind Studio';
    } else if (view === 'smriti') {
      document.title = 'Sim Katyal — Soulful Mind Studio';
    } else {
      document.title = 'About Us — Soulful Mind Studio';
    }
  }, [view]);

  const navigateTo = useCallback((target: ViewMode) => {
    const isTwinsouls = window.location.pathname.startsWith('/twinsouls');
    const base = isTwinsouls ? '/twinsouls' : '';
    // The coin / landing view is no longer part of this app: /twinsouls is the
    // studio's founders page, so going back is a real page load.
    if (target === 'coin' && isTwinsouls) {
      window.location.assign(base);
      return;
    }
    let targetPath = `${base}/`;
    if (target === 'shruti') {
      targetPath = `${base}/shrutikhungar`;
    } else if (target === 'smriti') {
      targetPath = `${base}/simkatyal`;
    }

    if (window.location.pathname !== targetPath) {
      window.history.pushState({ view: target }, '', targetPath);
    }
    setView(target);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <>
      {/* Same header the rest of the site uses — this page is part of the
          studio, not a separate island, and it needs a way back. */}
      <SiteHeader
        palette={palette}
        onToggleTheme={toggleTheme}
        links={siteNav()}
        cta={{ label: 'Enter Mind Gym →', href: '/mindgym' }}
      />

      {view === 'shruti' && (
        <App
          onBack={() => navigateTo('coin')}
          onEnterSmriti={() => navigateTo('smriti')}
          isDarkMode={isDark}
          onToggleTheme={toggleTheme}
        />
      )}
      {view === 'smriti' && (
        <SimJourney onBack={() => navigateTo('coin')} isDarkMode={isDark} />
      )}
      {view === 'coin' && (
        <LandingPage
          onSelectShruti={() => navigateTo('shruti')}
          onSelectSmriti={() => navigateTo('smriti')}
          isDarkMode={isDark}
          onToggleTheme={toggleTheme}
        />
      )}

      <SiteFooter palette={palette} />

      {/* Same connect FAB as the course sales page — one shared component. */}
      <SocialFab />
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Main />
  </StrictMode>,
)
