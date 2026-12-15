import type { NavLink } from './SiteChrome';

/**
 * THE site menu, kept short so a beginner reads it at a glance:
 *   Courses · For my child · Mantras & Music · Pricing
 * Every course is under Courses. The Mind Gym app is not a product in the menu:
 * it comes with membership, and people open it with the header button.
 * Pass `home: true` on the home page so in-page links scroll.
 */
export function siteNav({ home = false }: { home?: boolean } = {}): NavLink[] {
  const base = home ? '' : '/';
  return [
    {
      label: 'Courses',
      subItems: [
        { label: 'Meditation Course', sub: 'Learn to focus, step by step', href: '/meditation-course' },
        { label: 'Feelings & Emotions', sub: 'Understand what you feel', href: '/feelingsandemotioncourse' },
      ],
    },
    { label: 'For my child', href: '/tiny-kids-transformations' },
    {
      label: 'Mantras & Music',
      subItems: [
        { label: 'Mantras', sub: 'Listen and chant', href: '/mantras' },
        { label: 'Meditation Music', sub: 'For calm and sleep', href: '/meditation-music' },
      ],
    },
    {
      label: 'Pricing',
      subItems: [
        { label: 'Membership', sub: 'Every course and the Mind Gym app', href: '/pricing' },
        { label: 'Mantra Pass', sub: 'All mantras without ads, for life', href: '/mantras/lifetime-pass' },
        { label: 'Meditation Music Pass', sub: 'All meditation music', href: '/meditation-music/lifetime-pass' },
      ],
    },
    {
      label: 'More',
      secondary: true,
      subItems: [
        { label: 'Free guides', sub: 'Articles and tools', href: `${base}#tools` },
        { label: 'Blog', sub: 'Weekly posts', href: '/blog' },
        { label: 'Breathing timer', sub: 'Free, no sign-up', href: '/breathwork' },
        { label: 'Videos', sub: 'Watch on YouTube', href: `${base}#videos` },
        { label: 'About us', sub: 'Our story', href: '/about-us' },
      ],
    },
  ];
}
