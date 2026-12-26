// The owner's "Meditation Music" playlist on /meditation-music and the Mind Gym
// Meditation Music list, using the site's shared playlist block: YouTube's own
// player, list cached on the server for a day, nothing downloaded or re-hosted.

import type { CSSProperties } from 'react';
import { PlaylistVideos } from '../videos/PlaylistVideos';
import { MEDITATION_PLAYLIST_ID } from '../../config/studios';

export default function MeditationPlaylist({ style }: { style?: CSSProperties }) {
  return (
    <PlaylistVideos playlistId={MEDITATION_PLAYLIST_ID} heading="From the meditation playlist" style={style}>
      <a href={`https://www.youtube.com/playlist?list=${MEDITATION_PLAYLIST_ID}`} target="_blank" rel="noopener noreferrer"
        className="inline-flex min-h-[44px] items-center text-[14px] font-semibold underline">
        Open the whole playlist on YouTube
      </a>
    </PlaylistVideos>
  );
}
