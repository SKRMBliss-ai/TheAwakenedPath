import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, Play, Youtube } from 'lucide-react';
import { STUDIOS, WISDOM_PLAYLIST_ID } from '../../config/studios';

/**
 * Listen → Wisdom by Sim. The latest videos of one YouTube playlist
 * (WISDOM_PLAYLIST_ID in src/config/studios.ts), fetched and cached server-side.
 * Open to everyone, signed in or not.
 */
interface Video { id: string; title: string; publishedAt: string | null; durationSec?: number; thumb: string }

const channel = STUDIOS.find((s) => s.key === 'mind')!;
const date = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const clock = (sec?: number) => {
  if (!sec) return '';
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
};
const pill = 'inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 text-[14px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface)]';

export function WisdomBySim() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [source, setSource] = useState<'playlist' | 'channel'>('playlist');
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [active, setActive] = useState<Video | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    fetch(`/api/wisdom-videos?playlistId=${encodeURIComponent(WISDOM_PLAYLIST_ID)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (cancelled) return;
        if (data?.error) throw new Error(data.error);
        setVideos(Array.isArray(data?.videos) ? data.videos : []);
        setSource(data?.source === 'channel' ? 'channel' : 'playlist');
        setState('ready');
      })
      .catch(() => { if (!cancelled) setState('error'); });
    return () => { cancelled = true; };
  }, [attempt]);

  if (active) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-6">
        <button type="button" onClick={() => setActive(null)} className={`${pill} mb-5`}>
          <ArrowLeft size={16} /> All of Wisdom by Sim
        </button>
        <div className="relative aspect-video overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-black">
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1&rel=0`}
            title={active.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
        <h2 className="mt-6 font-serif text-2xl text-[var(--text-primary)]">{active.title}</h2>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">{date(active.publishedAt)}</p>
        <a href={`https://www.youtube.com/watch?v=${active.id}`} target="_blank" rel="noopener noreferrer" className={`${pill} mt-4`}>
          <ExternalLink size={16} /> Open on YouTube
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="font-serif text-3xl text-[var(--text-primary)] sm:text-4xl">Wisdom by Sim</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[var(--text-secondary)]">
        Talks and teachings from Sim Katyal on mind, presence and living with more ease. The newest are at the top.
      </p>
      <a href={channel.subscribe} target="_blank" rel="noopener noreferrer" className={`${pill} mt-4`}>
        <Youtube size={16} /> Subscribe on YouTube
      </a>

      {state === 'ready' && source === 'channel' && videos.length > 0 && (
        <p className="mt-5 text-[13px] text-[var(--text-muted)]">
          Showing the latest uploads from Soulful Mind Studio while this playlist is being connected.
        </p>
      )}

      {state === 'loading' && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading videos">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="aspect-video bg-[var(--border-subtle)]/50" />
              <div className="space-y-2 p-4"><div className="h-4 rounded bg-[var(--border-subtle)]/50" /><div className="h-3 w-1/3 rounded bg-[var(--border-subtle)]/50" /></div>
            </div>
          ))}
        </div>
      )}

      {state === 'error' && (
        <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6" role="alert">
          <p className="text-[15px] text-[var(--text-primary)]">We could not load the videos just now.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => setAttempt((n) => n + 1)} className={pill}>Try again</button>
            <a href={channel.url} target="_blank" rel="noopener noreferrer" className={pill}>Watch on YouTube</a>
          </div>
        </div>
      )}

      {state === 'ready' && videos.length === 0 && (
        <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <p className="text-[15px] text-[var(--text-primary)]">No videos here yet.</p>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">New talks appear as soon as they are published on YouTube.</p>
        </div>
      )}

      {state === 'ready' && videos.length > 0 && (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                onClick={() => setActive(v)}
                className="group block w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left transition-shadow hover:shadow-lg"
              >
                <span className="relative block aspect-video overflow-hidden bg-black/5">
                  <img src={v.thumb} alt={`Thumbnail: ${v.title}`} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 shadow-md"><Play size={20} className="ml-0.5 text-[#2b2a2e]" fill="currentColor" /></span>
                  </span>
                  {v.durationSec ? <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-[12px] font-semibold tabular-nums text-white">{clock(v.durationSec)}</span> : null}
                </span>
                <span className="block p-4">
                  <span className="line-clamp-2 block text-[15px] font-semibold leading-snug text-[var(--text-primary)]">{v.title}</span>
                  <span className="mt-1 block text-[13px] text-[var(--text-secondary)]">{date(v.publishedAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
