/** Circular progress with an accessible text alternative. */
export function Ring({ value, total, size = 84, label, sub }: { value: number; total: number; size?: number; label?: string; sub?: string }) {
  const stroke = Math.max(5, size / 14);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = total ? Math.min(1, value / total) : 0;
  return (
    <div className="mc-ring" style={{ width: size, height: size }} role="img" aria-label={`${value} of ${total} complete`}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(224, 172, 85,0.16)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e0ac55" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.16,1,0.3,1)' }}
        />
      </svg>
      <div className="mc-ring__label" aria-hidden="true">
        <div><b>{label ?? `${Math.round(pct * 100)}%`}</b>{sub && <small>{sub}</small>}</div>
      </div>
    </div>
  );
}
