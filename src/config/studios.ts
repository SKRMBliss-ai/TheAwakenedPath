// ─────────────────────────────────────────────────────────────────────────────
// The three Soulful studios: one YouTube channel each, one clear set of
// offerings under each. The home page cards, the footer and the video strip all
// read this file, so a handle or a page changes in ONE place.
//
//   Mind        → courses, the Mind Gym app, the Kids Mind Gym app
//   Mantras     → Indian mantras (also a playlist inside the Mind Gym app)
//   Meditation  → meditation music (also a playlist inside the Mind Gym app)
// ─────────────────────────────────────────────────────────────────────────────

export type StudioKey = 'mind' | 'mantra' | 'meditation';

export interface StudioOffering {
  label: string;
  /** One line: what it is. */
  line: string;
  /** Sales / explainer page. */
  learn: string;
  /** Where the product itself opens, when it is an app. */
  open?: { label: string; href: string };
  /** Product ids (catalog.ts) whose price is shown beside the offering. */
  plans?: string[];
}

export interface Studio {
  key: StudioKey;
  name: string;
  handle: string;
  /** Plain channel page, and the same page with the subscribe prompt armed. */
  url: string;
  subscribe: string;
  /** One line about what the channel publishes. */
  channelLine: string;
  accent: string;
  /** The studio's own logo, shown at the centre of its card. */
  logo: string;
  /** Pictures for the top of the home card: one fills it, two sit side by side. */
  images: { src: string; alt: string; contain?: boolean }[];
  offerings: StudioOffering[];
}

const yt = (handle: string) => `https://www.youtube.com/${handle}`;

export const STUDIOS: Studio[] = [
  {
    key: 'mind',
    name: 'Soulful Mind Studio',
    handle: '@soulfulmindstudiio',
    url: yt('@soulfulmindstudiio'),
    subscribe: `${yt('@soulfulmindstudiio')}?sub_confirmation=1`,
    channelLine: 'Sim Katyal’s courses, Mind Gym app demos and Kids Mind Gym videos.',
    accent: '#50727A',
    logo: '/SoulfulStudios/Mind/soulful-mind-studio-logo.webp',
    images: [
      { src: '/marketing/adult-guide-shruti-mic.webp', alt: 'Shruti Khungar, guide for the Mind Gym app' },
      { src: '/marketing/kids/hero-sim-diary.webp', alt: 'Sim Katyal with her son and the daily diary chart' },
    ],
    offerings: [
      { label: 'The Meditation Course', line: 'Our flagship course: train your focus step by step. Paid once, yours to keep. Also open to Adult Mind Gym members.', learn: '/meditation-course', plans: ['meditation_course'], open: { label: 'Open in the app', href: '/mindgym' } },
      { label: 'Mind Gym app', line: 'The web app: daily practice, journal, mantras and meditation music, with every course open while you are a member.', learn: '/aboutmindgym', plans: ['membership_monthly', 'membership_yearly'], open: { label: 'Open web app', href: '/mindgym' } },
      { label: 'Feelings & Emotions course', line: 'A guided course by Sim Katyal. Paid once, yours to keep.', learn: '/feelingsandemotioncourse', plans: ['emotion_feelings_course'] },
      { label: 'Kids Mind Gym', line: 'Feelings, stories and games for ages 3 to 12, with a live Zoom class.', learn: '/tiny-kids-transformations', plans: ['kids_zoom_monthly', 'kids_zoom_yearly'], open: { label: 'Open kids web app', href: '/mindgymforkids' } },
    ],
  },
  {
    key: 'mantra',
    name: 'Soulful Mantras Studio',
    handle: '@SoulfulMantraStudio',
    url: yt('@SoulfulMantraStudio'),
    subscribe: `${yt('@SoulfulMantraStudio')}?sub_confirmation=1`,
    channelLine: 'Sacred Indian mantras and chants, with their meaning.',
    accent: '#C4913A',
    logo: '/SoulfulStudios/Mantra/logo-light.webp',
    images: [{ src: '/marketing/mantras/exec-ce641b41-377a-428e-9ae9-53d82af4accf.png', alt: 'A golden Om on a white medallion', contain: true }],
    offerings: [
      { label: 'Mantras', line: 'Every mantra with Sanskrit, meaning and a mala counter. Also a playlist inside the Mind Gym web app.', learn: '/mantras', open: { label: 'Open web app', href: '/mindgym' } },
      { label: 'Mantra Pass', line: 'Every mantra, paid once.', learn: '/mantras/lifetime-pass', plans: ['mantra_lifetime_pass'] },
    ],
  },
  {
    key: 'meditation',
    name: 'Soulful Music Studio',
    handle: '@SoulfulMusicStudiio',
    url: yt('@SoulfulMusicStudiio'),
    subscribe: `${yt('@SoulfulMusicStudiio')}?sub_confirmation=1`,
    channelLine: 'Meditation music for calm, sleep and deep practice.',
    accent: '#3F7F86',
    logo: '/SoulfulStudios/Meditation/music-emblem.webp',
    images: [{ src: '/SoulfulStudios/Meditation/bowl.webp', alt: 'A glowing singing bowl with a lotus', contain: true }],
    offerings: [
      { label: 'Meditation music', line: 'Tracks for calm, sleep and deep practice. Also a playlist inside the Mind Gym web app.', learn: '/meditation-music', open: { label: 'Open web app', href: '/mindgym' } },
      { label: 'Meditation Music Pass', line: 'All the music, paid once.', learn: '/meditation-music/lifetime-pass', plans: ['meditation_music_pass'] },
    ],
  },
];

export const studio = (key: StudioKey) => STUDIOS.find((s) => s.key === key)!;

// Listen → "Wisdom by Sim" shows this YouTube playlist's latest videos.
// The id is the part after `list=` in the playlist URL (a real one is 34
// characters and starts with PL). While it is empty or unreadable, the page
// shows the latest uploads of the Soulful Mind Studio channel instead.
export const WISDOM_PLAYLIST_ID = 'PLcKxE6SWvbt0'; // confirmed by the owner (short id is correct)

// Listen → "Guided Meditation by Sim" adds whatever is put in this playlist
// ("Sim Meditations"). If it cannot be read, uploads with "prayer" or
// "meditation" in the title are shown instead.
export const GUIDED_PLAYLIST_ID = 'PLMsgu-FGob-o';
// "Soothing Mantra Chants": /mantras and the Mind Gym Mantras list.
export const MANTRA_PLAYLIST_ID = 'PLApE6CgWjH7s';
// "Meditation Course For Beginners": free videos on /meditation-course and in the course.
export const COURSE_PLAYLIST_ID = 'PLITIjUtgjCVM';
// "Meditation Music Playlist": /meditation-music and the Mind Gym Meditation Music list.
export const MEDITATION_PLAYLIST_ID = 'PLJgH3fpxa83s7fayyCsmcJCgE3p1R7YB6';
