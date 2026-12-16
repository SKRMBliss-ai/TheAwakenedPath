import { Play } from 'lucide-react';
import { VideoSlot } from './VideoSlot';

export const INTRO_VIDEO_ID = 'y40T91QMwHA';

/** The course introduction, folded so it never pushes today's practice down. */
export function IntroVideo() {
  return (
    <details className="mc-tile" style={{ marginBottom: 16 }}>
      <summary>
        <span className="mc-tile__icon" aria-hidden="true"><Play size={22} /></span>
        <span className="mc-tile__title">Watch the course introduction</span>
      </summary>
      <div style={{ padding: '0 12px 12px' }}><VideoSlot videoId={INTRO_VIDEO_ID} title="Meditation Course introduction" /></div>
    </details>
  );
}
