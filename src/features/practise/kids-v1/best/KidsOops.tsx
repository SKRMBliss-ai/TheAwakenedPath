/**
 * What a child sees if a screen breaks. Used as the fallback of the shared
 * ErrorBoundary, which records the error and reloads once after a new release.
 * Inline styles: it must still look right if a style file is what failed.
 */
export function KidsOops({ onHome }: { onHome?: () => void }) {
  const button = { minHeight: 48, padding: '12px 26px', borderRadius: 99, fontSize: 16, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' } as const;
  return (
    <div
      role="alert"
      style={{ minHeight: '100svh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 14, padding: 24, textAlign: 'center', background: 'radial-gradient(ellipse at 50% 30%, #2b1d5e, #140d2e 70%)', color: '#f3eeff', fontFamily: "'Outfit', system-ui, sans-serif" }}
    >
      <img src="/chirpy/chirpy-excited@320.webp" alt="" width={110} />
      <h1 style={{ margin: 0, fontSize: 24, fontFamily: 'inherit' }}>Oops, this door got stuck.</h1>
      <p style={{ margin: 0, maxWidth: 340, fontSize: 16, lineHeight: 1.5, color: '#d8d0f2' }}>
        You did nothing wrong. Let’s try it again. If you feel upset or unsafe, tell a grown-up you trust.
      </p>
      <button type="button" onClick={() => window.location.reload()} style={{ ...button, border: 0, background: '#ffd76a', color: '#2b1a05' }}>
        Try again
      </button>
      {onHome && (
        <button type="button" onClick={onHome} style={{ ...button, border: '1px solid #8f84d8', background: 'transparent', color: '#fff' }}>
          Back home
        </button>
      )}
    </div>
  );
}
