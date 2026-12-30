// The two in-app libraries: Mantras (Soulful Mantra Studio) and Sacred Sounds
// (meditation music). Both are SoundLibrary with their own tracks and playlists.

import { useMemo } from 'react';
import { MANTRA_PLAYLIST_ID, MEDITATION_PLAYLIST_ID } from '../../config/studios';
import { SoundLibrary, type LibraryTrack, type Playlist } from './SoundLibrary';
import { MANTRAS, MOMENTS, DEITIES, getMantraAudioUrl, thumb } from '../mantras/mantraData';
import { isAarti } from '../mantras/sadhana/sadhanaStore';
import { SACRED_TRACKS, FREE_MUSIC_TRACKS } from '../music/musicData';
import { VoiceService } from '../../services/voiceService';
import { useTheme } from '../../theme/ThemeSystem';
import { StudioVideoRow, useUploads, useMusicUploads } from './studioExtras';

const MANTRA_FALLBACK_COVER = '/marketing/mantras/bowl-lotus.webp';

export function MantraLibrary({ previewAsGuest = false, previewAsOwner = false, featured }: { previewAsGuest?: boolean; previewAsOwner?: boolean; featured?: string } = {}) {
  const uploads = useUploads('Playlists/Mantras');
  const tracks: LibraryTrack[] = useMemo(() => {
    const all: LibraryTrack[] = [...MANTRAS.map((m) => ({
    id: `mantra:${m.slug}`,
    title: m.name,
    subtitle: `${m.deity} · ${m.occasions.slice(0, 2).join(' · ')}`,
    cover: m.cover || (m.videos?.[0] ? thumb(m.videos[0].id) : MANTRA_FALLBACK_COVER),
    path: m.audioUrl || getMantraAudioUrl(m.slug),
  })), ...uploads.map((u) => ({
    id: `upload:${u.file}`, title: u.title, subtitle: 'New recording', cover: MANTRA_FALLBACK_COVER, path: u.url,
  }))];
    // A shared link puts its mantra first. The first three tracks are the free ones, so
    // that mantra and the next two open for visitors, and the rest stay locked.
    const first = featured ? all.find((t) => t.id === `mantra:${featured}`) : undefined;
    return first ? [first, ...all.filter((t) => t !== first)] : all;
  }, [uploads, featured]);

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
    <SoundLibrary previewAsGuest={previewAsGuest} previewAsOwner={previewAsOwner} kind="mantras" title="Mantras"
      description="Sacred chants for your day. Tap one to listen."
      freeLoopId={featured ? `mantra:${featured}` : undefined}
      cover="/marketing/mantras/emblem-sunburst.webp" tracks={tracks} playlists={playlists} mainGroup="When"
      after={<StudioVideoRow channel="mantra" playlistId={MANTRA_PLAYLIST_ID} />} />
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
  })), ...FREE_MUSIC_TRACKS.map((t) => ({
    // A public file that plays for everyone, so no signed link and no lock.
    id: t.id, title: t.title, subtitle: `${t.mood} · ${t.description.split('. ')[0]}`, cover: fallback, duration: t.duration,
    path: t.audioPath, free: true,
  })), ...uploads.map((u) => ({
    id: `upload:${u.file}`, title: u.title, subtitle: 'New recording', cover: fallback, path: u.file,
    resolve: () => VoiceService.getSecureUrl(`upload:${u.file}`, u.file),
  }))], [mode, fallback, uploads]);

  const playlists: Playlist[] = useMemo(() => {
    const every = [...SACRED_TRACKS, ...FREE_MUSIC_TRACKS];
    const moods = Array.from(new Set(every.map((t) => t.mood)));
    const fresh = { id: 'mood:new', group: 'Mood', name: 'New', blurb: 'The latest recordings.', trackIds: uploads.map((u) => `upload:${u.file}`) };
    return [fresh, ...moods.map((m) => ({ id: `mood:${m}`, group: 'Mood', name: m, blurb: MOOD_BLURB[m] || '', trackIds: every.filter((t) => t.mood === m).map((t) => t.id) }))];
  }, [uploads]);

  return (
    <SoundLibrary previewAsGuest={previewAsGuest} kind="sacred_sounds" title="Meditation Music"
      description="Calm music for rest, sleep and practice. Tap a track to listen."
      cover={fallback} tracks={tracks} playlists={playlists} mainGroup="Mood"
      after={<StudioVideoRow channel="meditation" playlistId={MEDITATION_PLAYLIST_ID} />} />
  );
}
