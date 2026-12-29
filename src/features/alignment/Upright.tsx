import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { ALSO, EMOTIONS, LOWEST, emotion, shortEmotion } from './scale';

const clamp = (level: number) => Math.min(LOWEST, Math.max(1, level));
/** The middle of a row, down from the top of the graph. */
const at = (level: number) => ({ '--row': level - 1 }) as CSSProperties;

/**
 * The whole scale standing up: lightest at the top, so feeling better always
 * moves upwards. Drag the slider beside it, or tap a word.
 */
export function Upright({ level, from, reach, onChange, onSettle }: {
  level: number; from: number; reach?: number;
  onChange: (level: number) => void;
  /** They have let go, or tapped: `level` is where it came to rest. */
  onSettle: (level: number) => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const under = useRef(level);
  const drag = (e: PointerEvent) => {
    const box = rail.current!.getBoundingClientRect();
    under.current = clamp(1 + Math.floor(((e.clientY - box.top) / box.height) * LOWEST));
    onChange(under.current);
  };
  const pick = (to: number) => { onChange(to); onSettle(to); };
  const key = (e: KeyboardEvent) => {
    const to = ({ ArrowUp: level - 1, ArrowRight: level - 1, ArrowDown: level + 1, ArrowLeft: level + 1, PageUp: level - 3, PageDown: level + 3, Home: LOWEST, End: 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(clamp(to));
  };
  return (
    <div className="ag-upright">
      <p className="ag-upright-end">▲ Lighter, higher vibration</p>
      <div className="ag-upright-graph">
        <div ref={rail} className="ag-rod" role="slider" tabIndex={0} aria-orientation="vertical" aria-label="Where you are, lightest at the top"
          aria-valuemin={1} aria-valuemax={LOWEST} aria-valuenow={LOWEST + 1 - level} aria-valuetext={emotion(level)} onKeyDown={key}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e); }}
          onPointerUp={() => onSettle(under.current)}>
          {from !== level && <i className="ag-rod-trail" style={{ '--row': Math.min(from, level) - 1, '--long': Math.abs(from - level) } as CSSProperties} />}
          {from !== level && <i className="ag-rod-was" style={at(from)} />}
          {reach !== undefined && reach !== level && <i className="ag-rod-reach" style={at(reach)} />}
          <i className="ag-rod-here" style={at(level)} />
        </div>
        <ol>{EMOTIONS.map((name, i) => {
          const l = i + 1;
          return (
            <li key={name}><button type="button" aria-current={l === level ? 'step' : undefined} onClick={() => pick(l)}>
              <span>{shortEmotion(l)}{ALSO[l] && <i className="ag-tag">{ALSO[l]}</i>}</span>
              {l === level ? <small>You are here</small> : l === from ? <small>Started here</small> : l === reach ? <small>This thought leans here</small> : null}
            </button></li>
          );
        })}</ol>
      </div>
      <p className="ag-upright-end">▼ Heavier, lower vibration</p>
    </div>
  );
}
