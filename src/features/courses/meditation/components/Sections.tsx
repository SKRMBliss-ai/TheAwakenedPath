import type { Section } from '../types';

/** "The spine: keep it straight" reads as a bold label over its sentence. */
function Point({ text }: { text: string }) {
  const m = /^([^:.]{2,40}):\s+(.+)$/.exec(text);
  if (!m) return <li>{text}</li>;
  return <li><strong>{m[1]}</strong>{m[2].charAt(0).toUpperCase() + m[2].slice(1)}</li>;
}

/** A lesson as a few quiet cards, opened one at a time, instead of one long page. */
export function Sections({ sections }: { sections: Section[] }) {
  return (
    <div className="mc-lesson">
      {sections.map((s, i) => (
        <details key={s.title} open={i === 0}>
          <summary><span className="mc-lesson__n" aria-hidden="true">{i + 1}</span>{s.title}</summary>
          <div className="mc-lesson__body">
            {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
            {s.bullets.length > 0 && <ul className="mc-points">{s.bullets.map((b) => <Point key={b} text={b} />)}</ul>}
            {s.after?.map((p) => <p key={p}>{p}</p>)}
          </div>
        </details>
      ))}
    </div>
  );
}
