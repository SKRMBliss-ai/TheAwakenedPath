import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown, Play } from 'lucide-react';
import items from './guidedData.json';
import { GUIDED_PLAYLIST_ID } from '../../config/studios';

/**
 * Listen → Guided Meditation by Sim.
 *
 * All content lives in guidedData.json. To publish one: paste its YouTube id into
 * `youtubeId` and the upload day (YYYY-MM-DD) into `uploadDate`, then run
 * `node scripts/gen-guided-pages.mjs` so the public pages match.
 *
 * New videos also appear by themselves (getGuidedVideos, refreshed daily): one
 * whose title contains an item's `match` fills that "coming soon" card, the
 * rest are added after the items with their YouTube thumbnail.
 */
type Data = (typeof items)[number];
type Item = Pick<Data, 'slug' | 'title' | 'youtubeId' | 'length'>
  & Partial<Pick<Data, 'summary' | 'chapters' | 'questions' | 'transcript'>>
  & { cover: string };
interface Video { id: string; title: string; durationSec?: number; thumb: string }

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
const clock = (sec?: number) => (sec ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : '');

function merge(videos: Video[]): Item[] {
  const used = new Set(items.map(item => item.youtubeId).filter(Boolean));
  const own: Item[] = items.map(item => {
    let youtubeId = item.youtubeId;
    const match = 'match' in item ? item.match : undefined;
    if (!youtubeId && match) {
      const found = videos.find(v => !used.has(v.id) && plain(v.title).includes(match));
      if (found) { youtubeId = found.id; used.add(found.id); }
    }
    return { ...item, youtubeId, cover: `/guided-meditation/covers/${item.slug}.jpg` };
  });
  const added = videos
    .filter(v => !used.has(v.id) && !items.some(item => plain(v.title).includes(plain(item.title))))
    .map(v => ({ slug: v.id, title: v.title, youtubeId: v.id, length: clock(v.durationSec), cover: v.thumb }));
  return [...own, ...added];
}
const seconds = (at: string) => at.split(':').reduce((total, part) => total * 60 + Number(part), 0);

function Fold({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between px-5 py-3 text-[15px] font-semibold text-[var(--text-primary)]">
        {title}
        <ChevronDown size={18} className="transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-5 pb-5 text-[15px] leading-relaxed text-[var(--text-secondary)]">{children}</div>
    </details>
  );
}

function Player({ item, onBack }: { item: Item; onBack: () => void }) {
  const [start, setStart] = useState<number | null>(null);
  const playing = start !== null;
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <button type="button" onClick={onBack} className="mb-5 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 text-[14px] font-semibold text-[var(--text-primary)]">
        <ArrowLeft size={16} /> All guided meditations
      </button>

      <div className="relative aspect-video overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-black/5">
        {item.youtubeId && playing ? (
          <iframe
            key={start}
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}?autoplay=1&rel=0&start=${start}`}
            title={item.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <>
            <img src={item.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
            {item.youtubeId ? (
              <button type="button" onClick={() => setStart(0)} aria-label={`Play ${item.title}`} className="absolute inset-0 flex items-center justify-center bg-black/10">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 shadow-lg"><Play size={26} className="ml-1 text-[#2b2a2e]" fill="currentColor" /></span>
              </button>
            ) : (
              <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-4 py-2 text-[13px] font-semibold text-[#2b2a2e]">Video coming soon</span>
            )}
          </>
        )}
      </div>

      <h2 className="mt-6 font-serif text-3xl text-[var(--text-primary)]">{item.title}</h2>
      {item.summary && <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-secondary)]">{item.summary}</p>}
      {!item.summary && (
        <a href={`https://www.youtube.com/watch?v=${item.youtubeId}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-subtle)] px-5 text-[14px] font-semibold text-[var(--text-primary)]">
          Open on YouTube
        </a>
      )}

      <div className="mt-6 space-y-3">
        {item.youtubeId && item.chapters && (
          <Fold title="Chapters">
            <ul>
              {item.chapters.map(chapter => (
                <li key={chapter.at}>
                  <button type="button" onClick={() => setStart(seconds(chapter.at))} className="flex min-h-[44px] w-full items-center gap-4 text-left hover:text-[var(--text-primary)]">
                    <span className="w-10 tabular-nums text-[var(--text-muted)]">{chapter.at}</span>{chapter.label}
                  </button>
                </li>
              ))}
            </ul>
          </Fold>
        )}
        {item.transcript && <Fold title="Read the prayer"><p>{item.transcript}</p></Fold>}
        {item.questions && <Fold title="Common questions">
          {item.questions.map(({ q, a }) => (
            <div key={q} className="mb-4 last:mb-0">
              <p className="font-semibold text-[var(--text-primary)]">{q}</p>
              <p>{a}</p>
            </div>
          ))}
        </Fold>}
      </div>
    </div>
  );
}

export function GuidedBySim() {
  const [open, setOpen] = useState<Item | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  // If this fails the three prayers above still show, so there is no error state.
  useEffect(() => {
    fetch(`/api/guided-videos?playlistId=${encodeURIComponent(GUIDED_PLAYLIST_ID)}`)
      .then(r => r.json())
      .then(data => { if (Array.isArray(data?.videos)) setVideos(data.videos); })
      .catch(() => {});
  }, []);
  if (open) return <Player item={open} onBack={() => setOpen(null)} />;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--text-muted)]">Listen</p>
      <h1 className="mt-2 font-serif text-4xl text-[var(--text-primary)]">Guided Meditation by Sim</h1>
      <p className="mt-2 text-[15px] text-[var(--text-secondary)]">Short guided prayers for the morning, the evening and the moments you need direction.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {merge(videos).map(item => (
          <button key={item.slug} type="button" onClick={() => setOpen(item)} className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left transition-transform hover:-translate-y-1">
            <img src={item.cover} alt="" loading="lazy" className="aspect-video w-full object-cover" />
            <span className="block p-5">
              <span className="block font-serif text-xl leading-snug text-[var(--text-primary)]">{item.title}</span>
              <span className="mt-2 block text-[13px] text-[var(--text-muted)]">{[item.length && `${item.length} min`, !item.youtubeId && 'coming soon'].filter(Boolean).join(' · ')}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
