import type { Section } from '../types';
import { Fold, headline, iconFor } from './Visual';

/** A lesson as a few quiet cards, opened one at a time, instead of one long page. */
export function Sections({ sections }: { sections: Section[] }) {
  return (
    <div className="mc-lesson">
      {sections.map((s, i) => (
        <details key={s.title}>
          <summary><span className="mc-lesson__n" aria-hidden="true">{i + 1}</span>{s.title}</summary>
          <div className="mc-lesson__body">
            {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
            {s.bullets.length > 0 && <div className="mc-tiles">{s.bullets.map((b) => <Fold key={b} icon={iconFor(headline(b))} title={headline(b)} text={b.replace(/^[^:.]{2,40}:\s+/, '')} />)}</div>}
            {s.after?.map((p) => <p key={p}>{p}</p>)}
          </div>
        </details>
      ))}
    </div>
  );
}
