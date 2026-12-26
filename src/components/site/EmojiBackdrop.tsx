import SiteBackdrop from './SiteBackdrop';
import { useSiteTheme } from '../../lib/siteTheme';

/**
 * The home-page mandala plus a few large, faint emojis that drift slowly, in the
 * spirit of the characters behind the kids pages. Each page picks its own set.
 *
 * Render it as the first thing inside (or just before) the page root, like
 * SiteBackdrop. It is fixed, decorative and never takes a click.
 * public/breathwork/index.html carries its own plain-HTML copy of this.
 */
const SETS = {
  meditation: ['🧘', '🧘', '🌿', '✨', '🧘‍♀️', '🌙', '🧠', '🕯️', '☀️'],
  music: ['🎵', '🎧', '🌙', '🎶', '☁️', '🪕', '⭐', '🌊', '🎼'],
  mantra: ['ॐ', '📿', '🪔', '🌺', '🔔', 'ॐ', '🙏', '🧘', '🐚'],
};

// left %, top %, size multiplier, seconds per drift. Kept towards the edges so the
// middle column of text stays calm; phones show the first six.
const SPOTS: [number, number, number, number][] = [
  [3, 14, 1.1, 17], [82, 9, 1.25, 21], [-3, 58, 1.35, 23], [85, 46, 1, 19], [12, 83, 1, 22], [76, 79, 1.2, 18],
  [22, 36, 0.7, 25], [66, 27, 0.65, 20], [48, 90, 0.75, 24],
];

const CSS = `
  /* Text and cards sit above the backdrop, so it never washes over them. In a layer, so any utility class still wins. */
  @layer base { :where(h1, h2, h3, h4, p, ul, ol, figure, article, details, form, nav, a, button, div[style*="border-radius"], div[class*="card"]) { position: relative; z-index: 1; } }
  .emb { position: fixed; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; user-select: none; }
  .emb span { position: absolute; line-height: 1; font-size: calc(clamp(58px, 10vw, 150px) * var(--k)); filter: blur(2.5px); transition: filter .5s ease;
    animation: emb-drift var(--d) ease-in-out infinite alternate; }
  @keyframes emb-drift { from { transform: translate3d(0, -14px, 0) rotate(-7deg); } to { transform: translate3d(0, 18px, 0) rotate(7deg); } }
  @media (max-width: 640px) { .emb span:nth-child(n+7) { display: none; } }
  @media (hover: hover) {
    .emb span { filter: blur(1px); }
    body:has(:is(a, button, summary, article, input, video, figure):is(:hover, :focus-visible)) .emb span { filter: blur(6px); }
  }
  @media (prefers-reduced-motion: reduce) { .emb span { animation: none; transition: none; } }
`;

export default function EmojiBackdrop({ set }: { set: keyof typeof SETS }) {
  const { palette } = useSiteTheme();
  return (
    <>
      <SiteBackdrop />
      <style>{CSS}</style>
      <div className="emb" aria-hidden="true" style={{ opacity: palette.isDark ? 0.3 : 0.26, color: palette.BROWN }}>
        {SPOTS.map(([x, y, k, d], i) => (
          <span key={i} style={{ left: `${x}%`, top: `${y}%`, '--k': k, '--d': `${d}s` } as React.CSSProperties}>{SETS[set][i]}</span>
        ))}
      </div>
    </>
  );
}
