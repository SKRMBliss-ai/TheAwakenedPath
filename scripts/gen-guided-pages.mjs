// Writes crawlable static pages for "Guided Meditation by Sim" into public/guided-meditation/
// and keeps their sitemap entries up to date. Source of truth: src/features/guided/guidedData.json.
//   node scripts/gen-guided-pages.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const items = JSON.parse(readFileSync(path.join(root, 'src/features/guided/guidedData.json'), 'utf8'));
const SITE = 'https://www.skrmblissai.in';
const BASE = '/guided-meditation';
const STUDIO = 'Soulful Mind Studio';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
const iso = (s) => `PT${Math.floor(s / 60)}M${s % 60}S`;
const published = (item) => Boolean(item.youtubeId && item.uploadDate);

const page = ({ url, title, description, image, body, ld }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${STUDIO}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}${image}">
<link rel="icon" href="/favicon.ico">
${ld.map((d) => `<script type="application/ld+json">${json(d)}</script>`).join('\n')}
<style>
body{margin:0;background:#f8f5f0;color:#2b2a2e;font:18px/1.7 Georgia,"Times New Roman",serif}
main{max-width:760px;margin:0 auto;padding:24px 16px 64px}
nav{font:14px/1.5 system-ui,sans-serif}a{color:#6e4f27}
h1{font-size:34px;line-height:1.2;font-weight:500}h2{font-size:22px;font-weight:500;margin-top:40px}h3{font-size:18px;margin-bottom:0}
img,iframe{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:14px;object-fit:cover}
.cta{display:inline-block;margin-top:32px;padding:12px 24px;border-radius:40px;background:#2b2a2e;color:#fff;text-decoration:none;font:600 15px system-ui,sans-serif}
</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;

const write = (rel, html) => {
  const file = path.join(root, 'public', rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, html);
};

for (const item of items) {
  const url = `${BASE}/${item.slug}`;
  const image = `${BASE}/covers/${item.slug}.jpg`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: item.questions.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  // Google rejects video markup without a real video, so it appears only once one is set.
  if (published(item)) {
    ld.unshift({
      '@context': 'https://schema.org', '@type': 'VideoObject', name: item.title, description: item.summary,
      thumbnailUrl: `https://i.ytimg.com/vi/${item.youtubeId}/maxresdefault.jpg`, uploadDate: item.uploadDate, duration: iso(item.seconds),
      embedUrl: `https://www.youtube.com/embed/${item.youtubeId}`, inLanguage: 'en', transcript: item.transcript,
      publisher: { '@type': 'Organization', name: STUDIO, url: SITE },
    });
  }
  const media = item.youtubeId
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${item.youtubeId}?rel=0" title="${esc(item.title)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
    : `<img src="${image}" alt="${esc(item.title)}, guided by Sim">`;
  const others = items.filter((o) => o !== item).map((o) => `<li><a href="${BASE}/${o.slug}">${esc(o.title)}</a></li>`).join('');
  write(`${url}/index.html`, page({
    url, title: item.title, description: item.summary.length > 165 ? `${item.summary.slice(0, item.summary.lastIndexOf(' ', 160))}…` : item.summary, image, ld,
    body: `<nav><a href="${BASE}">Guided Meditation by Sim</a></nav>
<h1>${esc(item.title)}</h1>
<p>${esc(item.summary)}</p>
${media}
<h2>The prayer</h2>
<p>${esc(item.transcript)}</p>
<h2>Common questions</h2>
${item.questions.map(({ q, a }) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join('\n')}
<h2>More guided meditations</h2>
<ul>${others}</ul>
<a class="cta" href="/mindgym?tab=guided">Open in Mind Gym</a>`,
  }));
}

const intro = 'Short guided prayers by Sim for the morning, the evening and the moments you need direction.';
write(`${BASE}/index.html`, page({
  url: BASE, title: 'Guided Meditation by Sim', description: intro, image: `${BASE}/covers/${items[0].slug}.jpg`,
  ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: items.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.title, url: `${SITE}${BASE}/${i.slug}` })) }],
  body: `<h1>Guided Meditation by Sim</h1>
<p>${intro}</p>
${items.map((i) => `<h2><a href="${BASE}/${i.slug}">${esc(i.title)}</a></h2>\n<a href="${BASE}/${i.slug}"><img src="${BASE}/covers/${i.slug}.jpg" alt="${esc(i.title)}"></a>\n<p>${esc(i.summary)}</p>`).join('\n')}
<a class="cta" href="/mindgym?tab=guided">Open in Mind Gym</a>`,
}));

const sitemapFile = path.join(root, 'public/sitemap.xml');
const today = new Date().toISOString().slice(0, 10);
const START = '  <!-- guided-meditation:start -->';
const END = '  <!-- guided-meditation:end -->';
const urls = [BASE, ...items.map((i) => `${BASE}/${i.slug}`)]
  .map((u) => `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`).join('\n');
let sitemap = readFileSync(sitemapFile, 'utf8').replace(new RegExp(`${START}[\\s\\S]*?${END}\\r?\\n`), '');
sitemap = sitemap.replace('</urlset>', `${START}\n${urls}\n${END}\n</urlset>`);
writeFileSync(sitemapFile, sitemap);
console.log(`wrote ${items.length + 1} pages; ${items.filter(published).length} with video`);
