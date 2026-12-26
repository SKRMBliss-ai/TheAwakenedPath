import { useState, type CSSProperties, type ReactNode } from 'react';
import { skyAt } from '../time';
import { RoomArt } from './RoomArt';
import './atelier.css';

/** The middle of each corner in the drawing: Body, Home, Relationships, Work. */
const CORNERS = [{ x: 205, y: 500 }, { x: 545, y: 510 }, { x: 1074, y: 500 }, { x: 1420, y: 520 }];
const WINGS = ['var(--r-coral)', 'var(--r-plum-lt)', 'var(--r-sun)'];

/** An uneven edge, so colour spreads the way wet paint does. Built from sines, so it is the same every time. */
function wash(rx: number, ry: number, seed: number): string {
  const points = Array.from({ length: 56 }, (_, i) => {
    const a = (i / 56) * Math.PI * 2;
    const r = 1 + 0.045 * Math.sin(a * 5 + seed) + 0.035 * Math.sin(a * 11 + seed * 2.3) + 0.02 * Math.sin(a * 19 + seed * 4.1);
    return `${(Math.cos(a) * rx * r).toFixed(1)} ${(Math.sin(a) * ry * r).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
}
const WASHES = CORNERS.map((_, i) => ({ body: wash(300, 520, i * 1.7 + 1), bloom: wash(328, 556, i * 2.9 + 4) }));
const SPOTS = [[-270, -300, 17], [288, -230, 11], [312, 190, 20], [-310, 120, 12], [250, -360, 8], [-230, 330, 15]];

/**
 * The workshop as a room: a blue-pencil sketch with the painted room on top of
 * it, showing only as far as the paint has spread in each corner (0 to 1).
 */
export function Atelier({ paint, focus = null, visitors = [0, 0, 0, 0], names, onPick, children }: {
  paint: number[];
  /** The corner the camera has moved to, or null for the whole room. */
  focus?: number | null;
  /** Butterflies in each corner: one for every want painted today. */
  visitors?: number[];
  names?: readonly string[];
  onPick?: (corner: number) => void;
  children?: ReactNode;
}) {
  const [sky] = useState(() => skyAt(new Date().getHours()));
  const [hover, setHover] = useState<number | null>(null);
  const whole = paint.every((p) => p >= 1);
  const at = focus === null ? null : CORNERS[focus];
  return (
    <div className={`ag-stage${at ? ' is-near' : ''}`} style={at ? { '--cx': at.x / 1600, '--cy': at.y / 900 } as CSSProperties : undefined}>
      <div className="ag-camera">
        <svg className="ag-sketch" viewBox="0 0 1600 900" aria-hidden="true"><RoomArt sky={sky} id="ag-win-sketch" /></svg>
        <svg className="ag-paint" viewBox="0 0 1600 900" role="img" aria-label={`A bright studio with a corner each for body, home, relationships and work. ${paint.filter((p) => p >= 1).length} of 4 painted.`}>
          <mask id="ag-washes" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
            {CORNERS.map((c, i) => (
              <g key={i} transform={`translate(${c.x} ${c.y})`}>
                <g className="ag-wash" style={{ transform: `scale(${Math.max(paint[i], hover === i ? 0.3 : 0)})` }}>
                  <path d={WASHES[i].bloom} fill="#fff" opacity=".38" />
                  <path d={WASHES[i].body} fill="#fff" />
                  {SPOTS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" />)}
                </g>
              </g>
            ))}
            <rect className="ag-whole" width="1600" height="900" fill="#fff" opacity={whole ? 1 : 0} />
          </mask>
          <g mask="url(#ag-washes)"><RoomArt sky={sky} id="ag-win-paint" /></g>
          {CORNERS.map((c, i) => Array.from({ length: Math.min(3, visitors[i]) }, (_, n) => (
            <g key={`${i}-${n}`} transform={`translate(${c.x - 90 + n * 88} ${206 + (n % 2) * 44}) rotate(${n * 24 - 18})`}>
              <g className="ag-flit" style={{ animationDelay: `${n * -1.3 - i}s` }}>
                <g className="ag-wings" fill={WINGS[n]}><path d="M0 0C-12-34-46-32-40-8-37 6-14 6 0 0ZM0 0C12-34 46-32 40-8 37 6 14 6 0 0Z" /><path d="M0 0C-24 4-30 26-16 28-6 28-2 12 0 0ZM0 0C24 4 30 26 16 28 6 28 2 12 0 0Z" /></g>
                <path d="M0-12V16" stroke="var(--r-plum)" strokeWidth="5" strokeLinecap="round" />
              </g>
            </g>
          )))}
        </svg>
        {/* A shortcut for pointers. The named buttons under the room do the same for everyone. */}
        {onPick && names && CORNERS.map((_, i) => (
          <button key={names[i]} type="button" className="ag-spot" tabIndex={-1} aria-hidden="true" style={{ left: `${i * 25}%` }}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(i)} onPointerLeave={() => setHover(null)}
            onClick={() => { setHover(null); onPick(i); }}><span>{names[i]}</span></button>
        ))}
      </div>
      {children}
    </div>
  );
}
