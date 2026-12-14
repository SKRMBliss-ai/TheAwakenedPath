// Publishes this week's studio blog posts, with no approval step, and writes
// public/blog/latest.json, which the Friday email reads.
//   node scripts/weekly-blog.mjs
// Switch off: set "enabled" to false in content/blog/config.json.
// Words come only from the video's own title and description, the weekly essays
// (content/blog/essays.json) and the mantra pages' data. Nothing is generated.
// One post per studio per ISO week; a video is never featured twice.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(root, ...p);
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const write = (file, text) => { mkdirSync(path.dirname(file), { recursive: true }); writeFileSync(file, text); };

if (!readJson(at('content/blog/config.json')).enabled) {
  console.log('weekly blog is switched off (content/blog/config.json)');
  process.exit(0);
}

const SITE = 'https://www.skrmblissai.in';
const STUDIOS = {
  mind: {
    name: 'Soulful Mind Studio', handle: '@soulfulmindstudiio', channelId: 'UCrcEfgTkrmlMMVc8v4o7AYg',
    about: 'Feelings, prayer and meditation with Sim Katyal.', author: { '@type': 'Person', name: 'Sim Katyal' },
    links: [['/meditation-course', 'The Meditation Course'], ['/feelingsandemotioncourse', 'Feelings & Emotions course'], ['/aboutmindgym', 'Mind Gym app']],
  },
  mantras: {
    name: 'Soulful Mantras Studio', handle: '@SoulfulMantraStudio', channelId: 'UCTnnd3vblEx7L04ck8cQSTw',
    about: 'Sacred Indian mantras, with their meaning.',
    links: [['/mantras', 'All mantras'], ['/mantras/lifetime-pass', 'Mantra Pass']],
  },
  meditation: {
    name: 'Soulful Meditation Studio', handle: '@SoulfulMeditationStudio', channelId: 'UC4fWM05gXkqMz4-QCLuCcjA',
    about: 'Meditation music for calm, sleep and deep practice.',
    links: [['/meditation-music', 'Meditation music'], ['/meditation-course', 'The Meditation Course']],
  },
};
const PAGE = { mind: '/meditation-course', mantras: '/mantras', meditation: '/meditation-music' };
const subscribe = (s) => `https://www.youtube.com/${s.handle}?sub_confirmation=1`;

const now = new Date();
const today = now.toISOString().slice(0, 10);

/** ISO week, matching isoWeekNumber in functions/index.js. */
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1);
  return { year: t.getUTCFullYear(), week: Math.ceil(((t - yearStart) / 86400000 + 1) / 7) };
}
const { year, week } = isoWeek(now);
const weekKey = `${year}-W${String(week).padStart(2, '0')}`;

const decode = (s = '') => s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Full-length uploads from the public feed, newest first. [] if unreadable. */
async function uploads(studio) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${studio.channelId}`, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = await res.text();
      return (xml.match(/<entry>[\s\S]*?<\/entry>/g) || [])
        .filter((e) => !e.includes('youtube.com/shorts/'))
        .map((e) => ({
          id: e.match(/<yt:videoId>([^<]+)</)?.[1],
          title: decode(e.match(/<title>([^<]*)</)?.[1]).replace(/\s+/g, ' ').trim(),
          publishedAt: e.match(/<published>([^<]+)</)?.[1] || '',
          description: decode(e.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1]),
        }))
        .filter((v) => v.id && !/#shorts/i.test(v.title))
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    } catch (e) {
      console.warn(`${studio.name}: feed attempt ${attempt} failed: ${e.message}`);
      await new Promise((r) => setTimeout(r, attempt * 5000));
    }
  }
  return [];
}

/** The description without links, hashtags, handles, link headings or search
 *  keywords, cut at a paragraph boundary. */
function clean(text) {
  const paragraphs = text.split('\n').map((l) => l.trim())
    .filter((l) => !/https?:|www\.|@|^#|^[-=_━─•*]{3,}|also searched|:\*\*$/i.test(l))
    .join('\n').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  let out = '';
  for (const p of paragraphs) {
    if (out.length + p.length > 2000) break;
    out += `${p}\n\n`;
  }
  return out.trim();
}

async function loadMantras() {
  const out = await build({ entryPoints: [at('src/features/mantras/mantraData.ts')], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'error' });
  const mod = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
  return mod.MANTRAS;
}

const posts = Object.keys(STUDIOS).flatMap((key) => {
  const dir = at('content/blog', key);
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => readJson(path.join(dir, f))) : [];
});
const featured = new Set(posts.map((p) => p.videoId).filter(Boolean));
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

const fresh = [];
for (const [key, studio] of Object.entries(STUDIOS)) {
  if (posts.some((p) => p.studio === key && p.week === weekKey)) continue;
  const list = await uploads(studio);
  let video = list[0];
  if (key === 'mind') {
    const prayer = list.find((v) => /prayer|meditation/i.test(v.title));
    console.log(prayer ? 'mind: newest upload with "prayer" or "meditation" in its title' : 'mind: no prayer or meditation title found, using the newest upload');
    video = prayer || video;
  }
  if (video && featured.has(video.id)) video = undefined;

  const post = { studio: key, week: weekKey, date: today };
  if (video) Object.assign(post, { videoId: video.id, title: video.title, uploaded: video.publishedAt, body: clean(video.description) });

  if (key === 'mind') {
    const essays = readJson(at('content/blog/essays.json'));
    const essay = essays[week % essays.length];
    if (video && !posts.some((p) => p.essayId === essay.id)) post.essayId = essay.id;
  }
  if (key === 'mantras') {
    const mantras = await loadMantras();
    const used = new Set(posts.map((p) => p.mantra));
    const flat = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
    const match = video && mantras.find((m) => m.videos?.some((v) => v.id === video.id) || flat(video.title).includes(flat(m.name)));
    const mantra = match && !used.has(match.slug) ? match : mantras.find((m) => !used.has(m.slug));
    if (mantra) {
      post.mantra = mantra.slug;
      post.mantraText = { name: mantra.name, devanagari: mantra.devanagari, transliteration: mantra.transliteration, meaning: mantra.meaning, when: mantra.when };
      if (!video) {
        const own = mantra.videos?.find((v) => !featured.has(v.id));
        if (own) Object.assign(post, { videoId: own.id, uploaded: '' });
        post.title = `${mantra.name}: words and meaning`;
        post.body = mantra.blurb;
      }
    }
  }
  if (!post.title) { console.log(`${key}: nothing new, no post`); continue; }

  post.slug = `${slugify(post.title) || post.videoId.toLowerCase()}-${today}`;
  write(at('content/blog', key, `${post.slug}.json`), `${JSON.stringify(post, null, 2)}\n`);
  posts.push(post);
  if (video) fresh.push(post);
  console.log(`${key}: published ${post.slug}`);
}

// ── Pages ───────────────────────────────────────────────────────────────────
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const para = (t) => t.split(/\n{2,}/).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('\n');
const urlOf = (p) => `/blog/${p.studio}/${p.slug}`;
const essays = readJson(at('content/blog/essays.json'));
const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/** Cut at a word boundary. */
const cut = (text, max) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`);
const describe = (p) => cut((p.body || p.title).replace(/\*\*|\s+/g, (m) => (m === '**' ? '' : ' ')).trim(), 155);
const crumbs = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${url}` })),
});
const ORG = { '@type': 'Organization', name: 'Soulful Mind Studio', url: SITE, logo: `${SITE}/pwa-512x512.png` };

/** Share row: plain links and a few lines of script, nothing third-party. */
function shareBar(url, title) {
  const full = `${SITE}${url}`;
  const u = encodeURIComponent(full);
  const t = encodeURIComponent(title);
  return `<div class="share">
<span>Share:</span>
<button type="button" data-native hidden onclick="navigator.share({title:document.title,url:'${full}'}).catch(function(){})">Share</button>
<a href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener">WhatsApp</a>
<a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a>
<a href="https://twitter.com/intent/tweet?text=${t}&amp;url=${u}" target="_blank" rel="noopener">X</a>
<button type="button" onclick="var b=this;navigator.clipboard.writeText('${full}').then(function(){b.textContent='Copied'})">Copy link</button>
</div>
<script>if(navigator.share)document.querySelector('[data-native]').hidden=false</script>`;
}

function page({ url, title, description, image, schema, body, published, share }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${url}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<link rel="alternate" type="application/rss+xml" title="Soulful Studios blog" href="${SITE}/blog/feed.xml">
<meta property="og:type" content="${published ? 'article' : 'website'}">
<meta property="og:site_name" content="Soulful Mind Studio">
${published ? `<meta property="article:published_time" content="${published}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${image || `${SITE}/pwa-512x512.png`}">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : ''}
<style>body{margin:0;background:#F6F2EA;color:#2E261C;font:17px/1.75 Georgia,serif}main{max-width:680px;margin:0 auto;padding:24px 18px 48px}a{color:#8B6A1A}h1{font-size:28px;line-height:1.3;font-weight:normal}h2{font-size:20px}iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:10px}nav,footer{font-size:14px}footer{border-top:1px solid #d9cba6;margin-top:36px;padding-top:16px}.share{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:28px;font-size:15px}.share a,.share button{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 14px;border:1px solid #b8973a;border-radius:999px;background:transparent;color:inherit;font:inherit;text-decoration:none;cursor:pointer}.share [hidden]{display:none}@media(prefers-color-scheme:dark){body{background:#17130d;color:#f1e9da}a{color:#e6c57d}footer{border-color:#4a3f28}}</style>
</head>
<body><main>
<nav><a href="/">Home</a> · <a href="/blog">Blog</a></nav>
${body}
${share ? shareBar(url, share) : ''}
<footer>
<p>Subscribe on YouTube: ${Object.values(STUDIOS).map((s) => `<a href="${subscribe(s)}">${s.name}</a>`).join(' · ')}</p>
</footer>
</main></body>
</html>
`;
}

posts.sort((a, b) => b.date.localeCompare(a.date));
for (const p of posts) {
  const s = STUDIOS[p.studio];
  const essay = essays.find((e) => e.id === p.essayId);
  const m = p.mantraText;
  const url = urlOf(p);
  const body = [
    `<p><a href="/blog/${p.studio}">${s.name}</a> · ${p.date}</p>`,
    `<h1>${esc(p.title)}</h1>`,
    p.videoId ? `<iframe src="https://www.youtube.com/embed/${p.videoId}" title="${esc(p.title)}" allowfullscreen loading="lazy"></iframe>\n<p><a href="https://www.youtube.com/watch?v=${p.videoId}">Watch on YouTube</a></p>` : '',
    para(p.body || ''),
    m ? `<h2>${esc(m.name)}</h2>\n<p lang="sa">${m.devanagari.map(esc).join('<br>')}</p>\n<p><em>${m.transliteration.map(esc).join('<br>')}</em></p>\n<p><strong>Meaning:</strong> ${esc(m.meaning)}</p>\n<p><strong>When:</strong> ${esc(m.when)}</p>\n<p><a href="/mantras/${p.mantra}">Open the ${esc(m.name)} page</a></p>` : '',
    essay ? `<h2>${esc(essay.subject)}</h2>\n${essay.story.map((t) => para(t)).join('\n')}\n${essay.points.map((pt) => `<h2>${esc(pt.h)}</h2>\n${pt.p.map((t) => para(t)).join('\n')}`).join('\n')}\n<p>${esc(essay.practiceIntro)}</p>\n<p><em>${esc(essay.practiceQuote)}</em></p>\n<p>${esc(essay.practiceOutro)}</p>` : '',
    `<p>${s.links.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join(' · ')}</p>`,
    // Wording taken from the kids page's own description.
    p.studio === 'mind' ? '<p>Kids Mind Gym helps children ages 3 to 12 practise noticing feelings, calming down and making kind choices through games, stories and a daily diary. <a href="/tiny-kids-transformations">See Kids Mind Gym</a></p>' : '',
  ].filter(Boolean).join('\n');
  // Questions answered only with text already on the mantra page.
  const faqs = m ? [[`What does ${m.name} mean?`, m.meaning], [`When is ${m.name} chanted?`, m.when]] : [];
  const faqHtml = faqs.map(([q, a]) => `<h2>${esc(q)}</h2>\n<p>${esc(a)}</p>`).join('\n');
  const related = posts.filter((o) => o !== p && o.studio === p.studio).slice(0, 3);
  const more = related.length ? `<h2>More from ${s.name}</h2>\n<ul>${related.map((o) => `<li><a href="${urlOf(o)}">${esc(o.title)}</a></li>`).join('')}</ul>` : '';
  const article = {
    '@type': 'BlogPosting', headline: cut(p.title, 110), description: describe(p), datePublished: p.date, dateModified: p.date,
    inLanguage: 'en', publisher: ORG, image: p.videoId ? thumb(p.videoId) : `${SITE}/pwa-512x512.png`,
    author: s.author || { '@type': 'Organization', name: s.name }, mainEntityOfPage: `${SITE}${url}`,
    ...(p.videoId && p.uploaded ? { video: { '@type': 'VideoObject', name: p.title, description: describe(p), thumbnailUrl: thumb(p.videoId), uploadDate: p.uploaded, embedUrl: `https://www.youtube.com/embed/${p.videoId}` } } : {}),
  };
  const graph = [article, crumbs([['Blog', '/blog'], [s.name, `/blog/${p.studio}`], [p.title, url]])];
  if (faqs.length) graph.push({ '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  write(at('public/blog', p.studio, p.slug, 'index.html'), page({
    share: p.title, url, title: cut(p.title, 60), description: describe(p), image: p.videoId && thumb(p.videoId), published: p.date,
    schema: { '@context': 'https://schema.org', '@graph': graph }, body: [body, faqHtml, more].filter(Boolean).join('\n'),
  }));
}

const list = (items) => `<ul>\n${items.map((p) => `<li><a href="${urlOf(p)}">${esc(p.title)}</a> <small>${p.date}</small></li>`).join('\n')}\n</ul>`;
for (const [key, s] of Object.entries(STUDIOS)) {
  write(at('public/blog', key, 'index.html'), page({
    url: `/blog/${key}`, title: `${s.name} blog`, description: `${s.name} blog. ${s.about}`,
    schema: { '@context': 'https://schema.org', '@type': 'Blog', name: `${s.name} blog`, url: `${SITE}/blog/${key}`, publisher: ORG },
    body: `<h1>${s.name}</h1>\n<p>${esc(s.about)}</p>\n${list(posts.filter((p) => p.studio === key))}`,
  }));
}
write(at('public/blog/index.html'), page({
  share: 'Soulful Studios blog', url: '/blog', title: 'Blog | Soulful Studios', description: 'Weekly posts from the Soulful Mind, Mantras and Meditation studios.',
  body: `<h1>Blog</h1>\n${Object.entries(STUDIOS).map(([key, s]) => `<h2><a href="/blog/${key}">${s.name}</a></h2>\n${list(posts.filter((p) => p.studio === key).slice(0, 10))}`).join('\n')}`,
}));

write(at('public/blog/feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Soulful Studios blog</title><link>${SITE}/blog</link><description>Weekly posts from the Soulful Mind, Mantras and Meditation studios.</description>
${posts.slice(0, 30).map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}${urlOf(p)}</link><guid>${SITE}${urlOf(p)}</guid><pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate><description>${esc(describe(p))}</description></item>`).join('\n')}
</channel></rss>
`);

// The email reads this. Left alone when nothing new was published, so a second
// run in the same week does not empty it; the email ignores it once it is stale.
const latestFile = at('public/blog/latest.json');
if (fresh.length) {
  const previous = existsSync(latestFile) ? readJson(latestFile) : null;
  const kept = previous?.week === weekKey ? previous.items : [];
  const items = fresh.map((p) => ({
    studio: p.studio, name: STUDIOS[p.studio].name, title: p.title, videoId: p.videoId,
    post: `${SITE}${urlOf(p)}`, page: `${SITE}${PAGE[p.studio]}`, subscribe: subscribe(STUDIOS[p.studio]),
  }));
  write(latestFile, `${JSON.stringify({ week: weekKey, generatedAt: now.toISOString(), items: [...kept, ...items] }, null, 2)}\n`);
}

const sitemapFile = at('public/sitemap.xml');
const START = '  <!-- blog:start -->';
const END = '  <!-- blog:end -->';
const entry = (u, d) => `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${d}</lastmod>\n  </url>`;
const newest = (items) => items[0]?.date || today;
const entries = [
  entry('/blog', newest(posts)),
  ...Object.keys(STUDIOS).map((k) => entry(`/blog/${k}`, newest(posts.filter((p) => p.studio === k)))),
  ...posts.map((p) => entry(urlOf(p), p.date)),
].join('\n');
const sitemap = readFileSync(sitemapFile, 'utf8').replace(new RegExp(`${START}[\\s\\S]*?${END}\\r?\\n`), '');
writeFileSync(sitemapFile, sitemap.replace('</urlset>', `${START}\n${entries}\n${END}\n</urlset>`));
