// The two in-app libraries: Mantras (Soulful Mantra Studio) and Sacred Sounds
// (meditation music). Both are SoundLibrary with their own tracks and playlists.

import { useMemo, useState } from 'react';
import { PlaylistVideos } from '../videos/PlaylistVideos';
import { MANTRA_PLAYLIST_ID } from '../../config/studios';
import { SoundLibrary, type LibraryTrack, type Playlist } from './SoundLibrary';
import { MANTRAS, MOMENTS, DEITIES, getMantraAudioUrl, thumb } from '../mantras/mantraData';
import { isAarti } from '../mantras/sadhana/sadhanaStore';
import { SACRED_TRACKS } from '../music/musicData';
import { VoiceService } from '../../services/voiceService';
import { useTheme } from '../../theme/ThemeSystem';
import { LatestFromStudio, useUploads, useMusicUploads } from './studioExtras';
import MeditationPlaylist from '../music/PlaylistVideos';

const MANTRA_FALLBACK_COVER = '/marketing/mantras/bowl-lotus.webp';

export function MantraLibrary({ previewAsGuest = false, previewAsOwner = false }: { previewAsGuest?: boolean; previewAsOwner?: boolean } = {}) {
  const uploads = useUploads('Playlists/Mantras');
  const [latestIds, setLatestIds] = useState<string[]>([]);
  const tracks: LibraryTrack[] = useMemo(() => [...MANTRAS.map((m) => ({
    id: `mantra:${m.slug}`,
    title: m.name,
    subtitle: `${m.deity} · ${m.occasions.slice(0, 2).join(' · ')}`,
    cover: m.cover || (m.videos?.[0] ? thumb(m.videos[0].id) : MANTRA_FALLBACK_COVER),
    path: m.audioUrl || getMantraAudioUrl(m.slug),
  })), ...uploads.map((u) => ({
    id: `upload:${u.file}`, title: u.title, subtitle: 'New recording', cover: MANTRA_FALLBACK_COVER, path: u.url,
  }))], [uploads]);

  const playlists: Playlist[] = useMemo(() => [
    { id: 'type:new', group: 'Type', name: 'New', blurb: 'The latest recordings.', trackIds: uploads.map((u) => `upload:${u.file}`) },
    // Aartis are whole songs, not repeated mantras, so they get their own list.
    { id: 'type:aarti', group: 'Type', name: 'Aarti', blurb: 'Devotional songs of offering, sung at the close of a puja.',
      trackIds: MANTRAS.filter((m) => isAarti(m.slug)).map((m) => `mantra:${m.slug}`) },
    ...MOMENTS.map((mo) => ({
      id: `moment:${mo.id}`, group: 'When', name: mo.label, blurb: mo.blurb,
      trackIds: MANTRAS.filter((m) => m.moments.includes(mo.id)).map((m) => `mantra:${m.slug}`),
    })),
    ...DEITIES.map((d) => ({
      id: `deity:${d}`, group: 'Deity', name: d, blurb: `Mantras to ${d}.`,
      trackIds: MANTRAS.filter((m) => m.deity === d).map((m) => `mantra:${m.slug}`),
    })),
  ], [uploads]);

  return (
    <>
      <LatestFromStudio channel="mantra" onShown={setLatestIds} />
      <PlaylistVideos playlistId={MANTRA_PLAYLIST_ID} heading="Soothing Mantra Chants" exclude={latestIds} />
      <SoundLibrary previewAsGuest={previewAsGuest} previewAsOwner={previewAsOwner} kind="mantras" kicker="Sounds" title="Mantras"
        description="Sacred chants by time of day, by deity and for every festival. Tap a chant to listen."
        cover="/marketing/mantras/emblem-sunburst.webp" tracks={tracks} playlists={playlists} />
    </>
  );
}

const MOOD_BLURB: Record<string, string> = {
  Calm: 'Soft and slow, for settling down.',
  Uplifting: 'Light and warm, for a brighter mood.',
  Deep: 'Spacious sound for deeper sitting.',
  Healing: 'Gentle tones for rest and recovery.',
  Meditation: 'Guided and ambient, for meditation.',
};

export function SacredSoundsLibrary({ previewAsGuest = false }: { previewAsGuest?: boolean } = {}) {
  const { mode } = useTheme();
  const fallback = VoiceService.getStorageUrl(`/Soundscapes/Images/sacred-bg-${mode === 'dark' ? 'dark' : 'light'}.webp`);

  const uploads = useMusicUploads();
  const tracks: LibraryTrack[] = useMemo(() => [...SACRED_TRACKS.map((t) => ({
    id: t.id,
    title: t.title,
    subtitle: `${t.mood} · ${t.description.split('. ')[0]}`,
    cover: t.coverImage ? (mode === 'dark' ? t.coverImage.dark : t.coverImage.light) : fallback,
    duration: t.duration,
    // The full files are private in Storage. The server hands out a short-lived
    // signed link only for free tracks, pass or membership holders and owners.
    path: t.audioPath,
    resolve: () => VoiceService.getSecureUrl(t.id, t.audioPath),
  })), ...uploads.map((u) => ({
    id: `upload:${u.file}`, title: u.title, subtitle: 'New recording', cover: fallback, path: u.file,
    resolve: () => VoiceService.getSecureUrl(`upload:${u.file}`, u.file),
  }))], [mode, fallback, uploads]);

  const playlists: Playlist[] = useMemo(() => {
    const moods = Array.from(new Set(SACRED_TRACKS.map((t) => t.mood)));
    const fresh = { id: 'mood:new', group: 'Mood', name: 'New', blurb: 'The latest recordings.', trackIds: uploads.map((u) => `upload:${u.file}`) };
    return [fresh, ...moods.map((m) => ({ id: `mood:${m}`, group: 'Mood', name: m, blurb: MOOD_BLURB[m] || '', trackIds: SACRED_TRACKS.filter((t) => t.mood === m).map((t) => t.id) }))];
  }, [uploads]);

  return (
    <>
      <LatestFromStudio channel="meditation" />
      <SoundLibrary previewAsGuest={previewAsGuest} kind="sacred_sounds" kicker="Sounds" title="Meditation Music"
        description="Meditation music for calm, sleep and deep practice. Tap a track to listen."
        cover={fallback} tracks={tracks} playlists={playlists} />
      {/* Below the tracks, so the list stays first. Padding clears the player bar. */}
      <div className="pb-32 text-[var(--text-primary)]"><MeditationPlaylist /></div>
    </>
  );
}
