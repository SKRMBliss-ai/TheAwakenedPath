/** The streak as a flower: one petal for each clean round in a row. */
export function Lotus({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <svg className="mc-lotus" viewBox="-110 -110 220 220" role="img" aria-label={label}>
      {Array.from({ length: total }, (_, i) => (
        <path
          key={i} d="M0 -38 C 19 -56, 19 -86, 0 -104 C -19 -86, -19 -56, 0 -38 Z"
          transform={`rotate(${(360 / total) * i})`}
          data-on={i < done ? '1' : '0'} data-next={i === done ? '1' : '0'}
        />
      ))}
      <circle r="34" />
      <text y="4" fontSize="30">{done}</text>
      <text y="20" fontSize="12">of {total}</text>
    </svg>
  );
}
