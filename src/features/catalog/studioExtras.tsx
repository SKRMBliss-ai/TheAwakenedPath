// Two automatic additions to the Mind Gym listening lists:
//  - LatestFromStudio: the channel's newest videos in the official YouTube player.
//  - useUploads / useMusicUploads: MP3s the owner drops into Firebase Storage
//    (see docs/playlist-uploads.md). The file name is the title.
import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { getDownloadURL, getStorage, listAll, ref } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase';
import { useAuth } from '../auth/AuthContext';

interface Video { id: string; title: string }

export function LatestFromStudio({ channel, match }: { channel: 'mind' | 'mantra' | 'meditation'; match?: RegExp }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const pattern = match?.source;

  useEffect(() => {
    let live = true;
    fetch(`/api/latest-videos?channel=${channel}`)
      .then((r) => r.json())
      .then((data: { videos?: Video[] }) => {
        const all = data.videos ?? [];
        const matching = pattern ? all.filter((v) => new RegExp(pattern, 'i').test(v.title)) : all;
        if (live) setVideos((matching.length ? matching : all).slice(0, 4));
      })
      .catch(() => { /* the list below works without this block */ });
    return () => { live = false; };
  }, [channel, pattern]);

  const current = videos.find((v) => v.id === selected) ?? videos[0];
  if (!current) return null;
  return (
    <section aria-label="Latest from the studio" className="mx-auto w-full max-w-3xl px-4 pt-4">
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--text-muted)]">New on YouTube</p>
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black/5">
        {playing ? (
          <iframe key={current.id} className="absolute inset-0 h-full w-full" title={current.title}
            src={`https://www.youtube.com/embed/${current.id}?autoplay=1&rel=0`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${current.title}`} className="absolute inset-0">
            <img src={`https://i.ytimg.com/vi/${current.id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" />
            <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-lg">
              <Play size={22} className="ml-1 text-[#2b2a2e]" fill="currentColor" />
            </span>
          </button>
        )}
      </div>
      <ul className="mt-2">
        {videos.map((v) => (
          <li key={v.id}>
            <button type="button" onClick={() => { setSelected(v.id); setPlaying(true); }} aria-current={v.id === current.id}
              className={`min-h-[40px] w-full truncate text-left text-[13px] ${v.id === current.id ? 'font-semibold text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
              {v.title}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const titleFromFile = (name: string) => name.replace(/\.(mp3|m4a)$/i, '').replace(/_+/g, ' ').trim();

export interface Upload { file: string; title: string; url: string }

/** Public upload folder, e.g. "Playlists/Mantras". */
export function useUploads(folder: string): Upload[] {
  const [uploads, setUploads] = useState<Upload[]>([]);
  useEffect(() => {
    let live = true;
    listAll(ref(getStorage(), folder))
      .then((res) => Promise.all(res.items
        .filter((i) => /\.(mp3|m4a)$/i.test(i.name))
        .map(async (i) => ({ file: i.name, title: titleFromFile(i.name), url: await getDownloadURL(i) }))))
      .then((list) => { if (live) setUploads(list); })
      .catch(() => { /* no uploads is a normal state */ });
    return () => { live = false; };
  }, [folder]);
  return uploads;
}

/** Paid music uploads stay private; the server lists them for signed-in people. */
export function useMusicUploads(): { file: string; title: string }[] {
  const { user } = useAuth();
  const [uploads, setUploads] = useState<{ file: string; title: string }[]>([]);
  useEffect(() => {
    if (!user) return;
    let live = true;
    httpsCallable(functions, 'getMusicAccess')()
      .then((res) => { if (live) setUploads((res.data as { uploads?: { file: string; title: string }[] }).uploads ?? []); })
      .catch(() => { /* no uploads is a normal state */ });
    return () => { live = false; };
  }, [user]);
  return uploads;
}
