// "Latest from the blog" on the home page: the newest post of each studio, from
// /blog/recent.json (written by scripts/weekly-blog.mjs).
import { useEffect, useState } from 'react';

interface Post { title: string; url: string; label: string; color: string; date: string; excerpt: string; image: string }

export default function LatestFromBlog({ ink, soft }: { ink: string; soft: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  useEffect(() => {
    let live = true;
    fetch('/blog/recent.json')
      .then((r) => r.json())
      .then((data: Post[]) => { if (live && Array.isArray(data)) setPosts(data); })
      .catch(() => { /* the section is optional */ });
    return () => { live = false; };
  }, []);

  if (!posts.length) return null;
  return (
    <section aria-labelledby="latest-blog" style={{ position: 'relative', zIndex: 2, maxWidth: 1040, margin: '0 auto', padding: '32px 18px' }}>
      <h2 id="latest-blog" style={{ margin: '0 0 18px', textAlign: 'center', color: ink, fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 500 }}>Latest from the blog</h2>
      <div style={{ display: 'grid', gap: 18, gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {posts.map((p) => (
          <a key={p.url} href={p.url} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 18, border: `1px solid ${p.color}55`, borderTop: `4px solid ${p.color}`, textDecoration: 'none', color: ink }}>
            {p.image && <img src={p.image} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '16 / 9', objectFit: p.image.startsWith('/') ? 'contain' : 'cover', ...(p.image.startsWith('/') ? { background: '#141a33', padding: 16, boxSizing: 'border-box' } : {}) }} />}
            <span style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 16px 18px' }}>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: p.color }}>{p.label}</span>
              <strong style={{ fontSize: 17, lineHeight: 1.35 }}>{p.title}</strong>
              <span style={{ fontSize: 14, lineHeight: 1.6, color: soft }}>{p.excerpt}</span>
              <span style={{ fontSize: 12, color: soft }}>{p.date}</span>
            </span>
          </a>
        ))}
      </div>
      <p style={{ textAlign: 'center', margin: '18px 0 0' }}>
        <a href="/blog" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, color: ink, fontWeight: 700 }}>Read the blog &rarr;</a>
      </p>
    </section>
  );
}
