import { ChevronRight, ScanFace } from 'lucide-react';
import type { GymData } from '../store';
import { dayFor, logOf, totalPoints } from './log';
import './honest.css';

/** The way in, from the check-in and from the games. */
export function Door({ data, onOpen }: { data: GymData; onOpen: () => void }) {
  const log = logOf(data, dayFor()), points = totalPoints(data);
  return (
    <button type="button" className="hc-door" onClick={onOpen}><ScanFace size={28} aria-hidden="true" />
      <span><strong>Hourly Self-Analysis</strong>{log.hours.length ? `${log.hours.length} today. Keep looking` : log.night ? 'Done for today' : 'Which habits showed up this past hour?'}{points > 0 && ` · ${points} points`}</span><ChevronRight size={22} aria-hidden="true" /></button>
  );
}
