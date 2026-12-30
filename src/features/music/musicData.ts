import { VoiceService } from '../../services/voiceService';

export interface SacredTrack {
  id: string;
  title: string;
  artist: string;
  duration: string;
  previewUrl: string; // Kept for image logic if needed, but we'll use audioPath for secure playing
  audioPath: string; // The raw path in storage
  priceUSD: number;
  description: string;
  mood: 'Calm' | 'Uplifting' | 'Deep' | 'Healing' | 'Meditation';
  /** Plays in full for everyone from a public file (no price, no preview cut). */
  free?: boolean;
  coverImage?: {
    dark: string;
    light: string;
  };
}

/** One-time price of a single track. Mirrors COURSE_PRICES / COURSE_PRICES_INR in functions/index.js,
 *  which is what is actually charged. */
export const trackPrice = (t: SacredTrack, currency: 'INR' | 'USD'): number =>
  t.free ? 0 : currency === 'INR' ? (t.id === 'become-the-watcher' ? 1199 : 899) : t.priceUSD;

/** Free recordings shown beside the paid ones on /meditation-music and in the Mind Gym Sounds list.
 *  Kept apart from SACRED_TRACKS on purpose: that list drives prices, previews and the server's
 *  private-file table, none of which apply here. The file is public, in Storage under Mantras/. */
export const FREE_MUSIC_TRACKS: SacredTrack[] = [
  {
    id: 'karpur-gauram',
    title: 'Karpur Gauram',
    artist: 'Soulful Mantra Studio',
    duration: '02:47',
    previewUrl: '',
    audioPath: '/Mantras/कर्पूरगौरं करुणावतार.mp3',
    priceUSD: 0,
    free: true,
    description: 'The prayer of compassion to Shiva, sung at the close of aarti. Plays once in full, free. Looping and the mp3 come with the pass.',
    mood: 'Meditation',
  },
];

export const SACRED_TRACKS: SacredTrack[] = [
  {
    id: 'track_1',
    title: 'Mindful Meadows',
    artist: 'Sacred Sounds',
    duration: '15:00',
    previewUrl: VoiceService.getStorageUrl('/mp3/Music/budhaTranquilRemix1.mp3'),
    audioPath: '/Soundscapes/budhaTranquilRemix1.mp3',
    priceUSD: 14.99,
    description: 'A gentle ambient journey through soft winds and bird songs. Perfect for your daily presence practice.',
    mood: 'Calm',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/sacred-bg-dark.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/sacred-bg-light.webp')
    }
  },
  {
    id: 'track_2',
    title: "The Observer's Echo",
    artist: 'Sacred Sounds',
    duration: '00:28',
    previewUrl: VoiceService.getStorageUrl('/mp3/Music/WatchersPause.mp3'),
    audioPath: '/Soundscapes/WatchersPause.mp3',
    priceUSD: 14.99,
    description: 'A short, deep sonic bridge to silence. Use this as a quick anchor to return to the witness state in between your daily activities.',
    mood: 'Deep',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/observer-echo-dark.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/observer-echo-light.webp')
    }
  },
  {
    id: 'gratitude-flow',
    title: 'Gratitude Flow',
    artist: 'Sacred Sounds',
    duration: '03:59',
    previewUrl: VoiceService.getStorageUrl('/mp3/Music/OceanofHooponopono.mp3'),
    audioPath: '/Soundscapes/OceanofHooponopono.mp3',
    priceUSD: 14.99,
    description: 'A serene immersion in the healing frequencies of Ho’oponopono. Gentle waves and ethereal hums carry the mantra of reconciliation and love.',
    mood: 'Uplifting',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/gratitude-flow-dark.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/gratitude-flow-light.webp')
    }
  },
  {
    id: 'gratitude-flow-harmonic',
    title: 'Gratitude Flow (Harmonic)',
    artist: 'Sacred Sounds',
    duration: '04:43',
    previewUrl: VoiceService.getStorageUrl('/mp3/Music/OceanofHooponoponoWithMusic.mp3'),
    audioPath: '/Soundscapes/OceanofHooponoponoWithMusic.mp3',
    priceUSD: 14.99,
    description: 'An enriched version of the Ho’oponopono journey, featuring soft melodic layers and synths that deepen the heart-opening experience.',
    mood: 'Uplifting',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/gratitude-flow-harmonic-dark.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/gratitude-flow-harmonic-light.webp')
    }
  },
  {
    id: 'cellular-healing',
    title: 'Cellular Healing',
    artist: 'Sacred Sounds',
    duration: '04:09',
    previewUrl: VoiceService.getStorageUrl('/mp3/Music/budhaflutewithtabla1.mp3'),
    audioPath: '/Soundscapes/budhaflutewithtabla1.mp3',
    priceUSD: 14.99,
    description: 'Grounding Tabla rhythms meet the celestial breath of the Buddha Flute. Specifically designed to harmonize biological rhythms and restore inner peace.',
    mood: 'Healing',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/cellular-healing-dark.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/cellular-healing-light.webp')
    }
  },
  {
    id: 'om-vacuum',
    title: 'Om Vacuum',
    artist: 'Sacred Sounds',
    duration: '07:59',
    previewUrl: VoiceService.getStorageUrl('/mp3/Music/OmVacuum.mp3'),
    audioPath: '/Soundscapes/OmVacuum.mp3',
    priceUSD: 14.99,
    description: 'A concentrated primordial Om resonance that acts as a mental vacuum, drawing out thoughts and leaving only the vast, silent space of being.',
    mood: 'Deep',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/om-vacuum-dark.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/om-vacuum-light.webp')
    }
  },
  {
    id: 'become-the-watcher',
    title: 'Become the Watcher with OM Sound',
    artist: 'Sacred Sounds',
    duration: '08:25',
    previewUrl: VoiceService.getStorageUrl('/mp3/Music/BecomeWatcherWithOM.mp3'),
    audioPath: '/Soundscapes/BecomeWatcherWithOM.mp3',
    priceUSD: 19.99,
    description: 'A guided sonic portal into the presence of the Watcher. Merges the power of the long Om chant with silence to reveal the witnessing consciousness.',
    mood: 'Deep',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/become-watcherwithOmDark.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/become-watcherwithOmLight.webp')
    }
  },
  {
    id: 'worry-small-1',
    title: 'Worry-Free Presence',
    artist: 'Sacred Sounds',
    duration: '10:00',
    previewUrl: VoiceService.getStorageUrl('/Soundscapes/MakeEveryWorryLookSmall.mp3'),
    audioPath: '/Soundscapes/MakeEveryWorryLookSmall.mp3',
    priceUSD: 14.99,
    description: "A spacious sonic landscape designed to shrink the mind's burdens and anchor you in the eternal Now.",
    mood: 'Healing',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/MakeEveryWorryLookSmallDark1.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/MakeEveryWorryLookSmallLight1.webp')
    }
  },
  {
    id: 'worry-small-2',
    title: 'Ethereal Resilience',
    artist: 'Sacred Sounds',
    duration: '12:00',
    previewUrl: VoiceService.getStorageUrl('/Soundscapes/MakeEveryWorryLookSmall1.mp3'),
    audioPath: '/Soundscapes/MakeEveryWorryLookSmall1.mp3',
    priceUSD: 14.99,
    description: 'An enriched harmonic journey that restores inner balance and makes every obstacle feel like a small wave in a vast ocean.',
    mood: 'Healing',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/MakeEveryWorryLookSmallDark2.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/MakeEveryWorryLookSmallLight2.webp')
    }
  },
  {
    id: 'the-watcher-identity',
    title: 'I am the one who watches',
    artist: 'Sacred Sounds',
    duration: '10:00',
    previewUrl: VoiceService.getStorageUrl('/Soundscapes/Thereisavoiceandthereisyou.mp3'),
    audioPath: '/Soundscapes/Thereisavoiceandthereisyou.mp3',
    priceUSD: 14.99,
    description: 'A profound meditative soundscape for resting in the seat of the Witness. Let the world fade as you return to the one who is looking.',
    mood: 'Meditation',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/watcher-dark.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/watcher-light.webp')
    }
  },
  {
    id: 'tired-of-searching-guru',
    title: 'I am tired of searching a guru',
    artist: 'Sacred Sounds',
    duration: '12:45',
    previewUrl: VoiceService.getStorageUrl('/Soundscapes/TiredOfSearching.mp3'),
    audioPath: '/Soundscapes/TiredOfSearching.mp3',
    priceUSD: 14.99,
    description: 'A transformative soundscape documenting the shift from external seeking to internal discovery. When the searcher stops, the Truth is found.',
    mood: 'Meditation',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/guru-dark.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/guru-light.webp')
    }
  },
  {
    id: 'you-are-space',
    title: 'You are Space',
    artist: 'Sacred Sounds',
    duration: '15:20',
    previewUrl: VoiceService.getStorageUrl('/Soundscapes/TiredOfSearchingLIVE.mp3'),
    audioPath: '/Soundscapes/TiredOfSearchingLIVE.mp3',
    priceUSD: 14.99,
    description: 'A profound immersion in the awareness of space. This live recording guides you beyond the limited identity into the vast emptiness that holds all things.',
    mood: 'Meditation',
    coverImage: {
      dark: VoiceService.getStorageUrl('/Soundscapes/Images/Youarespacedark.webp'),
      light: VoiceService.getStorageUrl('/Soundscapes/Images/Youarespacelight.webp')
    }
  }
];

