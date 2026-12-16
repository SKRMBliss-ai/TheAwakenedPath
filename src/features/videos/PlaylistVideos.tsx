import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Play } from 'lucide-react';

/**
 * The videos of one YouTube playlist (ids in src/config/studios.ts), free to
 * watch. The server refreshes the list once a day (getGuidedVideos). Renders
 * nothing until there is something to show. Colours are inherited, so it sits
 * on both the themed app and the public pages.
 */
interface Video { id: string; title: string; thumb: string }

export function PlaylistVideos({ playlistId, heading, exclude = [], oldestFirst = false, style, children }: {
  playlistId: string;
  heading: string;
  /** Video ids already shown elsewhere on the same page. */
  exclude?: string[];
  oldestFirst?: boolean;
  style?: CSSProperties;
  /** Shown under the videos, e.g. a buy button. */
  children?: ReactNode;
}) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [playing, setPlaying] = useState<string | null>(null);
  const [all, setAll] = useState(false);

  useEffect(() => {
    let live = true;
    fetch(`/api/guided-videos?only=1&playlistId=${encodeURIComponent(playlistId)}`)
      .then((r) => r.json())
      .then((data) => { if (live && Array.isArray(data?.videos)) setVideos(data.videos); })
      .catch(() => { /* the page works without this block */ });
    return () => { live = false; };
  }, [playlistId]);

  const list = videos.filter((v) => !exclude.includes(v.id));
  if (oldestFirst) list.reverse();
  if (!list.length) return null;

  return (
    <section aria-label={heading} className="mx-auto w-full max-w-5xl px-4 py-8 text-center" style={style}>
      <h2 className="font-serif text-2xl sm:text-3xl">{heading}</h2>
      <ul className="mt-5 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
        {(all ? list : list.slice(0, 6)).map((v) => (
          <li key={v.id} className="overflow-hidden rounded-2xl border border-current/15">
            <div className="relative aspect-video bg-black/10">
              {playing === v.id ? (
                <iframe className="absolute inset-0 h-full w-full" title={v.title}
                  src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
              ) : (
                <button type="button" onClick={() => setPlaying(v.id)} aria-label={`Play ${v.title}`} className="absolute inset-0">
                  <img src={v.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-lg">
                    <Play size={20} className="ml-0.5 text-[#2b2a2e]" fill="currentColor" />
                  </span>
                </button>
              )}
            </div>
            <p className="line-clamp-2 p-3 text-[14px] font-semibold leading-snug">{v.title}</p>
          </li>
        ))}
      </ul>
      {!all && list.length > 6 && (
        <button type="button" onClick={() => setAll(true)} className="mt-5 min-h-[44px] rounded-full border border-current/25 px-6 text-[14px] font-semibold">
          Show all {list.length} videos
        </button>
      )}
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}
