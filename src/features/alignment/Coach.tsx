import { InfoButton } from './GameGuide';
import { leaning } from './scale';

/** Sits under a vision as it is typed. It only ever offers; it never stops anyone. */
export function Coach({ text, onChange, onInfo }: { text: string; onChange: (t: string) => void; onInfo: (id: 'coach') => void }) {
  if (!text.trim()) return null;
  const found = leaning(text);
  return (
    <div className="ag-coach">
      <p role="status">{found ? <>“{found.said}” keeps that in the picture. {found.swap ? 'Try it lighter:' : 'What would you love to have there?'}</> : 'Word coach: nothing to change here.'}</p>
      {found?.swap && <button type="button" onClick={() => onChange(found.swap!)}>{found.swap}</button>}
      <InfoButton game="coach" onClick={() => onInfo('coach')} />
    </div>
  );
}
