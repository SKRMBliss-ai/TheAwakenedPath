import React, { useState } from 'react';
import { Wind } from 'lucide-react';
import type { Palette } from '../../../lib/siteTheme';

const KEY = 'breathwork-card-dismissed';

/** Dismissible announcement for the guided breathing practice. */
export const BreathworkCard: React.FC<{ onStart?: () => void; palette?: Palette }> = ({ onStart, palette: p }) => {
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
  });
  if (hidden) return null;

  const dismiss = () => {
    try { localStorage.setItem(KEY, '1'); } catch { /* private mode: hide for this visit only */ }
    setHidden(true);
  };
  // The landing page passes its palette; inside the app the theme variables apply.
  const card = p ? p.CARD : 'var(--bg-surface)';
  const ink = p ? p.INK : 'var(--text-primary)';
  const soft = p ? p.INK2 : 'var(--text-secondary)';
  const line = p ? p.BORDER : 'var(--border-subtle)';
  const accent = p ? p.PURPLE_STRONG : 'var(--accent-primary)';
  const onAccent = p ? p.ON_ACCENT : 'var(--bg-base, #fff)';
  const action: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 22px', borderRadius: 999, border: 0,
    background: accent, color: onAccent, fontSize: 14, fontWeight: 700, textDecoration: 'none', cursor: 'pointer',
  };

  return (
    <aside
      aria-label="New: Guided Breathwork"
      style={{ position: 'relative', boxSizing: 'border-box', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16, width: '100%', maxWidth: 1100, margin: '0 auto 20px', padding: '20px 56px 20px 22px', borderRadius: 26, background: card, border: `1px solid ${line}`, color: ink, textAlign: 'left' }}
    >
      <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', width: 48, height: 48, borderRadius: '50%', border: `1px solid ${line}`, color: accent, flex: '0 0 auto' }}>
        <Wind size={22} />
      </span>
      <div style={{ flex: '1 1 220px' }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: soft }}>New: Guided Breathwork</p>
        <p style={{ margin: '4px 0 0', fontFamily: "'Cormorant Garamond', serif", fontSize: 24, lineHeight: 1.3, color: ink }}>Find your rhythm in a few quiet minutes.</p>
      </div>
      {onStart
        ? <button type="button" onClick={onStart} style={action}>Begin Your Breath</button>
        : <a href="/breathwork" style={action}>Begin Your Breath</a>}
      <button
        type="button" onClick={dismiss} aria-label="Dismiss breathwork announcement"
        style={{ position: 'absolute', top: 6, right: 6, width: 44, height: 44, border: 0, background: 'transparent', color: soft, fontSize: 24, cursor: 'pointer' }}
      >×</button>
    </aside>
  );
};
