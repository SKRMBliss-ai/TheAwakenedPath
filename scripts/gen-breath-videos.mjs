// Writes crawlable pages for the breathwork videos into public/breathwork/videos/
// and keeps their sitemap entries up to date. Source of truth: src/features/breath/breathVideos.json.
//   node scripts/gen-breath-videos.mjs            (run after adding a youtubeId + uploadDate)
// A video appears only once it has youtubeId, uploadDate (YYYY-MM-DD) and a transcript.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [dataArg, outArg] = process.argv.slice(2); // test overrides; the sitemap is then left alone
const items = JSON.parse(readFileSync(dataArg || path.join(root, 'src/features/breath/breathVideos.json'), 'utf8'));
const publicDir = outArg || path.join(root, 'public');
const SITE = 'https://www.skrmblissai.in';
const BASE = '/breathwork/videos';
const STUDIO = 'Soulful Breath Studio';
const live = items.filter((i) => i.youtubeId && i.uploadDate && i.transcript);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (d) => JSON.stringify(d).replace(/</g, '\\u003c');
const iso = (s) => `PT${Math.floor(s / 60)}M${s % 60}S`;
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const thumb = (i) => `https://i.ytimg.com/vi/${i.youtubeId}/hqdefault.jpg`;
const crumbs = (list) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: list.map(([name, url], n) => ({ '@type': 'ListItem', position: n + 1, name, item: SITE + url })),
});

const page = ({ url, title, description, image, ld, body }) => `<!doctype html>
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
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico">
${ld.map((d) => `<script type="application/ld+json">${json(d)}</script>`).join('\n')}
<style>
body{margin:0;background:#080c1b;color:#e7eaf3;font:17px/1.65 system-ui,sans-serif}
main{max-width:760px;margin:0 auto;padding:20px 16px 64px}a{color:#bda7f5}
nav a{display:inline-flex;align-items:center;min-height:44px;margin-right:16px}
h1{font:600 32px/1.2 Georgia,serif}h2{font:600 22px Georgia,serif;margin-top:36px}
input,button{font:inherit;min-height:44px;border-radius:99px;border:1px solid #2b3558;background:#151c33;color:inherit;padding:0 16px}
input{width:100%;box-sizing:border-box}.chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
button{cursor:pointer}button[aria-pressed="true"]{background:#bda7f5;color:#17102f}
ul.list{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
ul.list a{display:block;text-decoration:none;color:inherit;background:#151c33;border-radius:16px;overflow:hidden;height:100%}
ul.list img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}ul.list span{display:block;padding:10px 12px;font-size:15px}
[hidden]{display:none!important}
.player{display:block;width:100%;max-width:360px;margin:0 auto;aspect-ratio:9/16;border:0;border-radius:18px;overflow:hidden;padding:0;position:relative;background:#000}
.player img,.player iframe{width:100%;height:100%;object-fit:cover;border:0}
.player b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#e9bd7e;color:#1d1305;border-radius:99px;padding:10px 22px}
.cta{display:inline-flex;align-items:center;min-height:48px;margin-top:24px;padding:0 26px;border-radius:99px;background:#e9bd7e;color:#1d1305;font-weight:700;text-decoration:none}
.safe{color:#a9b2cc;font-size:15px}
</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;

const card = (i) => `<li data-t="${esc(i.topics.join('|'))}" data-s="${i.seconds}" data-q="${esc(`${i.title} ${i.summary} ${i.topics.join(' ')} ${i.transcript}`.toLowerCase())}"><a href="${BASE}/${i.slug}"><img src="${thumb(i)}" alt="" loading="lazy"><span><strong>${esc(i.title)}</strong><br>${clock(i.seconds)}</span></a></li>`;
const write = (rel, html) => {
  const file = path.join(publicDir, rel, 'index.html');
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, html);
};

rmSync(path.join(publicDir, BASE), { recursive: true, force: true }); // removed videos must not linger

for (const i of live) {
  const url = `${BASE}/${i.slug}`;
  const shared = (o) => o.topics.filter((t) => i.topics.includes(t)).length;
  const related = live.filter((o) => o !== i).sort((a, b) => shared(b) - shared(a)).slice(0, 4);
  write(url, page({
    url, title: i.title, description: i.summary, image: thumb(i),
    ld: [
      {
        '@context': 'https://schema.org', '@type': 'VideoObject', name: i.title, description: i.summary,
        thumbnailUrl: thumb(i), uploadDate: i.uploadDate, duration: iso(i.seconds),
        embedUrl: `https://www.youtube.com/embed/${i.youtubeId}`, inLanguage: 'en', transcript: i.transcript,
        publisher: { '@type': 'Organization', name: STUDIO, url: SITE },
      },
      crumbs([['Breathwork', '/breathwork'], ['Videos', BASE], [i.title, url]]),
    ],
    body: `<nav><a href="/breathwork">Breathing timer</a><a href="${BASE}">All videos</a></nav>
<h1>${esc(i.title)}</h1>
<p>${esc(i.summary)}</p>
<button class="player" type="button" data-id="${esc(i.youtubeId)}" aria-label="Play video: ${esc(i.title)}"><img src="${thumb(i)}" alt=""><b>Play</b></button>
<a class="cta" href="/breathwork?p=${i.preset}">Practise this rhythm</a>
<h2>Transcript</h2>
<p>${esc(i.transcript)}</p>
<h2>Practise safely</h2>
<p class="safe">${esc(i.safety)}</p>
${related.length ? `<h2>More breathing videos</h2>\n<ul class="list">${related.map(card).join('')}</ul>` : ''}
<script>document.querySelector('button.player').onclick=function(){var d=document.createElement('div'),f=document.createElement('iframe');d.className='player';f.src='https://www.youtube-nocookie.com/embed/'+this.dataset.id+'?autoplay=1&rel=0';f.title=this.getAttribute('aria-label');f.allow='autoplay; encrypted-media; fullscreen';f.allowFullscreen=true;d.appendChild(f);this.replaceWith(d)}</script>`,
  }));
}

if (live.length) {
  const intro = 'Short guided breathing videos to feel calm, focus and wind down. Search them, watch, then practise the same rhythm with the free timer.';
  const topics = [...new Set(live.flatMap((i) => i.topics))];
  const chip = (attr, value, label, on) => `<button type="button" data-${attr}="${esc(value)}" aria-pressed="${on}">${esc(label)}</button>`;
  write(BASE, page({
    url: BASE, title: 'Guided Breathing Videos', description: intro, image: thumb(live[0]),
    ld: [
      { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: live.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.title, url: `${SITE}${BASE}/${i.slug}` })) },
      crumbs([['Breathwork', '/breathwork'], ['Videos', BASE]]),
    ],
    body: `<nav><a href="/breathwork">Breathing timer</a><a href="/">Home</a></nav>
<h1>Guided Breathing Videos</h1>
<p>${intro}</p>
<input type="search" id="q" placeholder="Search videos" aria-label="Search videos">
<div class="chips" role="group" aria-label="Topic">${['All', ...topics].map((t, n) => chip('t', t, t, !n)).join('')}</div>
<div class="chips" role="group" aria-label="Length">${[['0', 'Any length'], ['90', 'About 1 minute'], ['999', '2 to 3 minutes']].map(([v, l], n) => chip('l', v, l, !n)).join('')}</div>
<ul class="list" id="list">${live.map(card).join('')}</ul>
<p id="none" role="status" hidden>No video matches. Try another word.</p>
<script>(function(){var t='All',l='0',q=document.getElementById('q');function run(){var n=0,w=q.value.trim().toLowerCase();document.querySelectorAll('#list li').forEach(function(li){var s=+li.dataset.s,ok=(t==='All'||li.dataset.t.split('|').indexOf(t)>-1)&&(l==='0'||(l==='90'?s<=90:s>90))&&li.dataset.q.indexOf(w)>-1;li.hidden=!ok;if(ok)n++});document.getElementById('none').hidden=n>0}q.oninput=run;document.querySelectorAll('.chips button').forEach(function(b){b.onclick=function(){b.parentNode.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});if(b.dataset.t)t=b.dataset.t;else l=b.dataset.l;run()}})})()</script>`,
  }));
}

if (!dataArg) {
  const file = path.join(root, 'public/sitemap.xml');
  const START = '  <!-- breath-videos:start -->';
  const END = '  <!-- breath-videos:end -->';
  const before = readFileSync(file, 'utf8');
  let xml = before.replace(new RegExp(`${START}[\\s\\S]*?${END}\\r?\\n`), '');
  if (live.length) {
    const urls = [
      `  <url>\n    <loc>${SITE}${BASE}</loc>\n  </url>`,
      ...live.map((i) => `  <url>\n    <loc>${SITE}${BASE}/${i.slug}</loc>\n    <video:video>\n      <video:thumbnail_loc>${thumb(i)}</video:thumbnail_loc>\n      <video:title>${esc(i.title)}</video:title>\n      <video:description>${esc(i.summary)}</video:description>\n      <video:player_loc>https://www.youtube.com/embed/${esc(i.youtubeId)}</video:player_loc>\n      <video:duration>${i.seconds}</video:duration>\n      <video:publication_date>${i.uploadDate}</video:publication_date>\n    </video:video>\n  </url>`),
    ];
    xml = xml.replace('</urlset>', `${START}\n${urls.join('\n')}\n${END}\n</urlset>`);
  }
  if (xml !== before) writeFileSync(file, xml);
}
console.log(`${live.length} of ${items.length} videos published`);
