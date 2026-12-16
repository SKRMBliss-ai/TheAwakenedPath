import { useState } from 'react';
import { Play } from 'lucide-react';

/** Feelings & Emotions, Part 7 — shared by the sales page and the Mind Gym course view. */
export const PART7 = {
  videoId: 'WP-MZonTVto',
  title: 'Why You Take It Out on the Wrong Person | Projection Explained (Part 7)',
  uploadDate: '2026-12-14T08:48:19-08:00',
  duration: 'PT11M39S',
};

/** Click-to-play: only the thumbnail loads until the viewer asks for the video. */
export default function SneakPeekVideo({ videoId = PART7.videoId, title = PART7.title }: { videoId?: string; title?: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 24, overflow: 'hidden', background: '#000' }}>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${title}`}
          title={title}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', padding: 0, border: 0, background: 'none', cursor: 'pointer' }}
        >
          <img
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt={title}
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 72, height: 72, borderRadius: '50%', background: '#A98A67', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
            <Play size={30} fill="currentColor" style={{ marginLeft: 3 }} />
          </span>
        </button>
      )}
    </div>
  );
}
