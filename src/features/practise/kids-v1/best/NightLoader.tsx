/** The one night-sky "wait a moment" screen. Inline styles, so it paints before any CSS chunk arrives. */
export function NightLoader({ label = 'Opening the door…' }: { label?: string }) {
  return (
    <div
      role="status"
      style={{ minHeight: '100svh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 14, background: 'radial-gradient(ellipse at 50% 30%, #2b1d5e, #140d2e 70%)', color: '#e4dcfa', fontSize: 15, fontWeight: 600, fontFamily: "'Outfit', system-ui, sans-serif" }}
    >
      <span aria-hidden="true" className="motion-safe:animate-pulse" style={{ width: 54, height: 54, borderRadius: '50%', boxShadow: '-14px 10px 0 0 #ffe7a3', transform: 'translate(8px,-6px)', filter: 'drop-shadow(0 0 10px #ffd97a88)' }} />
      {label}
    </div>
  );
}
