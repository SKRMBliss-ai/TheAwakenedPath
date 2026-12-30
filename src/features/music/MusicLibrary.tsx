// ─────────────────────────────────────────────────────────────────────────────
// The /meditation-music library: a playlist of every track with a persistent
// player, play all and loop.
//
//   Everyone      a free 2-minute preview of any track (short ones play whole)
//   Pass holders  every track in full (listening only), play all and loop
//   Track owners  that track in full, loop, and a Download button
//
// Full-length audio and downloads only ever come from the getSecureTrackUrl
// Cloud Function, which checks the signed-in account on the server. What a
// person owns comes from getMusicAccess, never from the page. Buying uses the
// same Razorpay / PayPal checkout as everything else on the site, and the
// purchase lands in the account (purchasedCourses and ownedTracks), so the same
// tracks show as owned in the Mind Gym app.
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, type User } from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { Play, Pause, SkipBack, SkipForward, Repeat, Repeat1, Download, Check, Loader2, ListMusic } from 'lucide-react';
import { auth, functions } from '../../firebase';
import { VoiceService, useVoiceStatus } from '../../services/voiceService';
import { useRazorpay } from '../../hooks/useRazorpay';
import { usePaypal } from '../../hooks/usePaypal';
import { track as analytics } from '../../lib/analytics';
import { formatKidsPrice } from '../landing/kidsPricing';
import { MANTRA_CURRENCY } from '../mantras/mantraData';
import { SERIF, SANS } from '../../components/site/SiteChrome';
import type { Palette } from '../../lib/siteTheme';
import { type SacredTrack, trackPrice } from './musicData';
import { downloadAudio } from '../mantras/mantraDownload';

export const PREVIEW_SECONDS = 120; // keep in step with getMusicPreview in functions/index.js
const FALLBACK_COVER = '/marketing/mantras/bowl-lotus.webp';
const playerId = (id: string) => `music:${id}`;
const t = (action: string, details = '') => analytics(action, details, '/meditation-music');

interface Access { pass: boolean; owned: string[]; uploads?: { file: string; title: string }[] }

// MP3s the owner added in Storage (see docs/playlist-uploads.md). Pass holders and members only.
const isUpload = (id: string) => id.startsWith('upload:');

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function MusicLibrary({ palette, tracks: baseTracks, passPath, passPrice }: {
  palette: Palette; tracks: SacredTrack[]; passPath: string; passPrice: string;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [access, setAccess] = useState<Access | null>(null);
  // New recordings come first. They have no price, so there is nothing to buy.
  const tracks = useMemo<SacredTrack[]>(() => [
    ...(access?.uploads ?? []).map((u): SacredTrack => ({
      id: `upload:${u.file}`, title: u.title, artist: 'Sacred Sounds', duration: 'New', previewUrl: '', audioPath: '', priceUSD: 0,
      description: 'A new recording, included with the Meditation Music Pass.', mood: 'Meditation',
    })),
    ...baseTracks,
  ], [access, baseTracks]);
  const [notice, setNotice] = useState('');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [loop, setLoop] = useState(false);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [progress, setProgress] = useState({ currentTime: 0, duration: 0 });
  const [buying, setBuying] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const { status, category, trackId } = useVoiceStatus();
  const { checkOut, isProcessing } = useRazorpay();
  const { renderCheckout, isAvailable: paypalAvailable } = usePaypal();

  const signedIn = !!user && !user.isAnonymous;
  const owned = useMemo(() => new Set(access?.owned ?? []), [access]);
  const hasPass = !!access?.pass;
  // Free recordings (a public file) play in full, loop and download for everyone.
  const isFreeTrack = (id: string) => !!tracks.find((x) => x.id === id)?.free;
  const canFull = (id: string) => hasPass || owned.has(id) || isFreeTrack(id);

  // Who is signed in, and what do they own? The server answers the second question.
  const refreshAccess = useCallback(async () => {
    if (!auth.currentUser || auth.currentUser.isAnonymous) { setAccess(null); return; }
    try {
      const res = await httpsCallable(functions, 'getMusicAccess')({});
      setAccess(res.data as Access);
    } catch { setAccess({ pass: false, owned: [] }); }
  }, []);
  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); }), []);
  useEffect(() => { void refreshAccess(); }, [user, refreshAccess]);

  // Latest values for callbacks the audio engine fires later.
  const live = useRef({ queue, loop, access, tracks });
  useEffect(() => { live.current = { queue, loop, access, tracks }; });
  const previews = useRef(new Map<string, string>());
  const playRef = useRef<(tr: SacredTrack, q: string[] | null) => Promise<void>>(async () => { });

  const current = tracks.find((x) => playerId(x.id) === trackId) ?? null;
  const mine = !!current && category === 'music';
  const playing = mine && status === 'playing';
  const full = !!current && canFull(current.id);

  const nextIn = (id: string, q: string[] | null, dir: 1 | -1) => {
    const order = q ?? live.current.tracks.map((x) => x.id);
    const i = order.indexOf(id);
    const nid = order[i + dir] ?? (dir === 1 && q && live.current.loop && canFullLive(order[0]) ? order[0] : undefined);
    return live.current.tracks.find((x) => x.id === nid);
  };
  const canFullLive = (id: string) => !!live.current.tracks.find((x) => x.id === id)?.free
    || (!!live.current.access && (live.current.access.pass || live.current.access.owned.includes(id)));

  const play = async (tr: SacredTrack, q: string[] | null) => {
    setLoadingId(tr.id);
    setNotice('');
    try {
      const L = live.current;
      const entitled = !!L.access && (L.access.pass || L.access.owned.includes(tr.id));
      let url = '';
      let isFull = false;
      if (tr.free) { url = VoiceService.getStorageUrl(tr.audioPath); isFull = true; }
      else if (entitled) {
        try {
          const res = await httpsCallable(functions, 'getSecureTrackUrl')({ trackId: tr.id });
          url = (res.data as { url?: string }).url ?? '';
          isFull = !!url;
        } catch { setNotice('Your full track could not be opened, so here is the preview. Please try again in a moment.'); }
      }
      if (!url && isUpload(tr.id)) {
        setNotice(`New recordings play with the Meditation Music Pass (${passPrice}).`);
        return;
      }
      if (!url) {
        // Previews are cut on the server (the first 2 minutes), because the full file is private.
        url = previews.current.get(tr.id) ?? '';
        if (!url) {
          const res = await httpsCallable(functions, 'getMusicPreview')({ trackId: tr.id });
          const d = res.data as { audio: string; mime: string };
          const bytes = Uint8Array.from(atob(d.audio), (c) => c.charCodeAt(0));
          url = URL.createObjectURL(new Blob([bytes], { type: d.mime }));
          previews.current.set(tr.id, url);
        }
      }
      // Loop one track on repeat, or keep a playlist going; previews never loop.
      const repeat = isFull && !q && L.loop ? Infinity : 1;
      await VoiceService.playAudioURL(url, {
        trackId: playerId(tr.id), category: 'music', repeat,
        onFinish: () => {
          const nt = live.current.queue ? nextIn(tr.id, live.current.queue, 1) : undefined;
          if (nt) void playRef.current(nt, live.current.queue);
          else setQueue(null);
        },
      });
      t(isFull ? 'MUSIC_PLAY_FULL' : 'MUSIC_PLAY_PREVIEW', tr.id);
    } catch {
      setNotice('This track could not be loaded. Please check your connection and try again.');
    } finally { setLoadingId(null); }
  };
  useEffect(() => { playRef.current = play; });

  const onTrack = (tr: SacredTrack) => {
    if (mine && current?.id === tr.id) { if (playing) VoiceService.pause(); else VoiceService.resume('music'); return; }
    setQueue(null); live.current.queue = null;
    void play(tr, null);
  };
  const playAll = () => {
    const q = tracks.filter((x) => hasPass || !isUpload(x.id)).map((x) => x.id);
    setQueue(q); live.current.queue = q;
    const first = tracks.find((x) => x.id === q[0]);
    if (first) void play(first, q);
  };
  const step = (dir: 1 | -1) => {
    if (!current) return;
    const nt = nextIn(current.id, queue, dir);
    if (nt) void play(nt, queue);
  };
  const toggleLoop = () => {
    if (!hasPass && !(current && owned.has(current.id))) {
      setNotice(`Looping comes with the Meditation Music Pass (${passPrice}) or when you own the track.`);
      return;
    }
    const next = !loop;
    setLoop(next); live.current.loop = next;
    if (!queue && mine && full) VoiceService.setRepeat(next ? Infinity : 1);
  };

  // Progress, and the end of a free preview.
  useEffect(() => {
    if (!mine) return;
    const i = setInterval(() => {
      const p = VoiceService.audioProgress;
      setProgress(p);
      if (!canFullLive(current?.id ?? '') && p.currentTime >= PREVIEW_SECONDS && current) {
        const nt = live.current.queue ? nextIn(current.id, live.current.queue, 1) : undefined;
        if (nt) void playRef.current(nt, live.current.queue);
        else { VoiceService.stopMusic(); setQueue(null); setNotice(`That was the ${PREVIEW_SECONDS / 60}-minute preview. Get the pass to hear it in full.`); }
      }
    }, 250);
    return () => clearInterval(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mine, current?.id]);

  // Buying.
  const price = (tr: SacredTrack) => formatKidsPrice(trackPrice(tr, MANTRA_CURRENCY), MANTRA_CURRENCY);
  const onPaid = (tr: SacredTrack) => {
    t('MUSIC_TRACK_PAID', tr.id);
    setBuying(null);
    setNotice(`Thank you. "${tr.title}" is yours. It is in your account and in the Mind Gym app too.`);
    void refreshAccess();
    setTimeout(() => void refreshAccess(), 3000);
    setTimeout(() => void refreshAccess(), 8000);
  };
  const pay = (tr: SacredTrack) => {
    const u = auth.currentUser;
    if (!u) return;
    t('MUSIC_TRACK_PAY_CLICK', tr.id);
    checkOut(u.uid, u.email || '', u.displayName || 'Friend', tr.id, MANTRA_CURRENCY, () => onPaid(tr));
  };
  useEffect(() => {
    const u = auth.currentUser;
    const tr = tracks.find((x) => x.id === buying);
    if (!tr || !u || u.isAnonymous) return;
    const timer = setTimeout(() => {
      renderCheckout(`music-paypal-${tr.id}`, u.uid, u.email || '', tr.id, MANTRA_CURRENCY, () => onPaid(tr));
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buying, signedIn]);

  const signIn = async () => {
    setSigningIn(true);
    try { await signInWithPopup(auth, new GoogleAuthProvider()); t('MUSIC_SIGNIN'); }
    catch { setNotice('Sign-in did not finish. You can also sign in from the Mind Gym with your email.'); }
    finally { setSigningIn(false); }
  };

  const download = async (tr: SacredTrack) => {
    setDownloading(tr.id);
    try {
      const res = await httpsCallable(functions, 'getSecureTrackUrl')({ trackId: tr.id, download: true, filename: tr.title });
      const url = (res.data as { url?: string }).url;
      if (!url) throw new Error('no url');
      const a = document.createElement('a');
      a.href = url; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      t('MUSIC_DOWNLOAD', tr.id);
    } catch { setNotice('The download could not start. Please try again, or message us if it keeps happening.'); }
    finally { setDownloading(null); }
  };

  const box: React.CSSProperties = { background: palette.CARD, border: `1px solid ${palette.BORDER}`, borderRadius: 24 };
  const pill = (on: boolean): React.CSSProperties => ({
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 44, padding: '0 18px', borderRadius: 999,
    fontFamily: SANS, fontSize: 14.5, fontWeight: 700, cursor: 'pointer', textDecoration: 'none',
    background: on ? palette.PURPLE_STRONG : 'transparent', color: on ? palette.ON_ACCENT : palette.PURPLE_STRONG, border: `1.5px solid ${palette.PURPLE_STRONG}`,
  });
  const cap = full ? progress.duration : Math.min(PREVIEW_SECONDS, progress.duration || PREVIEW_SECONDS);
  const pct = cap ? Math.min(100, (progress.currentTime / cap) * 100) : 0;

  return (
    <div style={{ paddingBottom: current && mine ? 110 : 0 }}>
      {/* Toolbar: play all, loop, and what this account has */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'center', margin: '0 0 18px' }}>
        <button type="button" onClick={playAll} style={pill(true)}>
          <ListMusic size={17} aria-hidden="true" /> {hasPass ? 'Play all' : `Play all previews (${PREVIEW_SECONDS / 60} min each)`}
        </button>
        <button type="button" onClick={toggleLoop} aria-pressed={loop} style={{ ...pill(loop && hasPass) }}>
          <Repeat size={17} aria-hidden="true" /> Loop {loop && hasPass ? 'on' : 'off'}
        </button>
        {signedIn ? (
          <span style={{ fontSize: 13.5, color: palette.INK2, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Check size={16} aria-hidden="true" /> {hasPass ? 'Meditation Music Pass active' : access?.owned.length ? `You own ${access.owned.length} ${access.owned.length === 1 ? 'track' : 'tracks'}` : 'Signed in'}
          </span>
        ) : (
          <button type="button" onClick={signIn} disabled={signingIn} style={{ ...pill(false), borderColor: palette.BORDER, color: palette.INK }}>
            {signingIn ? 'Opening sign-in…' : 'Sign in to see what you own'}
          </button>
        )}
      </div>
      {!hasPass && (
        <p style={{ textAlign: 'center', margin: '0 0 22px', fontSize: 15, lineHeight: 1.6, color: palette.INK2 }}>
          Hear every track in full with the <a href={passPath} style={{ color: palette.PURPLE_STRONG, fontWeight: 700 }}>Meditation Music Pass</a> ({passPrice}, paid once), or buy and download single tracks.
        </p>
      )}
      <p role="status" aria-live="polite" style={{ textAlign: 'center', minHeight: notice ? 24 : 0, margin: notice ? '0 0 16px' : 0, fontSize: 14.5, lineHeight: 1.5, color: palette.INK }}>{notice}</p>

      <div className="sms-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {tracks.map((tr) => {
          const isCur = mine && current?.id === tr.id;
          const isPlaying = isCur && playing;
          const own = owned.has(tr.id);
          const fullHere = canFull(tr.id);
          return (
            <article key={tr.id} className="sms-card" style={{ ...box, padding: 14, display: 'flex', flexDirection: 'column', borderColor: isCur ? palette.PURPLE_STRONG : palette.BORDER }}>
              <div style={{ position: 'relative', marginBottom: 12 }}>
                <img src={(palette.isDark ? tr.coverImage?.dark : tr.coverImage?.light) || FALLBACK_COVER} alt={`Cover art for ${tr.title}`} loading="lazy" width={480} height={270}
                  onError={(e) => { if (!e.currentTarget.src.endsWith(FALLBACK_COVER)) e.currentTarget.src = FALLBACK_COVER; }}
                  style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 16, display: 'block' }} />
                <button type="button" onClick={() => onTrack(tr)} aria-label={isPlaying ? `Pause ${tr.title}` : fullHere ? `Play ${tr.title}` : `Play a ${PREVIEW_SECONDS / 60}-minute preview of ${tr.title}`}
                  style={{ position: 'absolute', right: 10, bottom: 10, width: 48, height: 48, borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'grid', placeItems: 'center',
                    background: palette.PURPLE_STRONG, color: palette.ON_ACCENT, boxShadow: '0 4px 14px rgba(0,0,0,.35)' }}>
                  {loadingId === tr.id ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : isPlaying ? <Pause size={20} fill="currentColor" aria-hidden="true" /> : <Play size={20} fill="currentColor" aria-hidden="true" style={{ marginLeft: 2 }} />}
                </button>
              </div>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '0 4px 4px', fontSize: 12, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: palette.BROWN }}>
                {tr.mood}<span aria-hidden="true">·</span>{tr.duration}
                {tr.free ? <span style={{ marginLeft: 'auto', color: palette.INK }}>Free</span> : own ? <span style={{ marginLeft: 'auto', color: palette.INK }}>Owned</span> : hasPass ?<span style={{ marginLeft: 'auto', color: palette.INK }}>In your pass</span> : null}
              </span>
              <h3 style={{ margin: '0 4px 6px', fontFamily: SERIF, fontSize: 24, fontWeight: 500, lineHeight: 1.2 }}>{tr.title}</h3>
              <p style={{ margin: '0 4px 12px', fontSize: 14.5, lineHeight: 1.6, color: palette.INK2, flex: 1 }}>{tr.description}</p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '0 4px 2px' }}>
                {!fullHere && !isUpload(tr.id) && (
                  <button type="button" onClick={() => onTrack(tr)} style={pill(true)}>
                    {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />} Preview
                  </button>
                )}
                {isUpload(tr.id) ? null : tr.free ? (
                  // Plays once in full for everyone. Looping and the mp3 come with the pass.
                  hasPass ? (
                    <button type="button" onClick={() => void downloadAudio(tr.audioPath, tr.title).catch(() => setNotice('The download could not start. Please try again.'))} style={pill(false)}>
                      <Download size={16} aria-hidden="true" /> Download
                    </button>
                  ) : (
                    <a href={passPath} onClick={() => t('MUSIC_CARD_PASS', tr.id)} style={pill(false)}>Loop and download with the Pass</a>
                  )
                ) : own ? (
                  <button type="button" onClick={() => void download(tr)} disabled={downloading === tr.id} style={pill(false)}>
                    {downloading === tr.id ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />} Download
                  </button>
                ) : (
                  <button type="button" aria-expanded={buying === tr.id} onClick={() => { setBuying(buying === tr.id ? null : tr.id); t('MUSIC_TRACK_BUY_OPEN', tr.id); }} style={pill(false)}>
                    {hasPass ? 'Buy to download' : 'Buy'} · {price(tr)}
                  </button>
                )}
                {!hasPass && !tr.free && <a href={passPath} onClick={() => t('MUSIC_CARD_PASS', tr.id)} style={{ ...pill(false), borderColor: palette.BORDER, color: palette.INK }}>Get the Pass</a>}
              </div>

              {buying === tr.id && !own && (
                <div style={{ margin: '12px 4px 2px', padding: 14, borderRadius: 16, border: `1px solid ${palette.BORDER}`, background: palette.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.025)' }}>
                  <p style={{ margin: '0 0 10px', fontSize: 14, lineHeight: 1.55, color: palette.INK2 }}>
                    <strong style={{ color: palette.INK }}>{tr.title}</strong> as an mp3 to keep, {price(tr)} once. It is added to your account and shows in the Mind Gym app. Full refund within 7 days.
                  </p>
                  {signedIn ? (
                    <>
                      <button type="button" onClick={() => pay(tr)} disabled={isProcessing} style={{ ...pill(true), width: '100%', opacity: isProcessing ? 0.7 : 1 }}>
                        {isProcessing ? 'Opening secure payment…' : `Pay ${price(tr)}`}
                      </button>
                      <p style={{ textAlign: 'center', fontSize: 12.5, color: palette.INK2, margin: '8px 0 0' }}>UPI, cards, net banking and wallets, handled securely by Razorpay.</p>
                      {paypalAvailable !== false && (<>
                        <p style={{ textAlign: 'center', fontSize: 12.5, color: palette.INK2, margin: '10px 0 8px' }}>or pay with</p>
                        <div id={`music-paypal-${tr.id}`} />
                      </>)}
                    </>
                  ) : (
                    <>
                      <p style={{ margin: '0 0 10px', fontSize: 14, lineHeight: 1.55, color: palette.INK }}>Sign in first, so the track is saved to your account and you can download it.</p>
                      <button type="button" onClick={signIn} disabled={signingIn} style={{ ...pill(true), width: '100%' }}>{signingIn ? 'Opening sign-in…' : 'Continue with Google'}</button>
                      <p style={{ textAlign: 'center', fontSize: 12.5, color: palette.INK2, margin: '8px 0 0' }}>
                        Prefer email? <a href="/mindgym" style={{ color: palette.PURPLE_STRONG, fontWeight: 700 }}>Sign in at the Mind Gym</a>, then come back here.
                      </p>
                    </>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* The player stays at the bottom while you browse */}
      {current && mine && (
        <div role="region" aria-label="Now playing"
          style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 60, background: palette.CARD, borderTop: `1px solid ${palette.BORDER}`,
            boxShadow: '0 -8px 30px rgba(0,0,0,.25)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div style={{ maxWidth: 1140, margin: '0 auto', padding: '10px 84px 10px clamp(12px, 4vw, 40px)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <img src={(palette.isDark ? current.coverImage?.dark : current.coverImage?.light) || FALLBACK_COVER} alt="" width={48} height={48}
              style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
            <div style={{ minWidth: 0, flex: '1 1 160px' }}>
              <strong style={{ display: 'block', fontSize: 15, color: palette.INK, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{current.title}</strong>
              <span style={{ display: 'block', fontSize: 12.5, color: palette.INK2 }}>
                {full ? (queue ? 'Playing the playlist' : 'Full track') : `${PREVIEW_SECONDS / 60}-minute preview`} · {fmt(progress.currentTime)} / {fmt(cap)}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button type="button" aria-label="Previous track" onClick={() => step(-1)} style={ctl(palette)}><SkipBack size={19} aria-hidden="true" /></button>
              <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => (playing ? VoiceService.pause() : VoiceService.resume('music'))}
                style={{ ...ctl(palette), width: 48, height: 48, background: palette.PURPLE_STRONG, color: palette.ON_ACCENT, borderRadius: '50%' }}>
                {playing ? <Pause size={20} fill="currentColor" aria-hidden="true" /> : <Play size={20} fill="currentColor" aria-hidden="true" style={{ marginLeft: 2 }} />}
              </button>
              <button type="button" aria-label="Next track" onClick={() => step(1)} style={ctl(palette)}><SkipForward size={19} aria-hidden="true" /></button>
              <button type="button" aria-label={loop ? 'Loop on' : 'Loop off'} aria-pressed={loop} onClick={toggleLoop} style={{ ...ctl(palette), color: loop && full ? palette.PURPLE_STRONG : palette.INK2 }}>
                {queue ? <Repeat size={19} aria-hidden="true" /> : <Repeat1 size={19} aria-hidden="true" />}
              </button>
            </div>
            <input type="range" min={0} max={Math.max(1, Math.floor(cap))} value={Math.min(Math.floor(progress.currentTime), Math.max(1, Math.floor(cap)))}
              aria-label="Seek" onChange={(e) => VoiceService.seek(Number(e.target.value))}
              style={{ flex: '1 1 100%', width: '100%', height: 24, accentColor: palette.PURPLE_STRONG, margin: 0 }} />
            <span className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{Math.round(pct)}% played</span>
          </div>
        </div>
      )}
    </div>
  );
}

const ctl = (palette: Palette): React.CSSProperties => ({
  width: 44, height: 44, display: 'grid', placeItems: 'center', borderRadius: '50%', border: 'none', background: 'transparent', color: palette.INK, cursor: 'pointer',
});
