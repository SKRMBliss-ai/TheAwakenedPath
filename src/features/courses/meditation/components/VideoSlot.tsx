import { useState } from 'react';
import { Play, Video } from 'lucide-react';
import { VoiceService } from '../../../../services/voiceService';

/**
 * One YouTube video slot. With no video yet, it shows a calm "Video coming
 * soon" placeholder. With one, it shows the thumbnail and only loads the
 * player when the student presses play (fast, and private until then).
 */
export function VideoSlot({ videoId, title, onOpen }: { videoId: string | null; title: string; onOpen?: () => void }) {
  const [playing, setPlaying] = useState(false);

  if (!videoId) {
    return (
      <div className="mc-video mc-video--soon" role="group" aria-label={`${title}: video coming soon`}>
        <div>
          <Video size={34} color="#b9acff" aria-hidden="true" style={{ display: 'block', margin: '0 auto' }} />
          <p className="mc-h3">Video coming soon</p>
          <p className="mc-small" style={{ marginTop: 6 }}>You can read the full exercise below{' '}and begin practising now.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mc-video">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <>
          <img src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`} alt="" loading="lazy" />
          <button
            className="mc-video__play"
            aria-label={`Play video: ${title}`}
            onClick={() => { VoiceService.pause(); setPlaying(true); onOpen?.(); }}
          >
            <span><Play size={30} fill="#0b0f26" style={{ marginLeft: 4 }} aria-hidden="true" /></span>
          </button>
        </>
      )}
    </div>
  );
}
