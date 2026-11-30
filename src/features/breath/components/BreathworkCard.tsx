import React, { useState } from 'react';

const KEY = 'breathwork-card-dismissed';

/** Dismissible announcement for the guided breathing practice. */
export const BreathworkCard: React.FC<{ onStart?: () => void }> = ({ onStart }) => {
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
  });
  if (hidden) return null;

  const dismiss = () => {
    try { localStorage.setItem(KEY, '1'); } catch { /* private mode: hide for this visit only */ }
    setHidden(true);
  };
  const action: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 22px', borderRadius: 999, border: 0,
    background: '#e9bd7e', color: '#1d1305', fontWeight: 700, textDecoration: 'none', cursor: 'pointer',
  };

  return (
    <aside
      aria-label="New: Guided Breathwork"
      style={{ position: 'relative', boxSizing: 'border-box', width: '100%', maxWidth: 720, margin: '0 auto 20px', padding: '18px 56px 18px 20px', borderRadius: 24, background: '#151c33', color: '#e7eaf3', textAlign: 'left' }}
    >
      <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#91d8c2' }}>New: Guided Breathwork</p>
      <p style={{ margin: '4px 0 12px', fontSize: 18, lineHeight: 1.4, color: '#e7eaf3' }}>Find your rhythm in a few quiet minutes.</p>
      {onStart
        ? <button type="button" onClick={onStart} style={action}>Begin Your Breath</button>
        : <a href="/breathwork" style={action}>Begin Your Breath</a>}
      <button
        type="button" onClick={dismiss} aria-label="Dismiss breathwork announcement"
        style={{ position: 'absolute', top: 6, right: 6, width: 44, height: 44, border: 0, background: 'transparent', color: '#a9b2cc', fontSize: 24, cursor: 'pointer' }}
      >×</button>
    </aside>
  );
};
