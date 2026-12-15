// Publishes at most one blog post a day, with no approval step, and writes
// public/blog/latest.json (read by the Friday email) and recent.json (home page).
//   node scripts/weekly-blog.mjs
// Switch off: set "enabled" to false in content/blog/config.json.
// Words come only from the video's own title and description, the weekly essays
// (content/blog/essays.json), the mantra pages' data, the breathing page and
// videos, and the kids' choice scenes. Nothing is generated. Nothing is repeated;
// a day with no new, substantial source publishes nothing.
import { pathToFileURL } from 'node:url';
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
posts.forEach((p) => { p.category ||= p.studio; });
const featured = new Set(posts.map((p) => p.videoId).filter(Boolean));
const done = new Set(posts.map((p) => p.source).filter(Boolean));
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

async function loadModule(file) {
  const out = await build({ entryPoints: [at(file)], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'error' });
  return import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
}

/** Newest upload not yet featured whose own description is long enough to read. */
async function nextVideo(key, match) {
  const list = (await uploads(STUDIOS[key])).filter((v) => !featured.has(v.id) && (!match || match.test(v.title)));
  return list.map((v) => ({ videoId: v.id, title: v.title, uploaded: v.publishedAt, body: clean(v.description) }))
    .find((v) => v.body.length >= 300);
}

// The breathing page's own safety wording and practice counts.
const SAFETY = 'Practise safely: breathe comfortably and never force it. Skip any hold that feels uneasy. Stop if you feel dizzy or unwell. Never practise while driving, or in or near water. If you are pregnant or have a heart, lung, blood pressure, seizure or mental health condition, ask a doctor first. This is general wellbeing guidance, not medical advice.';

function breathingPosts() {
  const videos = readJson(at('src/features/breath/breathVideos.json'));
  const spoken = (slug) => videos.find((v) => v.slug === slug)?.transcript || '';
  return [
    { source: 'breath:all', title: 'Breathing practices you can try, count by count', body: 'These are the practices in the free breathing timer. Each line gives the counts for one round, in seconds.\n\nEven: in 5, out 5.\nEasy calm: in 4, out 4.\nLong exhale: in 4, out 6.\nSlow and deep: in 6, out 6.\nBox: in 4, hold 4, out 4, hold 4.\nBox five: in 5, hold 5, out 5, hold 5.\nTriangle: in 4, hold 4, out 4.\nCalming sigh: in 3, a second sip in for 1, out 6.\n4-4-6: in 4, hold 4, out 6.\n\nChoose one, find your rhythm and return to the present.' },
    { source: 'breath:box', title: 'Box breathing: in, hold, out, hold', body: `Box breathing is a rhythm with four equal parts: breathe in, hold, breathe out, hold, each for the same count, often four seconds.\n\nIn the timer, Box is 4 counts for each part and Box five is 5 counts for each part: breathe in for 5, hold softly for 5, out for 5 and pause for 5.` },
    { source: 'breath:even', title: 'Even breathing: in for 5, out for 5', body: spoken('even-breathing-5-5') },
    { source: 'breath:long', title: 'Long exhale breathing: in for 4, out for 6', body: `Breathing out for longer than you breathe in is a simple way many people use to slow down and feel more settled.\n\nBreathe in for 4 counts and out for 6.\n\n${spoken('inner-fire-guided-practice')}` },
    { source: 'breath:inner-fire', title: 'Your Inner Fire: a guided breathing visualisation', body: spoken('your-inner-fire-meditation') },
  ].filter((p) => p.body.length >= 300).map((p) => ({ ...p, body: `${p.body}\n\n${SAFETY}` }));
}

const SOURCES = {
  mind: async () => {
    const v = await nextVideo('mind', /prayer|meditation|course/i);
    if (!v) return null;
    const essay = readJson(at('content/blog/essays.json')).find((e) => !posts.some((p) => p.essayId === e.id));
    return { studio: 'mind', ...v, ...(essay ? { essayId: essay.id } : {}) };
  },
  mantras: async () => {
    const { MANTRAS } = await loadModule('src/features/mantras/mantraData.ts');
    const used = new Set(posts.map((p) => p.mantra));
    const open = MANTRAS.filter((m) => !used.has(m.slug));
    const own = (m) => m.videos?.find((v) => !featured.has(v.id));
    const mantra = open.find(own) || open[0];
    if (!mantra) return null;
    const video = own(mantra);
    return {
      studio: 'mantras', title: `${mantra.name}: words and meaning`, body: mantra.blurb,
      ...(video ? { videoId: video.id, uploaded: '' } : {}), mantra: mantra.slug,
      mantraText: { name: mantra.name, devanagari: mantra.devanagari, transliteration: mantra.transliteration, meaning: mantra.meaning, when: mantra.when },
    };
  },
  breathing: async () => {
    const next = breathingPosts().find((p) => !done.has(p.source));
    return next ? { studio: 'mind', ...next } : null;
  },
  meditation: async () => {
    const v = await nextVideo('meditation');
    return v ? { studio: 'meditation', ...v } : null;
  },
  kids: async () => {
    const { SCENARIOS } = await loadModule('src/features/kids/scenarios.ts');
    const next = SCENARIOS.find((s) => !done.has(`kids:${s.id}`));
    if (!next) return null;
    const title = next.title.replace(/[….!]+$/, '');
    return {
      studio: 'mind', source: `kids:${next.id}`, title: `${title}: a choice to talk through with your child`,
      body: `A scene from Kids Mind Gym to read together.\n\n${next.setup}\n\nThe choices, and what the Feelings Crew says:\n\n${next.choices.map((c) => `${c.label}: ${c.response}`).join('\n\n')}`,
    };
  },
};

// FORCE=<category> publishes that category even if today already has a post.
const force = process.env.FORCE;
if (force || !posts.some((p) => p.date === today)) {
  const order = Object.keys(SOURCES);
  const last = [...posts].sort((a, b) => b.date.localeCompare(a.date))[0]?.category;
  const from = (order.indexOf(last) + 1) % order.length;
  for (const category of force ? [force] : [...order.slice(from), ...order.slice(0, from)]) {
    const found = await SOURCES[category]();
    if (!found) { console.log(`${category}: nothing new`); continue; }
    const post = { ...found, category, week: weekKey, date: today };
    post.slug = `${slugify(post.title) || post.videoId.toLowerCase()}-${today}`;
    write(at('content/blog', post.studio, `${post.slug}.json`), `${JSON.stringify(post, null, 2)}\n`);
    posts.push(post);
    console.log(`${category}: published ${post.slug}`);
    break;
  }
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

const COLOR = { mind: '#50727A', mantras: '#C4913A', meditation: '#3F7F86' };
const LABEL = { mind: 'Mind', mantras: 'Mantra', breathing: 'Breathing', meditation: 'Meditation Music', kids: 'Kids' };
const day = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const excerpt = (p) => cut((p.mantraText?.meaning || p.body || p.title).replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(), 120);

// Breathing posts have no video: they carry the Breath Studio's own artwork.
const BREATH_LOGO = '/soulful-breath-studio-logo.png';
const noVideoImage = (p) => (p.category === 'breathing' ? `${SITE}/og/breathwork.png` : `${SITE}/pwa-512x512.png`);

/** One post as a picture card. */
function card(p) {
  return `<a class="card" href="${urlOf(p)}" style="--c:${COLOR[p.studio]}">
<span class="pic"${!p.videoId && p.category === 'breathing' ? ' style="background:#141a33"' : ''}>${p.videoId ? `<img src="${thumb(p.videoId)}" alt="" loading="lazy">` : p.category === 'breathing' ? `<img class="logo" src="${BREATH_LOGO}" alt="" loading="lazy">` : `<img class="logo" src="/soulful-mind-studio-logo.webp" alt="" loading="lazy">`}</span>
<span class="text"><span class="tag">${LABEL[p.category]}</span><strong>${esc(p.title)}</strong><span class="ex">${esc(excerpt(p))}</span><small>${day(p.date)}</small></span></a>`;
}
const grid = (items) => `<div class="grid">\n${items.map(card).join('\n')}\n</div>`;

// The site's own header and footer (SiteChrome + siteNav), rendered to plain
// HTML here so the blog cannot drift from the rest of the website.
async function siteChrome() {
  const outfile = at('node_modules/.cache/blog-chrome.mjs');
  await build({
    stdin: {
      resolveDir: at('src'), loader: 'tsx',
      contents: `import { renderToStaticMarkup } from 'react-dom/server';
import { SiteHeader, SiteFooter } from './components/site/SiteChrome';
import { siteNav } from './components/site/siteNav';
import { LIGHT, DARK } from './lib/siteTheme';
const vars = Object.fromEntries(Object.entries(LIGHT).map(([k, v]) => [k, typeof v === 'string' ? 'var(--' + k + ')' : v]));
const rules = (p) => Object.entries(p).filter(([, v]) => typeof v === 'string').map(([k, v]) => '--' + k + ':' + v).join(';');
export const themeCss = ':root{' + rules(LIGHT) + ';--shell:rgba(244,241,234,.94);--foot:' + LIGHT.BG2 + '}[data-si-theme=dark]{' + rules(DARK) + ';--shell:rgba(21,18,15,.92);--foot:#100D0B;color-scheme:dark}';
export const header = renderToStaticMarkup(<SiteHeader staticMarkup palette={vars as any} onToggleTheme={() => {}} links={siteNav()} cta={{ label: 'Open the app', href: '/mindgym' }} />);
export const footer = renderToStaticMarkup(<SiteFooter palette={vars as any} />);`,
    },
    bundle: true, format: 'esm', platform: 'node', packages: 'external', jsx: 'automatic', outfile, logLevel: 'error',
    plugins: [{ name: 'no-analytics', setup(b) {
      b.onResolve({ filter: /lib\/analytics$/ }, () => ({ path: 'analytics', namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const trackNavClick = () => {}; export const trackFooterClick = () => {};' }));
    } }],
  });
  return import(`${pathToFileURL(outfile).href}?v=${Date.now()}`);
}
const CHROME = await siteChrome();

// Same stored light/dark choice as the rest of the site; then the menus.
const THEME_BOOT = `try{document.documentElement.dataset.siTheme=localStorage.getItem('si-theme')||localStorage.getItem('awakened-theme')||'light'}catch(e){}`;
const CHROME_JS = `(function(){var r=document.documentElement,h=document.querySelector('body>header'),t=h.querySelector('button[aria-label^="Switch to"]'),b=h.querySelector('.si-burger');
var sun='<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>',svg=t.querySelector('svg'),moon=svg.innerHTML;
function paint(){var d=r.dataset.siTheme==='dark';svg.innerHTML=d?sun:moon;t.setAttribute('aria-label',d?'Switch to light mode':'Switch to dark mode');t.title=d?'Light mode':'Dark mode'}
t.onclick=function(){var m=r.dataset.siTheme==='dark'?'light':'dark';r.dataset.siTheme=m;try{localStorage.setItem('si-theme',m);localStorage.setItem('awakened-theme',m)}catch(e){}paint()};paint();
b.onclick=function(){b.setAttribute('aria-expanded',h.classList.toggle('menu-open'))};
h.querySelectorAll('.si-nav>button').forEach(function(x){x.onclick=function(){x.parentNode.classList.toggle('open')}})})()`;

const CSS = `body{margin:0}:root{--bg:var(--BG);--card:var(--CARD);--ink:var(--INK);--soft:var(--INK2);--line:var(--BORDER);--link:var(--PURPLE_STRONG)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.75 Georgia,serif}a{color:var(--link)}
main{max-width:1040px;margin:0 auto;padding-left:18px;padding-right:18px}
main{padding-top:28px;padding-bottom:40px}article{max-width:700px;margin:0 auto}
h1{font:500 clamp(30px,6vw,46px)/1.15 'Cormorant Garamond',Georgia,serif;margin:8px 0 18px}h2{font:600 24px/1.3 'Cormorant Garamond',Georgia,serif;margin:32px 0 10px}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 24px}.pills a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:999px;background:var(--card);text-decoration:none;font:600 14px system-ui,sans-serif}
.grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}
.card{display:flex;flex-direction:column;overflow:hidden;background:var(--card);border:1px solid var(--line);border-top:4px solid var(--c);border-radius:18px;color:var(--ink);text-decoration:none}
.card:hover{transform:translateY(-3px)}.card .pic{display:flex;align-items:center;justify-content:center;aspect-ratio:16/9;background:color-mix(in srgb,var(--c) 22%,var(--card))}
.card img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}.card img.logo{width:84px;height:84px;object-fit:contain}
.card .text{display:flex;flex-direction:column;gap:6px;padding:16px 18px 18px}.card strong{font:600 21px/1.3 'Cormorant Garamond',Georgia,serif}.ex{font-size:15px;line-height:1.6;color:var(--soft)}small{color:var(--soft);font:12px system-ui,sans-serif}
.tag{align-self:flex-start;font:700 11px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:6px 10px;border-radius:999px;background:var(--c);color:#fff}
.hero,iframe{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border:0;border-radius:16px}
.share{display:flex;flex-wrap:wrap;gap:8px;align-items:center;max-width:700px;margin:28px auto 0;font-size:15px}.share a,.share button{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 14px;border:1px solid #b8973a;border-radius:999px;background:transparent;color:inherit;font:inherit;text-decoration:none;cursor:pointer}.share [hidden]{display:none}
body>header,body>footer{font-family:'Outfit',system-ui,-apple-system,sans-serif;line-height:1.5}
body>header{background:var(--shell)!important}body>footer{background:var(--foot)!important;margin-top:24px}
.si-nav-row .si-nav>div{display:none;background:var(--CARD)!important}.si-nav-row .si-nav:hover>div,.si-nav-row .si-nav:focus-within>div,.si-nav-row .si-nav.open>div{display:block}
.si-nav-row .si-nav>div a:hover{background:rgba(128,110,90,.1)}
.si-drawer{display:none;background:var(--shell)!important}.menu-open .si-drawer{display:block}@media(min-width:1081px){.menu-open .si-drawer{display:none}}
body>header a[href="/mindgym"]{color:var(--ON_ACCENT)!important}[data-si-theme=dark] .si-drawer div a{background:rgba(255,255,255,.06)}`;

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
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Outfit:wght@400;600;700;800&display=swap">
<script>${THEME_BOOT}</script>
<style>${CHROME.themeCss}
${CSS}</style>
</head>
<body>
${CHROME.header}
<main>
${body}
${share ? shareBar(url, share) : ''}
</main>
${CHROME.footer}
<script>${CHROME_JS}</script>
</body>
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
    `<p><a class="tag" style="--c:${COLOR[p.studio]};text-decoration:none" href="/blog/${p.studio}">${LABEL[p.category]}</a> <small>${s.name} · ${day(p.date)}</small></p>`,
    `<h1>${esc(p.title)}</h1>`,
    p.videoId ? `<iframe src="https://www.youtube.com/embed/${p.videoId}" title="${esc(p.title)}" allowfullscreen loading="lazy"></iframe>\n<p><a href="https://www.youtube.com/watch?v=${p.videoId}">Watch on YouTube</a></p>` : '',
    para(p.body || ''),
    m ? `<h2>${esc(m.name)}</h2>\n<p lang="sa">${m.devanagari.map(esc).join('<br>')}</p>\n<p><em>${m.transliteration.map(esc).join('<br>')}</em></p>\n<p><strong>Meaning:</strong> ${esc(m.meaning)}</p>\n<p><strong>When:</strong> ${esc(m.when)}</p>\n<p><a href="/mantras/${p.mantra}">Open the ${esc(m.name)} page</a></p>` : '',
    essay ? `<h2>${esc(essay.subject)}</h2>\n${essay.story.map((t) => para(t)).join('\n')}\n${essay.points.map((pt) => `<h2>${esc(pt.h)}</h2>\n${pt.p.map((t) => para(t)).join('\n')}`).join('\n')}\n<p>${esc(essay.practiceIntro)}</p>\n<p><em>${esc(essay.practiceQuote)}</em></p>\n<p>${esc(essay.practiceOutro)}</p>` : '',
    `<p>${(p.category === 'breathing' ? [['/breathwork', 'Open the breathing timer']] : s.links).map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join(' · ')}</p>`,
    p.category !== 'breathing' && p.category !== 'kids' ? '<p>Take a few minutes to breathe with our free guided breathing timer. No sign-up needed. <a href="/breathwork">Open the breathing timer</a></p>' : '',
    // Wording taken from the kids page's own description.
    p.studio === 'mind' && p.category !== 'breathing' ? '<p>Kids Mind Gym helps children ages 3 to 12 practise noticing feelings, calming down and making kind choices through games, stories and a daily diary. <a href="/tiny-kids-transformations">See Kids Mind Gym</a></p>' : '',
  ].filter(Boolean).join('\n');
  // Questions answered only with text already on the mantra page.
  const faqs = m ? [[`What does ${m.name} mean?`, m.meaning], [`When is ${m.name} chanted?`, m.when]] : [];
  const faqHtml = faqs.map(([q, a]) => `<h2>${esc(q)}</h2>\n<p>${esc(a)}</p>`).join('\n');
  const related = posts.filter((o) => o !== p && o.studio === p.studio).slice(0, 3);
  const more = related.length ? `<h2>More from ${s.name}</h2>\n${grid(related)}` : '';
  const article = {
    '@type': 'BlogPosting', headline: cut(p.title, 110), description: describe(p), datePublished: p.date, dateModified: p.date,
    inLanguage: 'en', publisher: ORG, image: p.videoId ? thumb(p.videoId) : noVideoImage(p),
    author: s.author || { '@type': 'Organization', name: s.name }, mainEntityOfPage: `${SITE}${url}`,
    ...(p.videoId && p.uploaded ? { video: { '@type': 'VideoObject', name: p.title, description: describe(p), thumbnailUrl: thumb(p.videoId), uploadDate: p.uploaded, embedUrl: `https://www.youtube.com/embed/${p.videoId}` } } : {}),
  };
  const graph = [article, crumbs([['Blog', '/blog'], [s.name, `/blog/${p.studio}`], [p.title, url]])];
  if (faqs.length) graph.push({ '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  write(at('public/blog', p.studio, p.slug, 'index.html'), page({
    share: p.title, url, title: cut(p.title, 60), description: describe(p), image: p.videoId ? thumb(p.videoId) : p.category === 'breathing' ? noVideoImage(p) : undefined, published: p.date,
    schema: { '@context': 'https://schema.org', '@graph': graph }, body: `<article>\n${[body, faqHtml, more].filter(Boolean).join('\n')}\n</article>`,
  }));
}

const pills = `<p class="pills"><a href="/blog">All</a>${Object.entries(STUDIOS).map(([key, s]) => `<a href="/blog/${key}">${s.name}</a>`).join('')}</p>`;
for (const [key, s] of Object.entries(STUDIOS)) {
  write(at('public/blog', key, 'index.html'), page({
    share: `${s.name} blog`, url: `/blog/${key}`, title: `${s.name} blog`, description: `${s.name} blog. ${s.about}`,
    schema: { '@context': 'https://schema.org', '@type': 'Blog', name: `${s.name} blog`, url: `${SITE}/blog/${key}`, publisher: ORG },
    body: `<h1>${s.name}</h1>\n<p>${esc(s.about)}</p>\n${pills}\n${grid(posts.filter((p) => p.studio === key))}`,
  }));
}
write(at('public/blog/index.html'), page({
  share: 'Soulful Studios blog', url: '/blog', title: 'Blog | Soulful Studios', description: 'Posts from the Soulful Mind, Mantras and Meditation studios.',
  body: `<h1>Blog</h1>\n<p>Prayers, mantras, breathing, meditation music and ideas for children.</p>\n${pills}\n${grid(posts)}`,
}));

// The newest post of each studio, for the home page.
write(at('public/blog/recent.json'), `${JSON.stringify(Object.keys(STUDIOS).map((key) => posts.find((p) => p.studio === key)).filter(Boolean)
  .map((p) => ({ title: p.title, url: urlOf(p), label: LABEL[p.category], color: COLOR[p.studio], date: day(p.date), excerpt: excerpt(p), image: p.videoId ? thumb(p.videoId) : p.category === 'breathing' ? BREATH_LOGO : '' })), null, 2)}\n`);

write(at('public/blog/feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Soulful Studios blog</title><link>${SITE}/blog</link><description>Weekly posts from the Soulful Mind, Mantras and Meditation studios.</description>
${posts.slice(0, 30).map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}${urlOf(p)}</link><guid>${SITE}${urlOf(p)}</guid><pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate><description>${esc(describe(p))}</description></item>`).join('\n')}
</channel></rss>
`);

// The email reads this: this week's newest video post for each studio. Rewritten
// only when that changes; the email ignores it once it is stale.
const latestFile = at('public/blog/latest.json');
const items = Object.keys(STUDIOS)
  .map((key) => posts.find((p) => p.week === weekKey && p.videoId && p.category === key))
  .filter(Boolean)
  .map((p) => ({
    studio: p.studio, name: STUDIOS[p.studio].name, title: p.title, videoId: p.videoId,
    post: `${SITE}${urlOf(p)}`, page: `${SITE}${PAGE[p.studio]}`, subscribe: subscribe(STUDIOS[p.studio]),
  }));
const previous = existsSync(latestFile) ? readJson(latestFile) : null;
if (items.length && JSON.stringify(previous?.items) !== JSON.stringify(items)) {
  write(latestFile, `${JSON.stringify({ week: weekKey, generatedAt: now.toISOString(), items }, null, 2)}\n`);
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
