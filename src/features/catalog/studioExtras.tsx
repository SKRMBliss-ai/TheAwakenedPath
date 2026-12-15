// Two automatic additions to the Mind Gym listening lists:
//  - StudioVideoRow: the channel's newest videos and its playlist, as one small
//    sideways row in the official YouTube player, below the library.
//  - useUploads / useMusicUploads: MP3s the owner drops into Firebase Storage
//    (see docs/playlist-uploads.md). The file name is the title.
import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { getDownloadURL, getStorage, listAll, ref } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase';
import { useAuth } from '../auth/AuthContext';
import { studio } from '../../config/studios';

interface Video { id: string; title: string }

const getVideos = (url: string): Promise<Video[]> => fetch(url)
  .then((r) => r.json())
  .then((d: { videos?: Video[] }) => (Array.isArray(d?.videos) ? d.videos : []))
  .catch(() => []); // the library above works without this row

export function StudioVideoRow({ channel, playlistId }: { channel: 'mantra' | 'meditation'; playlistId: string }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [playing, setPlaying] = useState<Video | null>(null);

  useEffect(() => {
    let live = true;
    Promise.all([
      getVideos(`/api/latest-videos?channel=${channel}`),
      getVideos(`/api/guided-videos?only=1&playlistId=${encodeURIComponent(playlistId)}`),
    ]).then(([latest, list]) => {
      const all = [...latest.slice(0, 4), ...list];
      if (live) setVideos(all.filter((v, i) => all.findIndex((x) => x.id === v.id) === i));
    });
    return () => { live = false; };
  }, [channel, playlistId]);

  const linkClass = 'inline-flex min-h-[48px] items-center text-base font-semibold underline text-[var(--text-primary)]';
  return (
    <section aria-labelledby="studio-videos" className="mt-10">
      <h2 id="studio-videos" className="font-serif text-2xl text-[var(--text-primary)] mb-3">New on YouTube</h2>
      {playing && (
        <div className="relative mb-3 aspect-video w-full max-w-2xl overflow-hidden rounded-2xl bg-black">
          <iframe key={playing.id} className="absolute inset-0 h-full w-full" title={playing.title}
            src={`https://www.youtube-nocookie.com/embed/${playing.id}?autoplay=1&rel=0`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        </div>
      )}
      {videos.length > 0 && (
        <ul className="flex gap-3 overflow-x-auto snap-x pb-2">
          {videos.map((v) => (
            <li key={v.id} className="w-60 flex-shrink-0 snap-start">
              <button type="button" onClick={() => setPlaying(v)} aria-label={`Play ${v.title}`} aria-current={playing?.id === v.id}
                className="block w-full text-left">
                <span className="relative block aspect-video overflow-hidden rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  {/* mqdefault exists for every video and is already 16:9 */}
                  <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-lg">
                    <Play size={18} className="ml-0.5 text-[#2b2a2e]" fill="currentColor" />
                  </span>
                </span>
                <span className="mt-2 line-clamp-2 text-base leading-snug text-[var(--text-primary)]">{v.title.replace(/\uFFFD+/g, '')}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-x-6">
        <a className={linkClass} href={studio(channel).url} target="_blank" rel="noopener noreferrer">{studio(channel).name} on YouTube</a>
        <a className={linkClass} href={`https://www.youtube.com/playlist?list=${playlistId}`} target="_blank" rel="noopener noreferrer">Whole playlist</a>
      </div>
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
