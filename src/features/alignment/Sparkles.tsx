import type { CSSProperties } from 'react';

const COLOURS = ['#ffc53d', '#ff8a5c', '#b98cff', '#5ccfe6', '#ffe58a'];
/** Spread evenly round the burst, with enough variety not to look like a wheel. */
const BITS = Array.from({ length: 36 }, (_, i) => {
  const angle = (i / 36) * Math.PI * 2 + (i % 3) * 0.2, far = 24 + (i * 17) % 26;
  return { '--x': `${Math.cos(angle) * far}vmax`, '--y': `${Math.sin(angle) * far}vmax`, '--s': `${12 + (i * 7) % 22}px`, '--d': `${(i % 6) * 0.07}s`, color: COLOURS[i % COLOURS.length] } as CSSProperties;
});

/** A burst of four-pointed stars over everything, which never gets in the way of a tap. */
export function Sparkles() {
  return <div className="ag-sparkles" aria-hidden="true">{BITS.map((style, i) => <i key={i} style={style} />)}</div>;
}
