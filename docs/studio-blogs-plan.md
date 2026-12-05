# Three studio blogs: draft plan

Status: draft for the owner to review. Nothing here is built yet.

## Goal

Each studio gets its own blog, so a reader who arrives from search lands among
posts about one thing and is one click from that studio's offer:

| Studio | YouTube | Blog is about | Where readers go next |
|---|---|---|---|
| Soulful Mind Studio | @SoulfulMindStudio | feelings and emotions, overthinking, presence, kids' emotional skills | `/aboutmindgym`, `/feelingsandemotioncourse`, `/tiny-kids-transformations` |
| Soulful Mantra Studio | @SoulfulMantraStudio | mantra meanings, festivals and puja order, daily chanting practice | `/mantras`, `/mantras/<slug>`, `/mantras/lifetime-pass` |
| Soulful Meditation Studio | channel id `UC4fWM05gXkqMz4-QCLuCcjA` (handle still @SoulfulIntelligenceStudio) | meditation music for sleep, calm and deep practice; how to sit | `/meditation-music`, `/meditation-music/lifetime-pass`, `/meditation-course` |

## Addresses

Recommended: one folder per studio, so each blog has its own index, feed and
sitemap section.

- `/blog/mind`, `/blog/mind/<slug>`
- `/blog/mantras`, `/blog/mantras/<slug>`
- `/blog/meditation`, `/blog/meditation/<slug>`

The existing `/guides/<slug>` articles (feelings vs emotions, overthinking,
witness consciousness, Power of Now) are Mind Studio content. Keep their URLs
(they are indexed) and list them on `/blog/mind`; don't move them.

## How to build it (reuse what exists)

1. **Static pages, not the app bundle.** `scripts/gen-guided-pages.mjs` already
   writes crawlable HTML into `public/` and keeps its sitemap block current.
   Copy that pattern as `scripts/gen-blog-pages.mjs`: one JSON (or Markdown with
   front matter) file per post under `content/blog/<studio>/`, one generated
   `index.html` per post, one per studio index, and a
   `<!-- blog:<studio>:start/end -->` block in `public/sitemap.xml`.
2. **Post fields** (a subset of `ContentArticle` in
   `src/features/content/data/contentEngineData.ts`): slug, studio, title,
   description, publishDate, updated, author, heroImage, youtubeId (optional),
   body (Markdown), faqs (optional), related offer (one product or page).
3. **Structured data:** `BlogPosting` on each post, `Blog` on each index,
   `VideoObject` when a post embeds a studio video, `FAQPage` only when there are
   real questions. Author is a real person: Sim Katyal or Shruti Khungar.
4. **Look:** reuse the site header and footer markup (`SiteChrome`), so each
   blog uses its studio's brand and footer column, as the music pages do.
5. **One call to action per post**, matched to the studio, with the price read
   from `src/features/catalog/catalog.ts` at build time so it never drifts.

## Where posts come from (no invented content)

- **Mind:** Sim's course episodes and Mind Gym demos on @SoulfulMindStudio. Each
  video becomes a written post with the video embedded.
- **Mantras:** `src/features/mantras/mantraData.ts` already holds Sanskrit,
  meaning and festival tags. Posts should be about *practice*: festival guides
  ("Dhanteras: the mantras in puja order"), how to keep a 21 or 40 day sankalp.
  Each one links to the `/mantras/<slug>` pages and doesn't copy them.
- **Meditation:** one post per mood (calm, deep, healing, uplifting), naming the
  real tracks in `src/features/music/musicData.ts`, plus "how to sit" posts that
  lead to the Meditation Course.

## First posts (suggested, 3 per studio)

- Mind: Feelings vs emotions, in five minutes (from the existing guide and Ep 1);
  Helping a 5-year-old name a big feeling (from the kids diary); What the Reset
  Rule teaches about a wandering mind.
- Mantras: Dhanteras and Diwali mantras, in order; Karagre Vasate: a 40-day
  morning practice; Mala counting without losing count.
- Meditation: Music for falling asleep (sleep timer how-to); A 10-minute sit
  with one track on loop; Ho'oponopono music: what the words mean.

## Phases

1. Generator, three empty indexes, sitemap blocks, header and footer links
   (about one session).
2. Three posts per studio, written from the sources above and reviewed by the
   owner before publishing.
3. One post per studio per month, with each new YouTube video. Optional RSS
   feeds per studio.

## Decisions for the owner

- URL shape: `/blog/<studio>` (recommended) or a subdomain per studio.
- Who signs each blog: Sim for Mind and Meditation, Shruti or the studio for
  Mantras?
- Cadence you can sustain: monthly is the suggested floor.
- Rename the Meditation channel's YouTube handle to @SoulfulMeditationStudio?
  The site now links by channel id, so it works either way.
