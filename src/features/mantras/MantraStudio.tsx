// ─────────────────────────────────────────────────────────────────────────────
// Soulful Mantra Studio — /mantras (library hub) and /mantras/<slug> (one mantra).
//
// The funnel: free library (text, meaning, our YouTube recording) → one paid
// product, the Mantra Pass (mala counter, sankalp tracker, puja sequences, sleep timer, loop and playlists).
// All catalogue and price data lives in mantraData.ts.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from 'react';
import { getAuth } from 'firebase/auth';
import { BookOpen, Repeat, ListMusic, FileText, Bell, MessageCircle, ShieldCheck, Sunrise, Play, Pause, Youtube, RotateCw, Search, ChevronLeft, ChevronRight, Moon } from 'lucide-react';
import { usePageSeo } from '../../lib/seo';
import { track } from '../../lib/analytics';
import { useSiteTheme, type Palette } from '../../lib/siteTheme';
import { SiteHeader, SiteFooter, studioCols, SERIF, SANS, type NavLink } from '../../components/site/SiteChrome';
import { studio } from '../../config/studios';
import { useRazorpay } from '../../hooks/useRazorpay';
import { usePaypal } from '../../hooks/usePaypal';
import { VoiceService, useVoiceStatus } from '../../services/voiceService';
import {
  MANTRAS, MOMENTS, DEITIES, MANTRA_FAQ, PASS_INCLUDES, MANTRA_BASE_URL, MANTRA_SUBSCRIBE_URL,
  MANTRA_WHATSAPP_GROUP, MANTRA_PASS_ID, MUSIC_PASS_PRICE, MANTRA_PASS_OPEN, MANTRA_PASS_REFUND_DAYS, MANTRA_CURRENCY,
  passPrice, singlePrice, singleId, soldSingly, findMantra, thumb, waLink, getMantraAudioUrl, type Mantra, type Moment,
} from './mantraData';
import LightScene from '../meditation/LightScene';
import MoodMoments, { type Mood } from '../meditation/MoodMoments';
import { SACRED_TRACKS } from '../music/musicData';
import MusicLibrary from '../music/MusicLibrary';
import { formatKidsPrice } from '../landing/kidsPricing';
import { downloadAudio } from './mantraDownload';
import { MantraWalkthroughModal } from './components/MantraWalkthroughModal';

const DEVA = "'Noto Serif Devanagari', 'Tiro Devanagari Sanskrit', 'Nirmala UI', 'Mangal', serif";
const PAGE = '/mantras';
const MANTRA_BRAND = {
  name: 'Soulful Mantra Studio',
  tagline: 'Where sacred sound meets stillness',
  logoLight: '/SoulfulStudios/Mantra/logo-light.webp',
  logoDark: '/SoulfulStudios/Mantra/logo-dark.webp',
  href: PAGE,
};
const PASS_PATH = `${PAGE}/lifetime-pass`;
const ORDER_PATH = '/pricing?select=mantra_lifetime_pass';
const GOLD_BAR = 'linear-gradient(135deg, #E9C98A 0%, #D8AE5E 50%, #EBD29C 100%)';
const BRAND_VIDEO = '/SoulfulStudios/Mantra/soulful-mantra-studio.mp4';
const t = (action: string, details = '') => track(action, details, PAGE);

function Kicker({ palette, children }: { palette: Palette; children: React.ReactNode }) {
  return (
    <span style={{ fontFamily: SANS, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase',
      color: palette.BROWN, display: 'block', marginBottom: 10 }}>{children}</span>
  );
}

// Brand artwork (transparent webp, gold on any background).
const ART = {
  emblem: { src: '/marketing/mantras/emblem-sunburst.webp', w: 560, h: 424 },
  bowl: { src: '/marketing/mantras/bowl-lotus.webp', w: 560, h: 505 },
  namaste: { src: '/marketing/mantras/namaste.webp', w: 420, h: 581 },
  lockup: { src: '/SoulfulStudios/Mantra/lockup.webp', w: 720, h: 502 },
  subscribe: { src: '/marketing/mantras/subscribe-badge.webp', w: 760, h: 293 },
  subscribeLight: { src: '/marketing/mantras/subscribe-badge-light.webp', w: 760, h: 293 },
  subscribeDark: { src: '/marketing/mantras/subscribe-badge-dark.webp', w: 760, h: 293 },
};
type ArtKey = keyof typeof ART;

/** Decorative brand art, sized by height. */
function Art({ name, height, style }: { name: ArtKey; height: number; style?: React.CSSProperties }) {
  const a = ART[name];
  return <img src={a.src} alt="" aria-hidden="true" loading="lazy" decoding="async" width={a.w} height={a.h}
    style={{ height, width: 'auto', maxWidth: '100%', display: 'block', ...style }} />;
}

function SectionTitle({ palette, kicker, title, sub, art, artHeight = 84 }: {
  palette: Palette; kicker: string; title: string; sub?: string; art?: ArtKey; artHeight?: number;
}) {
  return (
    <div style={{ maxWidth: 720, margin: '0 auto 30px', textAlign: 'center' }}>
      {art && <Art name={art} height={artHeight} style={{ margin: '0 auto 14px' }} />}
      <Kicker palette={palette}>{kicker}</Kicker>
      <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 400, lineHeight: 1.15, color: palette.INK, margin: '0 0 10px' }}>{title}</h2>
      {sub && <p style={{ fontFamily: SANS, fontSize: 15.5, lineHeight: 1.65, color: palette.INK2, margin: 0 }}>{sub}</p>}
    </div>
  );
}

function Btn({ palette, href, label, event, ghost = false, external = false }: {
  palette: Palette; href: string; label: React.ReactNode; event: string; ghost?: boolean; external?: boolean;
}) {
  return (
    <a href={href} onClick={() => t(event)} className="sms-btn"
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 48, padding: '12px 26px',
        borderRadius: 999, textDecoration: 'none', fontFamily: SANS, fontSize: 15, fontWeight: 700,
        background: ghost ? 'transparent' : palette.PURPLE_STRONG, color: ghost ? palette.PURPLE_STRONG : palette.ON_ACCENT,
        border: `1.5px solid ${palette.PURPLE_STRONG}`,
      }}>{label}</a>
  );
}

/** One horizontally scrolling row of cards (a "rail"), with arrows on desktop. */
function Rail({ palette, title, blurb, list }: { palette: Palette; title: string; blurb: string; list: Mantra[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * Math.max(240, (ref.current?.clientWidth ?? 600) * 0.85), behavior: 'smooth' });
  const arrow: React.CSSProperties = {
    width: 36, height: 36, borderRadius: '50%', placeItems: 'center', cursor: 'pointer', background: palette.CARD, color: palette.INK,
    border: `1px solid ${palette.BORDER}`,
  };
  return (
    <section aria-label={title} style={{ marginBottom: 30 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
        <div>
          <h3 style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 400, margin: 0, color: palette.INK }}>
            {title} <span style={{ fontFamily: SANS, fontSize: 13, color: palette.INK2, marginLeft: 6 }}>{list.length}</span>
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: 13.5, color: palette.INK2 }}>{blurb}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="sms-arrow" aria-label={`Scroll ${title} left`} onClick={() => go(-1)} style={arrow}><ChevronLeft size={18} /></button>
          <button type="button" className="sms-arrow" aria-label={`Scroll ${title} right`} onClick={() => go(1)} style={arrow}><ChevronRight size={18} /></button>
        </div>
      </div>
      <div ref={ref} className="sms-track">{list.map((m) => <FlipCard key={m.slug} palette={palette} m={m} />)}</div>
    </section>
  );
}

/** A picture card that flips over to show the text, a line of meaning and the link to the page. */
function FlipCard({ palette, m }: { palette: Palette; m: Mantra }) {
  const [flipped, setFlipped] = useState(false);
  const hasCover = !!m.cover;
  const hasVideo = !hasCover && !!(m.videos && m.videos[0]);
  const img = m.cover || (hasVideo ? thumb(m.videos![0].id) : '/marketing/mantras/emblem-sunburst.webp');
  const flip = () => { setFlipped((f) => !f); t('MANTRA_CARD_FLIP', m.slug); };
  // Cards stay in the page's own surface colour; the brand mauve is only for the buttons.
  const MAUVE = 'linear-gradient(165deg, #A798A5 0%, #857583 100%)';
  return (
    <div className="sms-flip" data-flipped={flipped}>
      <div className="sms-flip-inner">
        {/* Front: the picture, the name and a clear "flip" cue */}
        <button type="button" className="sms-face" onClick={flip} tabIndex={flipped ? -1 : 0} aria-hidden={flipped}
          aria-label={`${m.name}. Flip for details`}
          style={{ padding: 0, border: `1px solid ${palette.BORDER}`, cursor: 'pointer', background: palette.CARD, color: palette.INK, textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
          <span style={{ position: 'relative', display: 'block', flex: '1 1 0', minHeight: 0, background: palette.BG2, overflow: 'hidden' }}>
            <img src={img} alt="" loading="lazy" width={480} height={270}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: hasVideo || hasCover ? 'cover' : 'contain', padding: hasVideo || hasCover ? 0 : 8, display: 'block',
                transform: hasVideo ? 'scale(1.34)' : undefined /* crops the black bars YouTube adds to its 4:3 thumbnails */ }} />
            <span style={{ position: 'absolute', left: 10, top: 10, padding: '4px 10px', borderRadius: 999, background: 'rgba(10,8,6,.62)', backdropFilter: 'blur(6px)',
              fontSize: 10, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#E9CFA4' }}>{m.deity}</span>
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', flex: '0 0 auto', gap: 8, padding: '10px 14px 12px' }}>
            <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontFamily: SERIF, fontSize: 18, lineHeight: 1.2, color: palette.INK }}>{m.name}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start', padding: '6px 12px', borderRadius: 999,
              background: MAUVE, border: 'none', fontSize: 12, fontWeight: 700, color: '#fff' }}>
              <RotateCw size={13} aria-hidden="true" /> Flip for details
            </span>
          </span>
        </button>

        {/* Back: text, meaning and the way in */}
        <div className="sms-face sms-face-back" aria-hidden={!flipped}
          style={{ background: palette.CARD, border: `1px solid ${palette.BORDER}`, color: palette.INK, padding: 14, display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: palette.BROWN, marginBottom: 4 }}>{m.deity}</span>
          <span style={{ fontFamily: SERIF, fontSize: 17, lineHeight: 1.2, marginBottom: 8, color: palette.INK, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{m.name}</span>
          <span style={{ fontSize: 14, lineHeight: 1.45, color: palette.INK, marginBottom: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.devanagari[0]}</span>
          <span style={{ fontSize: 12.5, lineHeight: 1.5, color: palette.INK2, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{m.blurb}</span>
          <span style={{ marginTop: 'auto', display: 'grid', gap: 2 }}>
            <a href={`${PAGE}/${m.slug}`} tabIndex={flipped ? 0 : -1} onClick={() => t('MANTRA_CARD_CLICK', m.slug)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 38, borderRadius: 999, background: MAUVE, color: '#fff',
                fontSize: 13.5, fontWeight: 800, textDecoration: 'none', textAlign: 'center', padding: '0 12px' }}>
              Text, meaning &amp; chant
            </a>
            <button type="button" onClick={flip} tabIndex={flipped ? 0 : -1}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 28, background: 'none', border: 'none', cursor: 'pointer',
                color: palette.INK2, fontSize: 12.5, fontWeight: 700 }}>
              <RotateCw size={13} aria-hidden="true" /> Flip back
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}

function MantraCard({ palette, m }: { palette: Palette; m: Mantra }) {
  const { status, category, trackId } = useVoiceStatus();
  const sampleId = `sample:${m.slug}`;
  const active = category === 'music' && trackId === sampleId;
  const isPlaying = status === 'playing' && active;

  // The card plays a 30-second taste only; the full recording is on the mantra's page and in the pass.
  useEffect(() => {
    if (!active) return;
    const i = setInterval(() => { if (VoiceService.audioProgress.currentTime >= SAMPLE_SECONDS) VoiceService.stopMusic(); }, 250);
    return () => clearInterval(i);
  }, [active]);

  const quickPlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    t('MANTRA_QUICK_PLAY', m.slug);
    if (isPlaying) {
      VoiceService.pause();
    } else if (status === 'paused' && trackId === sampleId) {
      VoiceService.resume('music');
    } else {
      VoiceService.playAudioURL(m.audioUrl || getMantraAudioUrl(m.slug), { trackId: sampleId, category: 'music' });
    }
  };

  return (
    <a href={`${PAGE}/${m.slug}`} className="sms-card" onClick={() => t('MANTRA_CARD_CLICK', m.slug)}
      style={{ display: 'flex', flexDirection: 'column', background: palette.CARD, border: `1px solid ${palette.BORDER}`,
        borderRadius: 22, overflow: 'hidden', textDecoration: 'none', color: palette.INK }}>
      <span style={{ position: 'relative', display: 'block', aspectRatio: '16 / 9', background: palette.BG2, overflow: 'hidden' }}>
        <img src={m.cover || (m.videos && m.videos[0] ? thumb(m.videos[0].id) : '/marketing/mantras/emblem-sunburst.webp')} alt="" loading="lazy" width={480} height={270}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        <button
          type="button"
          onClick={quickPlay}
          aria-label={isPlaying ? `Pause sample of ${m.name}` : `Play a 30-second sample of ${m.name}`}
          style={{
            position: 'absolute', right: 12, bottom: 12,
            width: 38, height: 38, borderRadius: '50%',
            background: isPlaying ? palette.PURPLE_STRONG : 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(6px)',
            color: '#fff', border: '1px solid rgba(255,255,255,0.3)',
            display: 'grid', placeItems: 'center', cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            transition: 'transform 0.2s ease, background 0.2s ease',
            zIndex: 2,
          }}
          className="sms-btn"
          title={isPlaying ? 'Pause chant' : 'Play continuous chant'}
        >
          {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" style={{ marginLeft: 2 }} />}
        </button>
      </span>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '16px 18px 18px', flex: 1 }}>
        <span style={{ fontFamily: SANS, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: palette.BROWN }}>{m.deity}</span>
        <strong style={{ fontFamily: SERIF, fontSize: 24, fontWeight: 500, lineHeight: 1.2 }}>{m.name}</strong>
        <span lang="sa" style={{ fontFamily: DEVA, fontSize: 15, lineHeight: 1.6, color: palette.INK2,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.devanagari[0]}</span>
        <span style={{ fontFamily: SANS, fontSize: 14, lineHeight: 1.55, color: palette.INK2 }}>{m.blurb}</span>
        <span style={{ marginTop: 'auto', paddingTop: 8, fontFamily: SANS, fontSize: 13.5, fontWeight: 700, color: palette.PURPLE_STRONG }}>
          Text, meaning and chant →
        </span>
      </span>
    </a>
  );
}

const SAMPLE_SECONDS = 30;

/** A 30-second taste of the chant. The full recording is on YouTube; the practice tools are in the pass. */
function MantraSample({ palette, m }: { palette: Palette; m: Mantra }) {
  const { status, category, trackId } = useVoiceStatus();
  const [secs, setSecs] = useState(0);
  const [ended, setEnded] = useState(false);
  const audioUrl = m.audioUrl || getMantraAudioUrl(m.slug);
  const id = `sample:${m.slug}`;
  const active = trackId === id && category === 'music';
  const isPlaying = active && status === 'playing';

  useEffect(() => {
    if (!active) return;
    const i = setInterval(() => {
      const p = VoiceService.audioProgress;
      setSecs(p.currentTime);
      if (p.currentTime >= SAMPLE_SECONDS) {
        VoiceService.stopMusic();
        setEnded(true);
      }
    }, 250);
    return () => clearInterval(i);
  }, [active]);

  const toggle = () => {
    t('MANTRA_SAMPLE_TOGGLE', m.slug);
    if (isPlaying) { VoiceService.pause(); return; }
    if (active && status === 'paused') { VoiceService.resume('music'); return; }
    setEnded(false);
    setSecs(0);
    void VoiceService.playAudioURL(audioUrl, { trackId: id, category: 'music' });
  };

  const pct = active ? Math.min(100, (secs / SAMPLE_SECONDS) * 100) : ended ? 100 : 0;

  return (
    <section onContextMenu={(e) => e.preventDefault()} aria-label="30-second sample"
      style={{ background: palette.isDark ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.02)', border: `1.5px solid ${isPlaying ? palette.PURPLE_STRONG : palette.BORDER}`, borderRadius: 20, padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button type="button" onClick={toggle} aria-label={isPlaying ? `Pause sample of ${m.name}` : `Play a 30-second sample of ${m.name}`} className="sms-btn"
          style={{ width: 48, height: 48, borderRadius: '50%', border: 'none', background: palette.PURPLE_STRONG, color: palette.ON_ACCENT, display: 'grid', placeItems: 'center', cursor: 'pointer', flexShrink: 0 }}>
          {isPlaying ? <Pause size={20} fill="currentColor" aria-hidden="true" /> : <Play size={20} fill="currentColor" aria-hidden="true" style={{ marginLeft: 2 }} />}
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{ fontFamily: SANS, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', color: palette.BROWN, display: 'block', marginBottom: 6 }}>
            Hear a 30-second sample
          </span>
          <div style={{ height: 6, borderRadius: 3, background: palette.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, background: palette.PURPLE_STRONG, transition: 'width 0.25s linear' }} />
          </div>
        </div>
      </div>
      {ended && (
        <p style={{ fontFamily: SANS, fontSize: 13.5, lineHeight: 1.6, color: palette.INK2, margin: '12px 0 0' }}>
          That was the sample. The full recording is on YouTube below. To count your repetitions and keep a daily practice, see the Mantra Pass.
        </p>
      )}
    </section>
  );
}

/** Buy this one mantra as an mp3 and download it. Guest checkout, same payments as the pass. */
function SingleMantraBuy({ palette, m }: { palette: Palette; m: Mantra }) {
  const { checkOut, isProcessing } = useRazorpay();
  const { renderCheckout, isAvailable: paypalAvailable } = usePaypal();
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(false); // the whole card is collapsed until asked for
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const [fileError, setFileError] = useState(false);
  const emailOk = email.includes('@') && !!email.split('@')[1]?.includes('.');
  const ready = name.trim().length > 0 && emailOk;
  const productId = singleId(m.slug);
  const path = m.audioUrl || getMantraAudioUrl(m.slug);
  const paypalDiv = `mantra-single-paypal-${m.slug}`;

  const save = async () => {
    setFileError(false);
    try { await downloadAudio(path, m.name); } catch { setFileError(true); }
  };

  const onPaid = (paidEmail: string) => {
    t('MANTRA_SINGLE_PAID', `${m.slug}:${paidEmail}`);
    setOpen(false);
    setDone(paidEmail);
    void save();
  };

  useEffect(() => {
    if (!open || !ready) return;
    const userId = getAuth().currentUser?.uid || 'guest_pending';
    const paidEmail = email.trim();
    const timer = setTimeout(() => {
      renderCheckout(paypalDiv, userId, paidEmail, productId, MANTRA_CURRENCY, () => onPaid(paidEmail), phone.trim());
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ready, name, email, phone]);

  const pay = () => {
    if (!ready) return;
    const paidEmail = email.trim();
    const userId = getAuth().currentUser?.uid || 'guest_pending';
    t('MANTRA_SINGLE_PAY_CLICK', m.slug);
    checkOut(userId, paidEmail, name.trim(), productId, MANTRA_CURRENCY, () => onPaid(paidEmail), phone.trim());
  };

  const input: React.CSSProperties = {
    width: '100%', minHeight: 46, borderRadius: 12, border: `1px solid ${palette.BORDER}`, background: palette.BG,
    color: palette.INK, fontFamily: SANS, fontSize: 16, padding: '8px 12px', boxSizing: 'border-box',
  };
  const lab: React.CSSProperties = { display: 'block', fontSize: 12.5, fontWeight: 700, color: palette.INK2, marginBottom: 5 };
  const btn = (on: boolean): React.CSSProperties => ({
    width: '100%', minHeight: 48, borderRadius: 999, border: 'none', fontFamily: SANS, fontSize: 15, fontWeight: 700,
    background: on ? palette.PURPLE_STRONG : palette.BORDER, color: on ? palette.ON_ACCENT : palette.INK2, cursor: on ? 'pointer' : 'not-allowed',
  });

  return (
    <section style={{ background: palette.CARD, border: `1px solid ${palette.BORDER}`, borderRadius: 24, overflow: 'hidden' }} aria-label="Download this mantra">
      <button type="button" aria-expanded={panel || !!done} aria-controls={`single-${m.slug}`} onClick={() => { setPanel((v) => !v); if (!panel) t('MANTRA_SINGLE_EXPAND', m.slug); }}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '16px 22px', background: 'none', border: 'none',
          cursor: 'pointer', textAlign: 'left', color: palette.INK, fontFamily: SANS }}>
        <span>
          <span style={{ display: 'block', fontSize: 10.5, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: palette.BROWN, marginBottom: 3 }}>Own this mantra</span>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontFamily: SERIF, fontSize: 20, fontWeight: 500, lineHeight: 1.2 }}>Your mantra, in the length you choose</span>
            <span style={{ fontFamily: SANS, fontSize: 17, fontWeight: 700, fontVariantNumeric: 'lining-nums tabular-nums', color: palette.PURPLE_STRONG }}>{singlePrice()}</span>
          </span>
        </span>
        <ChevronRight size={20} aria-hidden="true" style={{ flexShrink: 0, color: palette.INK2, transform: panel || done ? 'rotate(90deg)' : 'none', transition: 'transform .25s ease' }} />
      </button>
      {(panel || done) && (
      <div id={`single-${m.slug}`} style={{ padding: '0 22px 22px' }}>
      <p style={{ fontSize: 14.5, lineHeight: 1.6, color: palette.INK2, margin: '0 0 14px' }}>
        <strong style={{ color: palette.INK }}>An mp3 to keep.</strong> After you pay, tell us the length on WhatsApp (10 minutes, an hour or more) and we send it. One length per purchase.
      </p>

      {done ? (
        <div role="status" style={{ padding: 16, borderRadius: 16, background: palette.BAND, color: palette.ON_BAND, fontSize: 14.5, lineHeight: 1.6 }}>
          <strong style={{ display: 'block', fontFamily: SERIF, fontSize: 20, fontWeight: 500 }}>Thank you. Your download has started.</strong>
          <a href={waLink(`Hi Soulful Mantra Studio, I bought ${m.name}. I would like a version that is ___ long.`)} target="_blank" rel="noopener noreferrer" onClick={() => t('MANTRA_SINGLE_LENGTH_WHATSAPP', m.slug)}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, margin: '12px 0', borderRadius: 999, background: palette.ON_BAND, color: palette.BAND, fontWeight: 800, textDecoration: 'none', padding: '0 16px', textAlign: 'center' }}>
            Choose your length on WhatsApp
          </a>
          {fileError
            ? <>It did not start. <button type="button" onClick={save} style={{ background: 'none', border: 'none', padding: 0, color: palette.ON_BAND, fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}>Try again</button>, or message us on WhatsApp.</>
            : <>Not there? <button type="button" onClick={save} style={{ background: 'none', border: 'none', padding: 0, color: palette.ON_BAND, fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}>Download again</button>.</>}
          {' '}A receipt goes to {done}. Sign in with this email in the Mind Gym app to find it again.
        </div>
      ) : !open ? (
        <button type="button" className="sms-btn" onClick={() => { setOpen(true); t('MANTRA_SINGLE_START', m.slug); }} style={btn(true)}>
          Buy and download · {singlePrice()}
        </button>
      ) : (
        <div>
          <div style={{ display: 'grid', gap: 10 }}>
            <label><span style={lab}>Your name</span><input style={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
            <label><span style={lab}>Email</span><input style={input} type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
            <label><span style={lab}>WhatsApp number (optional)</span><input style={input} type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" /></label>
          </div>
          <button type="button" onClick={pay} disabled={!ready || isProcessing} style={{ ...btn(ready), marginTop: 14, opacity: isProcessing ? 0.7 : 1 }}>
            {isProcessing ? 'Opening secure payment…' : `Pay ${singlePrice()} and download`}
          </button>
          <p style={{ textAlign: 'center', fontSize: 12, color: palette.INK2, margin: '8px 0 0' }}>UPI, cards, net banking and wallets, handled securely by Razorpay.</p>
          {ready && paypalAvailable !== false && (
            <>
              <p style={{ textAlign: 'center', fontSize: 12, color: palette.INK2, margin: '12px 0 8px' }}>or pay with</p>
              <div id={paypalDiv} />
            </>
          )}
          {!ready && <p style={{ textAlign: 'center', fontSize: 12, color: palette.INK2, margin: '10px 0 0' }}>Enter your name and email to continue.</p>}
        </div>
      )}
      <p style={{ margin: '14px 0 0', fontSize: 13, lineHeight: 1.55, color: palette.INK2 }}>
        Prefer to listen? The <a href={PASS_PATH} style={{ color: palette.PURPLE_STRONG, fontWeight: 700 }}>Mantra Pass</a> lets you listen to every mantra in the app for {passPrice()}. It is listening only, with no downloads.
        {' '}See our <a href="/policies#refund" style={{ color: palette.PURPLE_STRONG }}>refund policy</a>.
      </p>
      </div>
      )}
    </section>
  );
}

/** The Mantra Pass. Guest checkout: Razorpay (card, UPI, wallets) and PayPal. */
function PassCheckout({ palette, layout = 'summary' }: { palette: Palette; layout?: 'summary' | 'order' }) {
  const order = layout === 'order';
  const { checkOut, isProcessing } = useRazorpay();
  const { renderCheckout, isAvailable: paypalAvailable } = usePaypal();
  // 'summary' (hub, sales page) only links to the order page; the form lives on 'order'.
  const [open, setOpen] = useState(order);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const emailOk = email.includes('@') && !!email.split('@')[1]?.includes('.');
  const ready = name.trim().length > 0 && emailOk;

  const onPaid = (paidEmail: string) => {
    t('MANTRA_PASS_PAID', paidEmail);
    setOpen(false);
    setDone(paidEmail);
  };

  useEffect(() => {
    if (!open || !ready || !MANTRA_PASS_OPEN) return;
    const userId = getAuth().currentUser?.uid || 'guest_pending';
    const paidEmail = email.trim();
    const timer = setTimeout(() => {
      renderCheckout('mantra-paypal-container', userId, paidEmail, MANTRA_PASS_ID, MANTRA_CURRENCY, () => onPaid(paidEmail), phone.trim());
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ready, name, email, phone]);

  const pay = () => {
    if (!ready) return;
    const paidEmail = email.trim();
    const userId = getAuth().currentUser?.uid || 'guest_pending';
    t('MANTRA_PASS_PAY_CLICK');
    checkOut(userId, paidEmail, name.trim(), MANTRA_PASS_ID, MANTRA_CURRENCY, () => onPaid(paidEmail), phone.trim());
  };

  const input: React.CSSProperties = {
    width: '100%', minHeight: 48, borderRadius: 14, border: `1px solid ${palette.BORDER}`, background: palette.BG,
    color: palette.INK, fontFamily: SANS, fontSize: 16, padding: '10px 14px', boxSizing: 'border-box',
  };
  const label: React.CSSProperties = { display: 'block', fontSize: 14, fontWeight: 700, color: palette.INK2, marginBottom: 6 };
  const big = (on: boolean): React.CSSProperties => ({
    width: '100%', minHeight: 52, borderRadius: 999, border: 'none', fontFamily: SANS, fontSize: 16.5, fontWeight: 700,
    background: on ? palette.PURPLE_STRONG : palette.BORDER, color: on ? palette.ON_ACCENT : palette.INK2,
    cursor: on ? 'pointer' : 'not-allowed',
  });

  return (
    <div className={order ? 'sms-pass sms-pass-order' : 'sms-pass'} style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 24, alignItems: 'start' }}>
      <div style={{ background: palette.CARD, border: `1px solid ${palette.BORDER}`, borderRadius: 28, padding: 'clamp(22px, 4vw, 34px)' }}>
        {order && (
          <div style={{ marginBottom: 22, paddingBottom: 22, borderBottom: `1px solid ${palette.BORDER}` }}>
            <Art name="bowl" height={120} style={{ margin: '0 0 14px' }} />
            <h1 style={{ margin: '0 0 4px', fontFamily: SERIF, fontSize: 'clamp(30px, 4vw, 40px)', fontWeight: 500, lineHeight: 1.1 }}>Mantra Pass</h1>
            <p style={{ margin: '0 0 12px', fontSize: 14.5, color: palette.INK2 }}>By Soulful Mantra Studio</p>
            <p style={{ margin: '0 0 10px', fontSize: 16, lineHeight: 1.65, color: palette.INK2 }}>
              Our whole mantra library in one calm place, sorted by deity, by time of day and by festival.
              Pick what today asks for (a morning prayer, the evening lamp, a festival puja, rest) and let it play on a loop, while the mala counter keeps count for you.
            </p>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: palette.INK2 }}>
              One payment. No renewals. Every mantra we record later is added for you.
            </p>
          </div>
        )}
        <div style={{ borderRadius: 18, overflow: 'hidden', border: `1px solid ${palette.BORDER}`, margin: '0 0 18px', boxShadow: '0 8px 24px rgba(0,0,0,0.06)' }}>
          <img
            src="/marketing/mantras/altar-9-mantras.webp"
            alt="9 Sacred Mantras Golden Altar Tablet"
            width={1024}
            height={576}
            style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
            loading="lazy"
          />
        </div>
        <h3 style={{ margin: '0 0 14px', fontFamily: SERIF, fontSize: 28, fontWeight: 500 }}>What is inside</h3>
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 14 }}>
          {PASS_INCLUDES.map((line, i) => {
            const Icon = [Repeat, ListMusic, FileText, Sunrise, Bell, MessageCircle][i] || BookOpen;
            return (
              <li key={line} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 15.5, lineHeight: 1.55, color: palette.INK2 }}>
                <span style={{ flexShrink: 0, display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 12, background: palette.BAND, color: palette.ON_BAND }}>
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span style={{ paddingTop: 6 }}>{line}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div style={{ background: palette.CARD, border: `2px solid ${palette.PURPLE_STRONG}`, borderRadius: 28, padding: 'clamp(22px, 4vw, 30px)' }}>
        <span style={{ display: 'inline-block', background: palette.PURPLE_STRONG, color: palette.ON_ACCENT, borderRadius: 999,
          padding: '6px 16px', fontSize: 12, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Pay once</span>
        <p style={{ margin: '14px 0 2px', fontFamily: SANS, fontSize: 44, fontWeight: 700, lineHeight: 1.05, color: palette.INK }}>
          {passPrice()}
        </p>
        <p style={{ margin: '0 0 16px', fontSize: 15.5, lineHeight: 1.55, color: palette.INK2 }}>
          Pay once. No subscription.
        </p>

        {done ? (
          <div role="status" style={{ padding: '18px 18px', borderRadius: 18, background: palette.BAND, color: palette.ON_BAND, fontSize: 15.5, lineHeight: 1.6 }}>
            <strong style={{ display: 'block', fontFamily: SERIF, fontSize: 24, fontWeight: 500 }}>Thank you. Your pass is confirmed.</strong>
            Your access link is on its way to {done}, usually the same day and always within 24 hours.
            Not there? <a href={waLink('Hi, I bought the Mantra Pass and need my access link.')} style={{ color: palette.ON_BAND, fontWeight: 700 }}>Message us on WhatsApp</a>.
            <a href={PAGE} style={{ display: 'block', marginTop: 10, color: palette.ON_BAND, fontWeight: 700 }}>Back to the mantra library →</a>
          </div>
        ) : !open || !MANTRA_PASS_OPEN ? (
          MANTRA_PASS_OPEN ? (
            <a href={ORDER_PATH} onClick={() => t('MANTRA_PASS_START')} className="sms-btn"
              style={{ ...big(true), display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxSizing: 'border-box' }}>
              Get the Mantra Pass — {passPrice()}
            </a>
          ) : (
            <button type="button" disabled style={big(false)}>Opening soon</button>
          )
        ) : (
          <div ref={formRef}>
            <h2 style={{ margin: '0 0 4px', fontFamily: SERIF, fontSize: 24, fontWeight: 500 }}>Your details</h2>
            <p style={{ margin: '0 0 14px', fontSize: 14.5, color: palette.INK2 }}>We send your access link to this email address.</p>
            <div style={{ display: 'grid', gap: 12 }}>
              <label><span style={label}>Your name</span>
                <input style={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
              <label><span style={label}>Email (your access link is sent here)</span>
                <input style={input} type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
              <label><span style={label}>WhatsApp number (optional)</span>
                <input style={input} type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" /></label>
            </div>
            <dl style={{ margin: '18px 0 0', padding: '14px 16px', borderRadius: 16, border: `1px dashed ${palette.BORDER}`, display: 'grid',
              gridTemplateColumns: '1fr auto', gap: '8px 12px', fontSize: 15, color: palette.INK2 }}>
              <dt>Mantra Pass</dt>
              <dd style={{ margin: 0 }}>{passPrice()}</dd>
              <dt style={{ fontWeight: 700, color: palette.INK, paddingTop: 8, borderTop: `1px solid ${palette.BORDER}` }}>Amount to pay</dt>
              <dd style={{ margin: 0, fontWeight: 700, color: palette.INK, paddingTop: 8, borderTop: `1px solid ${palette.BORDER}` }}>{passPrice()}</dd>
            </dl>
            <button type="button" onClick={pay} disabled={!ready || isProcessing} style={{ ...big(ready), marginTop: 16, opacity: isProcessing ? 0.7 : 1 }}>
              {isProcessing ? 'Opening secure payment…' : `Proceed to pay ${passPrice()}`}
            </button>
            <p style={{ textAlign: 'center', fontSize: 13.5, color: palette.INK2, margin: '10px 0 0' }}>UPI, cards, net banking and wallets, handled securely by Razorpay.</p>
            {ready && paypalAvailable !== false && (
              <>
                <p style={{ textAlign: 'center', fontSize: 13.5, color: palette.INK2, margin: '14px 0 8px' }}>or pay with</p>
                <div id="mantra-paypal-container" />
              </>
            )}
            {!ready && (
              <p style={{ textAlign: 'center', fontSize: 13.5, color: palette.INK2, margin: '12px 0 0' }}>Enter your name and email to continue.</p>
            )}
          </div>
        )}

        <p style={{ display: 'flex', gap: 8, alignItems: 'flex-start', margin: '16px 0 0', fontSize: 13, lineHeight: 1.55, color: palette.INK2 }}>
          <ShieldCheck size={17} color={palette.PURPLE_STRONG} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>Full refund within {MANTRA_PASS_REFUND_DAYS} days if it is not right for you. See our{' '}
            <a href="/policies#refund" style={{ color: palette.PURPLE_STRONG }}>terms and refund policy</a>.</span>
        </p>
      </div>
    </div>
  );
}

/** Shared band that points every page at the one paid product. */
function PassBand({ palette, href }: { palette: Palette; href: string }) {
  return (
    <section style={{ background: palette.BAND, color: palette.ON_BAND, padding: 'clamp(36px, 6vw, 56px) clamp(16px, 5vw, 96px)' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ flex: '1 1 420px' }}>
          <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase', color: palette.ON_BAND_ACCENT }}>Mantra Pass</span>
          <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(26px, 3.6vw, 38px)', fontWeight: 400, lineHeight: 1.15, margin: '8px 0' }}>
            Every mantra, and the tools to practise it.
          </h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: palette.ON_BAND_SOFT }}>
            A mala counter, a sankalp tracker, puja sequences, a sleep timer, and loop and playlists for every mantra. {passPrice()} once, new mantras included.
          </p>
        </div>
        <a href={href} onClick={() => t('MANTRA_BAND_CTA')} className="sms-btn" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 50, padding: '0 28px',
          borderRadius: 999, background: palette.ON_BAND, color: '#FFFFFF', fontFamily: SANS, fontSize: 15, fontWeight: 700, textDecoration: 'none' }}>
          See the Mantra Pass →
        </a>
      </div>
    </section>
  );
}

const sec: React.CSSProperties = { padding: 'clamp(44px, 7vw, 76px) clamp(16px, 5vw, 96px)', scrollMarginTop: 96 };
const wrap: React.CSSProperties = { maxWidth: 1140, margin: '0 auto' };

function PageStyles({ palette }: { palette: Palette }) {
  return (
    <style>{`
      .sms-card { transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
      .sms-card:hover, .sms-card:focus-visible { transform: translateY(-3px); border-color: ${palette.PURPLE_STRONG} !important;
        box-shadow: ${palette.isDark ? '0 14px 34px rgba(0,0,0,.5)' : '0 14px 34px rgba(60,40,30,.12)'}; }
      .sms-btn { transition: transform .2s ease, opacity .2s ease; }
      .sms-btn:hover { transform: translateY(-1px); opacity: .92; }
      .sms-flips { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 250px)); gap: 16px; justify-content: start; }
      @media (max-width: 640px) {
        .sms-rail { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 12px; margin: 0 -16px; padding: 2px 16px 8px; scrollbar-width: none; }
        .sms-rail::-webkit-scrollbar { display: none; }
        .sms-rail .sms-flip { flex: 0 0 220px; scroll-snap-align: start; }
      }
      .sms-track { display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x proximity; padding: 4px 2px 14px; -webkit-overflow-scrolling: touch;
        scrollbar-width: thin; scrollbar-color: #A798A5 ${palette.isDark ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.08)'}; }
      .sms-track::-webkit-scrollbar { height: 8px; }
      .sms-track::-webkit-scrollbar-track { background: ${palette.isDark ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.08)'}; border-radius: 999px; }
      .sms-track::-webkit-scrollbar-thumb { background: #A798A5; border-radius: 999px; }
      .sms-track::-webkit-scrollbar-thumb:hover { background: #857583; }
      .sms-track .sms-flip { flex: 0 0 min(72vw, 236px); scroll-snap-align: start; }
      .sms-arrow { display: none; }
      @media (hover: hover) and (min-width: 768px) { .sms-arrow { display: grid; } }
      .sms-flip { position: relative; aspect-ratio: 1 / 1; perspective: 1200px; }
      .sms-flip-inner { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform .6s cubic-bezier(.2,.7,.2,1); }
      .sms-flip[data-flipped="true"] .sms-flip-inner { transform: rotateY(180deg); }
      .sms-face { position: absolute; inset: 0; border-radius: 22px; overflow: hidden; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
      .sms-face-back { transform: rotateY(180deg); }
      .sms-flip:hover .sms-flip-inner { box-shadow: 0 14px 34px ${palette.isDark ? 'rgba(0,0,0,.5)' : 'rgba(60,40,30,.14)'}; border-radius: 22px; }
      @media (prefers-reduced-motion: reduce) { .sms-flip-inner { transition: none; } }
      .sms-scroll { display: flex; gap: 8px; overflow-x: auto; padding: 2px 2px 6px; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
      .sms-scroll::-webkit-scrollbar { display: none; }
      .sms-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; }
      .sms-chip { min-height: 40px; padding: 0 16px; border-radius: 999px; cursor: pointer; font-family: ${SANS}; font-size: 13.5px; font-weight: 700; white-space: nowrap; }
      .sms-chips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
      .sms-ticker { display: inline-flex; white-space: nowrap; animation: sms-ticker 38s linear infinite; }
      @keyframes sms-ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      @keyframes sms-eq { from { height: 4px; } to { height: 16px; } }
      @media (prefers-reduced-motion: reduce) { .sms-ticker { animation: none; } }
      @media (max-width: 860px) {
        .sms-pass, .sms-detail, .sms-listen, .sms-sales-hero { grid-template-columns: 1fr !important; }
        .sms-pass-order > :nth-child(2) { order: -1; }
        .sms-listen { text-align: center; }
        .sms-listen img { margin-left: auto; margin-right: auto; }
        .sms-chips { flex-wrap: nowrap; justify-content: flex-start; overflow-x: auto; padding-bottom: 6px; -webkit-overflow-scrolling: touch; }
      }
      @media (max-width: 640px) {
        .sms-hero h1 { font-size: 30px !important; line-height: 1.15 !important; }
        .sms-sales-hero h1 { font-size: 30px !important; line-height: 1.15 !important; }
        .sms-sales-hero p { font-size: 16px !important; line-height: 1.65 !important; }
        .sms-chip { font-size: 14px !important; min-height: 44px !important; }
        .sms-btn { font-size: 15.5px !important; min-height: 50px !important; width: 100% !important; }
        .sms-ticker span { font-size: 13.5px !important; }
        .sms-card h3 { font-size: 22px !important; }
        .sms-card p { font-size: 15.5px !important; line-height: 1.6 !important; }
        .sms-face-back span { font-size: 14px !important; }
        .sms-pass h1 { font-size: 28px !important; }
        .sms-pass p { font-size: 15.5px !important; line-height: 1.6 !important; }
      }
      @media (prefers-reduced-motion: reduce) { .sms-card, .sms-btn { transition: none; } .sms-card:hover, .sms-btn:hover { transform: none; } }
    `}</style>
  );
}


/** Footer for the meditation music pages: Soulful Meditation Studio's brand, the shared studio columns. */
function MusicFooter({ palette }: { palette: Palette }) {
  return (
    <SiteFooter
      palette={palette}
      brand={MEDITATION_BRAND}
      youtubeUrl={studio('meditation').subscribe}
      socialLabels={['YouTube', 'WhatsApp']}
      description="Quiet meditation music for calm, sleep and deep practice. Part of the Soulful studios."
      cols={studioCols()}
    />
  );
}

/** Footer for every mantra page: Soulful Mantra Studio's own, with a way across
 *  to the sister vertical, Soulful Mind Studio (the main skrmblissai.in site). */
function MantraFooter({ palette }: { palette: Palette }) {
  return (
    <SiteFooter
      palette={palette}
      brand={MANTRA_BRAND}
      youtubeUrl={MANTRA_SUBSCRIBE_URL}
      socialLabels={['YouTube', 'WhatsApp']}
      whatsappUrl={MANTRA_WHATSAPP_GROUP}
      description="Soft, unhurried mantra recordings with the Sanskrit text and its meaning in plain words. Part of the Soulful studios."
      cols={studioCols()}
    />
  );
}

const MEDITATION_BRAND = {
  name: 'Soulful Meditation Studio',
  tagline: 'Where stillness awakens awareness',
  logoLight: '/SoulfulStudios/Meditation/emblem.webp',
  logoDark: '/SoulfulStudios/Meditation/emblem.webp',
  href: '/meditation-music',
};

/** Every main offering, so each studio's pages link to all the others. */
const OFFERINGS_MENU: NavLink = {
  label: 'Our offerings',
  subItems: [
    { label: 'Home: Soulful Mind Studio', sub: 'The main site', href: '/' },
    { label: 'Mind Gym app', sub: 'Practice, journal, courses, mantras and music', href: '/aboutmindgym' },
    { label: 'Feelings & Emotions course', sub: 'A guided course by Sim Katyal', href: '/feelingsandemotioncourse' },
    { label: 'Kids Mind Gym', sub: 'Feelings, stories and games, ages 3 to 12', href: '/tiny-kids-transformations' },
    { label: 'Mantras', sub: 'Sacred Indian mantras, with meaning', href: '/mantras' },
    { label: 'Meditation Music', sub: 'Calm, sleep and deep practice', href: '/meditation-music' },
  ],
};

function Header({ palette, toggle, home, studio = 'mantra' }: { palette: Palette; toggle: () => void; home: boolean; studio?: 'mantra' | 'meditation' }) {
  const base = home ? '' : PAGE;
  if (studio === 'meditation') {
    return (
      <SiteHeader
        palette={palette}
        onToggleTheme={toggle}
        brand={MEDITATION_BRAND}
        links={[
          { label: 'Music', href: '/meditation-music#library' },
          { label: 'Questions', href: '/meditation-music/lifetime-pass#faq', secondary: true },
          OFFERINGS_MENU,
        ]}
        cta={{ label: 'Meditation Music Pass →', href: MUSIC_PASS_PATH, onClick: () => t('MUSIC_HEADER_CTA') }}
      />
    );
  }
  return (
    <SiteHeader
      palette={palette}
      onToggleTheme={toggle}
      brand={MANTRA_BRAND}
      links={[
        { label: 'Mantra Library', href: `${base}#library` },
        { label: 'How to begin', href: `${base}#begin`, secondary: true },
        { label: 'Questions', href: `${base}#faq`, secondary: true },
        OFFERINGS_MENU,
      ]}
      cta={{ label: 'Mantra Pass →', href: PASS_PATH, onClick: () => t('MANTRA_HEADER_CTA') }}
    />
  );
}

// ── /mantras ─────────────────────────────────────────────────────────────────
function MantraHub() {
  const { palette, toggle } = useSiteTheme();
  const [deity, setDeity] = useState<string | null>(null);
  const [moment, setMoment] = useState<Moment | null>(null);
  const [query, setQuery] = useState('');

  usePageSeo({
    title: 'Mantra Library: Lyrics, Meaning & Chants | Soulful Mantra Studio',
    description:
      `Read and chant Sanskrit mantras with Devanagari text, transliteration, plain-English meaning and a soft studio recording. Ganesha, Lakshmi, Kubera, Surya, Dhanvantari and Tulsi mantras for morning, evening and festival puja.`,
    url: MANTRA_BASE_URL,
    image: MANTRAS[0]?.videos?.[0] ? thumb(MANTRAS[0].videos[0].id) : '/marketing/mantras/emblem-sunburst.webp',
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Soulful Mantra Studio: Mantra Library', url: MANTRA_BASE_URL,
        publisher: { '@type': 'Organization', name: 'Soulful Mantra Studio', url: 'https://www.skrmblissai.in/mantras' },
        hasPart: MANTRAS.map((m) => ({ '@type': 'CreativeWork', name: m.name, url: `${MANTRA_BASE_URL}/${m.slug}` })),
      },
      {
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: MANTRA_FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  });

  useEffect(() => { t('PAGE_VISIT_MANTRAS'); }, []);

  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () => MANTRAS.filter((m) => (!deity || m.deity === deity) && (!moment || m.moments.includes(moment))
      && (!q || [m.name, m.deity, m.blurb, ...m.occasions, ...m.transliteration, ...m.devanagari].join(' ').toLowerCase().includes(q))),
    [deity, moment, q],
  );
  // With no filter or search, the list is grouped by deity so it is easy to scan.
  const grouped = !deity && !moment && !q;
  // The default view: one short row per moment, swiped sideways, so the page stays short.
  const rails = useMemo(() => {
    const byMoment = (id: Moment) => shown.filter((m) => m.moments.includes(id));
    const navratri = shown.filter((m) => m.occasions.some((o) => /navratri/i.test(o)));
    const rows = [
      ...MOMENTS.filter((mo) => mo.id === 'morning' || mo.id === 'evening' || mo.id === 'sleep').map((mo) => ({ id: mo.id, title: mo.label, blurb: mo.blurb, list: byMoment(mo.id) })),
      { id: 'navratri', title: 'Navratri', blurb: 'The nine forms of the Goddess, day by day', list: navratri },
      // Navratri has its own row, so it is not repeated under Festival puja.
      ...MOMENTS.filter((mo) => mo.id === 'festival' || mo.id === 'allday').map((mo) => ({ id: mo.id, title: mo.label, blurb: mo.blurb,
        list: byMoment(mo.id).filter((m) => mo.id !== 'festival' || !navratri.includes(m)) })),
    ];
    return rows.filter((rw) => rw.list.length > 0);
  }, [shown]);
  const deityCount = (d: string) => MANTRAS.filter((m) => m.deity === d).length;

  const chip = (on: boolean): React.CSSProperties => ({
    background: on ? palette.PURPLE_STRONG : palette.CARD, color: on ? palette.ON_ACCENT : palette.INK2,
    border: `1px solid ${on ? palette.PURPLE_STRONG : palette.BORDER}`,
  });
  const box: React.CSSProperties = { background: palette.CARD, border: `1px solid ${palette.BORDER}`, borderRadius: 24 };

  return (
    <div className="min-h-screen w-full antialiased" style={{ fontFamily: SANS, background: palette.BG, color: palette.INK, overflowX: 'hidden' }}>
      <PageStyles palette={palette} />
      <Header palette={palette} toggle={toggle} home />

      {/* Hero */}
      {/* Full-width brand film on top. Silent; muted + playsInline so phones autoplay it. */}
      {/* Whole 16:9 frame, watermark-free and crisp. */}
      <div style={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden', background: '#0B0907', borderBottom: `1px solid ${palette.BORDER}` }}>
        <video src={BRAND_VIDEO} autoPlay muted loop playsInline preload="auto"
          aria-label="Soulful Mantra Studio: Sacred sound and stillness"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        {/* The video generator leaves a small sparkle mark in the lower right corner. This
            softly blurs just that spot (a feathered circle) so it no longer shows. */}
        <span aria-hidden="true" style={{ position: 'absolute', left: '88.2%', top: '78.6%', width: '6.8%', aspectRatio: '1 / 1.1', pointerEvents: 'none',
          backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)',
          maskImage: 'radial-gradient(circle, #000 52%, transparent 72%)', WebkitMaskImage: 'radial-gradient(circle, #000 52%, transparent 72%)' }} />
      </div>

      <header style={{ ...sec, paddingTop: 'clamp(32px, 5vw, 56px)', textAlign: 'center' }}>
        <div className="sms-hero" style={{ maxWidth: 780, margin: '0 auto' }}>
        <div>
          <span style={{ display: 'inline-block', padding: '7px 14px', borderRadius: 999, border: `1px solid ${palette.BORDER}`,
            fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: palette.BROWN, marginBottom: 18 }}>
            Soulful Mantra Studio
          </span>
          <h1 style={{ fontFamily: SERIF, fontSize: 'clamp(28px, 5.5vw, 64px)', fontWeight: 400, lineHeight: 1.12, letterSpacing: '-0.02em', margin: '0 0 16px', wordBreak: 'break-word' }}>
            Know what you chant. <span style={{ color: palette.BROWN, display: 'inline-block' }}>Chant it every day.</span>
          </h1>
          <p style={{ fontSize: 17.5, lineHeight: 1.7, color: palette.INK2, margin: '0 auto 24px', maxWidth: 620 }}>
            Soft, unhurried mantra recordings with the Sanskrit text, how to say it and what it means, in plain words.
            Free to read and listen. A library that keeps growing.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <Btn palette={palette} href="#library" label="Browse the library" event="MANTRA_HERO_BROWSE" />
            <Btn palette={palette} href="#pass" label={`Mantra Pass · ${passPrice()}`} event="MANTRA_HERO_PASS" ghost />
          </div>
          <a href={MANTRA_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" onClick={() => t('MANTRA_HERO_YOUTUBE')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginTop: 18, minHeight: 32, fontSize: 13.5, fontWeight: 600, color: palette.INK2 }}>
            <Youtube size={17} aria-hidden="true" /> Listen free on @SoulfulMantraStudio
          </a>
        </div>
        </div>
      </header>

      {/* Library */}
      <section id="library" style={{ ...sec, paddingTop: 0 }}>
        <div style={wrap}>
          <SectionTitle palette={palette} art="emblem" artHeight={96} kicker="Mantra Library" title="Find a mantra for this moment"
            sub="Search, or pick a time of day or a deity. Every page has the text and the meaning." />

          <div style={{ position: 'relative', maxWidth: 560, margin: '0 auto 18px' }}>
            <Search size={18} aria-hidden="true" style={{ position: 'absolute', left: 18, top: 15, color: palette.INK2 }} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search mantras"
              placeholder="Search by name, deity or festival, e.g. Navratri, Ganesha"
              style={{ width: '100%', height: 48, borderRadius: 999, padding: '0 20px 0 46px', fontFamily: SANS, fontSize: 15,
                background: palette.CARD, color: palette.INK, border: `1px solid ${palette.BORDER}`, outline: 'none' }} />
          </div>

          <div role="group" aria-label="Filter by moment" className="sms-scroll" style={{ marginBottom: 8 }}>
            <button type="button" className="sms-chip" aria-pressed={!moment} style={chip(!moment)} onClick={() => setMoment(null)}>Any time</button>
            {MOMENTS.map((mo) => (
              <button key={mo.id} type="button" className="sms-chip" title={mo.blurb} aria-pressed={moment === mo.id} style={chip(moment === mo.id)}
                onClick={() => { setMoment(moment === mo.id ? null : mo.id); t('MANTRA_FILTER_MOMENT', mo.id); }}>{mo.label}</button>
            ))}
          </div>
          <div role="group" aria-label="Filter by deity" className="sms-scroll" style={{ marginBottom: 26 }}>
            <button type="button" className="sms-chip" aria-pressed={!deity} style={chip(!deity)} onClick={() => setDeity(null)}>All deities</button>
            {DEITIES.map((d) => (
              <button key={d} type="button" className="sms-chip" aria-pressed={deity === d} style={chip(deity === d)}
                onClick={() => { setDeity(deity === d ? null : d); t('MANTRA_FILTER_DEITY', d); }}>{d} <span style={{ opacity: 0.6, marginLeft: 4 }}>{deityCount(d)}</span></button>
            ))}
          </div>

          {shown.length > 0 && grouped ? (
            <div>
              {rails.map((rl) => <Rail key={rl.id} palette={palette} title={rl.title} blurb={rl.blurb} list={rl.list} />)}
            </div>
          ) : shown.length > 0 ? (
            <>
              <p style={{ margin: '0 0 16px', fontSize: 14, color: palette.INK2 }} role="status">{shown.length} mantra{shown.length === 1 ? '' : 's'}</p>
              <div className="sms-flips">{shown.map((m) => <FlipCard key={m.slug} palette={palette} m={m} />)}</div>
            </>
          ) : (
            <div style={{ ...box, padding: '28px 24px', textAlign: 'center', maxWidth: 560, margin: '0 auto' }}>
              <p style={{ margin: '0 0 14px', fontSize: 15, lineHeight: 1.6, color: palette.INK2 }}>
                We have not recorded a mantra for this combination yet. Tell us which one you would like and we will add it to the list.
              </p>
              <Btn palette={palette} href={waLink('Hi Soulful Mantra Studio, please record this mantra: ')} label="Request a mantra" event="MANTRA_REQUEST_EMPTY" external />
            </div>
          )}
        </div>
      </section>

      {/* Listen free — YouTube */}
      <section style={{ ...sec, paddingTop: 0 }}>
        <div className="sms-listen" style={{ ...box, ...wrap, maxWidth: 1000, padding: 'clamp(22px, 4vw, 36px)', display: 'grid',
          gridTemplateColumns: '0.9fr 1.1fr', gap: 'clamp(20px, 4vw, 44px)', alignItems: 'center' }}>
          <Art name="lockup" height={230} style={{ margin: '0 auto' }} />
          <div>
            <Kicker palette={palette}>Listen free</Kicker>
            <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(26px, 3.6vw, 36px)', fontWeight: 400, lineHeight: 1.15, margin: '0 0 8px' }}>
              Every chant is on our YouTube channel
            </h2>
            <p style={{ margin: '0 0 14px', fontSize: 15, lineHeight: 1.65, color: palette.INK2 }}>
              Long, soft recordings for morning, the evening lamp, festival puja and sleep. Subscribe and the next mantra reaches you the day it is released.
            </p>
            <a href={MANTRA_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" className="sms-btn" onClick={() => t('MANTRA_SUBSCRIBE_BADGE')}
              aria-label="Subscribe to Soulful Mantra Studio on YouTube" style={{ display: 'inline-block' }}>
              <img src={palette.isDark ? ART.subscribeDark.src : ART.subscribeLight.src} alt="Subscribe to Soulful Mantra Studio on YouTube" width={ART.subscribe.w} height={ART.subscribe.h} loading="lazy" decoding="async"
                style={{ display: 'block', width: 'min(100%, 340px)', height: 'auto' }} />
            </a>
          </div>
        </div>
      </section>

      {/* How to begin */}
      <section id="begin" style={{ ...sec, background: palette.BG2 }}>
        <div style={wrap}>
          <SectionTitle palette={palette} art="namaste" artHeight={110} kicker="How to begin" title="One mantra, one time of day, 21 days"
            sub="You do not need initiation, a mala or perfect pronunciation to start." />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
            {[
              { n: '1', h: 'Choose one', b: 'Pick a single short mantra that fits your day. Read its meaning first, so the words are not just sound.' },
              { n: '2', h: 'Fix the time', b: 'Morning after a bath, or evening beside the lamp. The same time each day matters more than how long you sit.' },
              { n: '3', h: 'Listen, then join in', b: 'Play our recording and listen for a few days. Start chanting along when it feels natural. Aim for one mala of 108, or simply five minutes.' },
            ].map((s) => (
              <div key={s.n} style={{ ...box, padding: '22px 22px' }}>
                <span style={{ display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: '50%', background: palette.BAND, color: palette.ON_BAND,
                  fontFamily: SERIF, fontSize: 20, fontWeight: 600, marginBottom: 12 }}>{s.n}</span>
                <h3 style={{ margin: '0 0 6px', fontFamily: SERIF, fontSize: 24, fontWeight: 500 }}>{s.h}</h3>
                <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: palette.INK2 }}>{s.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mantra Pass */}
      <section id="pass" style={sec}>
        <SectionTitle palette={palette} art="bowl" artHeight={130} kicker="Mantra Pass" title="Take the whole library with you"
          sub="For daily practice without interruption: a mala counter, a sankalp tracker, puja sequences, a sleep timer, and every mantra on a loop or in playlists." />
        <PassCheckout palette={palette} />
        <p style={{ textAlign: 'center', margin: '18px 0 0' }}>
          <a href={PASS_PATH} onClick={() => t('MANTRA_PASS_LEARN_MORE')} style={{ display: 'inline-block', padding: '8px 4px', fontSize: 14.5, fontWeight: 700, color: palette.PURPLE_STRONG }}>
            See everything about the Mantra Pass →
          </a>
        </p>
      </section>

      {/* Gita — coming soon */}
      <section id="gita" style={{ ...sec, background: palette.BG2 }}>
        <div style={{ ...box, ...wrap, maxWidth: 820, padding: 'clamp(24px, 5vw, 40px)', textAlign: 'center' }}>
          <Art name="emblem" height={92} style={{ margin: '0 auto 16px' }} />
          <span style={{ display: 'inline-block', background: palette.BAND, color: palette.ON_BAND, borderRadius: 999, padding: '5px 14px',
            fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 14 }}>Coming soon</span>
          <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 400, lineHeight: 1.15, margin: '0 0 10px' }}>The Bhagavad Gita, one verse at a time</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.7, color: palette.INK2, margin: '0 auto 20px', maxWidth: 560 }}>
            We are preparing the Gita the same way as our mantras: the verse sung softly, the Sanskrit, and the meaning in plain words.
            It is not ready yet. Leave us a message and we will tell you the day it opens.
          </p>
          <Btn palette={palette} href={waLink('Hi Soulful Mantra Studio, please tell me when the Gita section opens.')}
            label={<><Bell size={17} aria-hidden="true" /> Notify me on WhatsApp</>} event="MANTRA_GITA_NOTIFY" external />
        </div>
      </section>

      {/* Request a mantra */}
      <section style={sec}>
        <div style={{ ...wrap, maxWidth: 900, display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'center' }}>
          <Art name="namaste" height={150} />
          <div style={{ flex: '1 1 340px' }}>
            <Kicker palette={palette}>A small studio that listens</Kicker>
            <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(26px, 3.6vw, 36px)', fontWeight: 400, lineHeight: 1.15, margin: '0 0 8px' }}>Which mantra should we record next?</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: palette.INK2 }}>
              Tell us the mantra your family chants, or the one you have always wanted to understand. We read every message ourselves.
            </p>
          </div>
          <Btn palette={palette} href={waLink('Hi Soulful Mantra Studio, please record this mantra: ')}
            label={<><MessageCircle size={17} aria-hidden="true" /> Request a mantra</>} event="MANTRA_REQUEST" external />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ ...sec, background: palette.BG2 }}>
        <SectionTitle palette={palette} art="bowl" artHeight={96} kicker="Questions" title="Before you begin" />
        <div style={{ maxWidth: 780, margin: '0 auto', display: 'grid', gap: 10 }}>
          {MANTRA_FAQ.map((f) => (
            <details key={f.q} style={{ ...box, borderRadius: 18, padding: '4px 22px' }}>
              <summary style={{ cursor: 'pointer', padding: '14px 0', fontFamily: SANS, fontSize: 15.5, fontWeight: 700, color: palette.INK }}>{f.q}</summary>
              <p style={{ margin: '0 0 16px', fontSize: 14.5, lineHeight: 1.7, color: palette.INK2 }}>{f.a}</p>
            </details>
          ))}
        </div>
        <p style={{ maxWidth: 780, margin: '22px auto 0', textAlign: 'center', fontSize: 12.5, lineHeight: 1.6, color: palette.INK2 }}>
          Mantra chanting is a devotional and contemplative practice. It is not medical advice or treatment.
        </p>
      </section>

      <MantraFooter palette={palette} />
    </div>
  );
}

// ── /mantras/<slug> ──────────────────────────────────────────────────────────
function MantraDetail({ m }: { m: Mantra }) {
  const { palette, toggle } = useSiteTheme();
  const [play, setPlay] = useState(false);
  const url = `${MANTRA_BASE_URL}/${m.slug}`;
  const main = m.videos && m.videos.length > 0 ? m.videos[0] : null;
  const coverImg = main ? thumb(main.id) : (m.cover || '/marketing/mantras/emblem-sunburst.webp');
  const others = MANTRAS.filter((o) => o.slug !== m.slug && (o.deity === m.deity || o.moments.some((x) => m.moments.includes(x)))).slice(0, 3);

  usePageSeo({
    title: `${m.name}: Lyrics, Meaning & How to Chant | Soulful Mantra Studio`,
    description: `${m.name} in Devanagari with transliteration, word meanings and when to chant it. ${m.blurb} Listen to our soft studio recording.`,
    url,
    image: coverImg,
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'Article', headline: `${m.name}: lyrics, meaning and how to chant`, url, image: coverImg,
        inLanguage: ['en', 'sa'], about: m.deity,
        publisher: { '@type': 'Organization', name: 'Soulful Mantra Studio', url: 'https://www.skrmblissai.in/mantras' },
      },
      {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Mantra Library', item: MANTRA_BASE_URL },
          { '@type': 'ListItem', position: 2, name: m.name, item: url },
        ],
      },
    ],
  });

  useEffect(() => { t('PAGE_VISIT_MANTRA', m.slug); }, [m.slug]);

  const box: React.CSSProperties = { background: palette.CARD, border: `1px solid ${palette.BORDER}`, borderRadius: 24, padding: 'clamp(20px, 4vw, 30px)' };
  const h2: React.CSSProperties = { fontFamily: SERIF, fontSize: 28, fontWeight: 500, margin: '0 0 12px', color: palette.INK };

  return (
    <div className="min-h-screen w-full antialiased" style={{ fontFamily: SANS, background: palette.BG, color: palette.INK, overflowX: 'hidden' }}>
      <PageStyles palette={palette} />
      <Header palette={palette} toggle={toggle} home={false} />

      <main style={{ ...sec, paddingTop: 'clamp(28px, 4vw, 44px)' }}>
        <div style={wrap}>
          <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: palette.INK2, marginBottom: 18 }}>
            <a href={PAGE} style={{ color: palette.PURPLE_STRONG, fontWeight: 600, display: 'inline-block', padding: '6px 0' }}>Mantra Library</a>
            <span aria-hidden="true"> / </span>{m.name}
          </nav>

          <Kicker palette={palette}>{m.deity} · {m.occasions.join(' · ')}</Kicker>
          <h1 style={{ fontFamily: SERIF, fontSize: 'clamp(34px, 5vw, 54px)', fontWeight: 400, lineHeight: 1.1, margin: '0 0 10px' }}>{m.name}</h1>
          <p style={{ fontSize: 17, lineHeight: 1.65, color: palette.INK2, margin: '0 0 26px', maxWidth: 680 }}>{m.blurb}</p>

          <div className="sms-detail" style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 24, alignItems: 'start' }}>
            <div style={{ display: 'grid', gap: 20 }}>
              <section style={box} aria-labelledby="mantra-text">
                <h2 id="mantra-text" style={h2}>The mantra</h2>
                <p lang="sa" style={{ fontFamily: DEVA, fontSize: 'clamp(20px, 2.6vw, 26px)', lineHeight: 1.8, margin: '0 0 14px', color: palette.INK }}>
                  {m.devanagari.map((l) => <span key={l} style={{ display: 'block' }}>{l}</span>)}
                </p>
                <p style={{ fontFamily: SERIF, fontSize: 20, fontStyle: 'italic', lineHeight: 1.6, margin: 0, color: palette.INK2 }}>
                  {m.transliteration.map((l) => <span key={l} style={{ display: 'block' }}>{l}</span>)}
                </p>
              </section>

              <section style={box} aria-labelledby="mantra-meaning">
                <h2 id="mantra-meaning" style={h2}>What it means</h2>
                <p style={{ fontSize: 16, lineHeight: 1.75, margin: '0 0 16px', color: palette.INK }}>{m.meaning}</p>
                <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', fontSize: 14.5, lineHeight: 1.5 }}>
                  {m.words.map(([w, g]) => (
                    <div key={w} style={{ display: 'contents' }}>
                      <dt style={{ fontFamily: SERIF, fontSize: 17, fontStyle: 'italic', fontWeight: 600, color: palette.BROWN }}>{w}</dt>
                      <dd style={{ margin: 0, color: palette.INK2 }}>{g}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section style={box} aria-labelledby="mantra-when">
                <h2 id="mantra-when" style={h2}>When and how to chant</h2>
                <p style={{ fontSize: 15.5, lineHeight: 1.75, margin: 0, color: palette.INK2 }}>{m.when}</p>
              </section>
            </div>

            <aside style={{ display: 'grid', gap: 20 }}>
              <MantraSample palette={palette} m={m} />

              {main && (
                <section style={{ ...box, padding: 14 }} aria-label="Listen on YouTube">
                  <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: 16, overflow: 'hidden', background: '#000' }}>
                    {play ? (
                      <iframe title={`${m.name} — Soulful Mantra Studio`} src={`https://www.youtube.com/embed/${main.id}?autoplay=1&rel=0`}
                        allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
                    ) : (
                      <button type="button" onClick={() => { setPlay(true); t('MANTRA_PLAY', m.slug); }} aria-label={`Play ${m.name}`}
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', padding: 0, border: 0, cursor: 'pointer', background: 'none' }}>
                        <img src={thumb(main.id)} alt="" width={480} height={360} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(0,0,0,0.22)' }}>
                          <span style={{ display: 'grid', placeItems: 'center', width: 68, height: 68, borderRadius: '50%', background: 'rgba(255,255,255,0.94)', color: '#241E24' }}>
                            <Play size={28} fill="currentColor" aria-hidden="true" style={{ marginLeft: 4 }} />
                          </span>
                        </span>
                      </button>
                    )}
                  </div>
                  <ul style={{ listStyle: 'none', margin: '12px 6px 4px', padding: 0, display: 'grid', gap: 2 }}>
                    {m.videos?.map((v) => (
                      <li key={v.id}>
                        <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" onClick={() => t('MANTRA_YOUTUBE', v.id)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 36, fontSize: 14, fontWeight: 600, color: palette.PURPLE_STRONG, textDecoration: 'none' }}>
                          <Youtube size={17} aria-hidden="true" /> {v.label} on YouTube
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {soldSingly(m.slug) && <SingleMantraBuy palette={palette} m={m} />}

              <section style={{ ...box, borderColor: palette.PURPLE_STRONG }} aria-label="Mantra Pass">
                <Art name="bowl" height={110} style={{ margin: '0 0 14px' }} />
                <Kicker palette={palette}>Mantra Pass</Kicker>
                <h2 style={{ ...h2, fontSize: 24, marginBottom: 8 }}>Practise with this chant, every day</h2>
                <p style={{ fontSize: 14.5, lineHeight: 1.65, color: palette.INK2, margin: '0 0 16px' }}>
                  Every mantra in the library with a mala counter, a 21 or 40 day sankalp tracker, puja sequences for the festivals, a sleep timer and lock-screen controls. {passPrice()} once. New mantras included.
                </p>
                <Btn palette={palette} href={PASS_PATH} label="See the Mantra Pass" event="MANTRA_DETAIL_PASS" />
              </section>
            </aside>
          </div>

          {others.length > 0 && (
            <section style={{ marginTop: 'clamp(36px, 6vw, 60px)' }} aria-labelledby="more-mantras">
              <h2 id="more-mantras" style={{ ...h2, fontSize: 30, marginBottom: 18 }}>Chant next</h2>
              <div className="sms-grid">{others.map((o) => <MantraCard key={o.slug} palette={palette} m={o} />)}</div>
            </section>
          )}

          <p style={{ margin: '32px 0 0', fontSize: 12.5, lineHeight: 1.6, color: palette.INK2 }}>
            The mantra text is traditional. The translation and notes are written by Soulful Mantra Studio. Mantra chanting is a devotional practice, not medical advice.
          </p>
        </div>
      </main>

      <PassBand palette={palette} href={PASS_PATH} />
      <MantraFooter palette={palette} />
    </div>
  );
}

// ── /mantras/lifetime-pass (sales page) ──────────────────────────────────────
const PASS_MOMENTS: { icon: typeof Repeat; h: string; b: string }[] = [
  { icon: Repeat, h: 'Chant without interruption', b: 'One mantra repeats for as long as you sit, and the sleep timer fades it out when you drift off.' },
  { icon: Sunrise, h: 'A steadier start to the morning', b: 'Open the Morning playlist and begin the day with one short prayer.' },
  { icon: Bell, h: 'An evening ritual by the lamp', b: 'Light the diya, press play, and let the chant close the day.' },
  { icon: Play, h: 'Soft loops for winding down', b: 'Slow, quiet recordings made to play in the background as you rest.' },
  { icon: BookOpen, h: 'Know every word you chant', b: 'The Sanskrit, how to say it and what it means, on a page you can print.' },
  { icon: ListMusic, h: 'Festival puja made simple', b: 'The right mantras for Diwali, Dhanteras, Chhath and Tulsi Vivah, already in order.' },
];

function MantraPassSales() {
  const { palette, toggle } = useSiteTheme();
  const url = `${MANTRA_BASE_URL}/lifetime-pass`;
  const [isWalkthroughOpen, setIsWalkthroughOpen] = useState(false);

  usePageSeo({
    title: 'Mantra Pass: Mala Counter, Sankalp Tracker & Puja Sequences | Soulful Mantra Studio',
    description:
      'One payment for our whole mantra library with practice tools: a mala counter, a sankalp tracker, puja sequences, a sleep timer, and loop and playlists for every chant. No subscription.',
    url,
    image: 'https://www.skrmblissai.in/SoulfulStudios/Mantra/lockup.webp',
    jsonLd: [{
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: MANTRA_FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    }],
  });
  useEffect(() => { t('PAGE_VISIT_MANTRA_PASS'); }, []);

  const box: React.CSSProperties = { background: palette.CARD, border: `1px solid ${palette.BORDER}`, borderRadius: 24 };
  const buy = (event: string, label = `Get the Mantra Pass — ${passPrice()}`) =>
    MANTRA_PASS_OPEN
      ? <Btn palette={palette} href={ORDER_PATH} label={label} event={event} />
      : <span style={{ fontWeight: 700, color: palette.BROWN }}>Opening soon</span>;

  return (
    <div className="min-h-screen w-full antialiased" style={{ fontFamily: SANS, background: palette.BG, color: palette.INK, overflowX: 'hidden', paddingBottom: 84 }}>
      <PageStyles palette={palette} />
      <Header palette={palette} toggle={toggle} home={false} />

      <nav aria-label="Back" style={{ ...wrap, padding: '10px 20px 0' }}>
        <a href={PAGE} onClick={() => t('MANTRA_PASS_BACK')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, color: palette.PURPLE_STRONG, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>
          <ChevronLeft size={18} aria-hidden="true" /> Back to the mantra library
        </a>
      </nav>

      {/* Offer ticker — plain facts about the pass, nothing we cannot back up */}
      <div aria-hidden="true" style={{ overflow: 'hidden', background: GOLD_BAR, color: '#241E24', borderBottom: '1px solid rgba(36,30,36,0.18)' }}>
        <div className="sms-ticker">
          {[0, 1].map((k) => (
            <span key={k} style={{ display: 'inline-flex' }}>
              {['One payment, yours to keep', 'Mala counter and sankalp tracker', 'Puja sequences for Diwali, Chhath and more', 'New mantras included',
                `${MANTRA_PASS_REFUND_DAYS}-day full refund`].map((x) => (
                <span key={x} style={{ padding: '9px 0', fontSize: 12.5, fontWeight: 800, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                  {x}<span style={{ margin: '0 22px', opacity: 0.55 }}>✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Hero */}
      <header style={{ ...sec, paddingTop: 'clamp(28px, 4.5vw, 56px)' }}>
        <div className="sms-sales-hero" style={{ ...wrap, maxWidth: 1200, display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 'clamp(24px, 4vw, 56px)', alignItems: 'center' }}>
          {/* Sacred triptych artwork in a gold frame */}
          <figure style={{ margin: 0, padding: 'clamp(14px, 2.2vw, 22px)', borderRadius: 30, background: GOLD_BAR,
            boxShadow: palette.isDark ? '0 30px 70px rgba(0,0,0,.55)' : '0 30px 70px rgba(122,95,68,.28)' }}>
            <div style={{ borderRadius: 18, overflow: 'hidden' }}>
              <img src="/marketing/mantras/mantra-pass-triptych.webp?v=1" alt="Soulful Mantra Studio: Mantra Pass — Ganesha, Shiva, Lakshmi" width={1024} height={768}
                style={{ width: '100%', height: 'auto', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block' }} />
            </div>
            <figcaption style={{ textAlign: 'center', paddingTop: 14, color: '#241E24' }}>
              <span style={{ display: 'block', fontFamily: SERIF, fontSize: 'clamp(20px, 2.4vw, 26px)', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Mantra Pass</span>
              <span style={{ display: 'block', fontSize: 11.5, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.75, marginTop: 2 }}>Soulful Mantra Studio</span>
            </figcaption>
          </figure>

          <div>
            <Kicker palette={palette}>Mantra Pass</Kicker>
            <h1 style={{ fontFamily: SERIF, fontSize: 'clamp(34px, 4.8vw, 56px)', fontWeight: 400, lineHeight: 1.08, letterSpacing: '-0.02em', margin: '0 0 14px' }}>
              One payment. <span style={{ color: palette.BROWN }}>A lifetime of daily chanting.</span>
            </h1>
            <p style={{ fontSize: 17, lineHeight: 1.7, color: palette.INK2, margin: '0 0 18px', maxWidth: 560 }}>
              Our whole mantra library in one quiet place, for your morning, your evening lamp, your festivals and your rest.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10, margin: '0 0 22px' }}>
              {([
                [Repeat, 'Mala counter', 'Counts every repetition for you, with a soft bell'],
                [Sunrise, 'Sankalp tracker', 'A 21 or 40 day vow, with your daily streak'],
                [ListMusic, 'Puja sequences', 'Diwali, Dhanteras, Chhath and more, in order'],
                [Moon, 'Loop and sleep timer', 'Any mantra on repeat, fading out as you rest'],
              ] as const).map(([Icon, h, b]) => (
                <div key={h} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px', borderRadius: 16, background: palette.CARD, border: `1px solid ${palette.BORDER}` }}>
                  <span style={{ flexShrink: 0, display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 12, background: GOLD_BAR, color: '#241E24' }}>
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <span style={{ display: 'block', fontSize: 16.5, fontWeight: 700, color: palette.INK, lineHeight: 1.25 }}>{h}</span>
                    <span style={{ display: 'block', fontSize: 14.5, lineHeight: 1.5, color: palette.INK2, marginTop: 3 }}>{b}</span>
                  </span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              {buy('MANTRA_SALES_HERO_CTA')}
              <button
                type="button"
                onClick={() => {
                  t('MANTRA_WALKTHROUGH_OPEN');
                  setIsWalkthroughOpen(true);
                }}
                className="sms-btn"
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 48, padding: '12px 22px',
                  borderRadius: 999, border: `1.5px solid ${palette.BORDER}`, background: palette.CARD, color: palette.INK,
                  fontFamily: SANS, fontSize: 15, fontWeight: 700, cursor: 'pointer',
                }}
              >
                <Play size={16} fill={palette.PURPLE_STRONG} color={palette.PURPLE_STRONG} aria-hidden="true" />
                Watch 1-minute walkthrough
              </button>
            </div>
            <p style={{ margin: '14px 0 0', fontSize: 15, lineHeight: 1.6, color: palette.INK2 }}>
              <strong style={{ color: palette.INK }}>Pay once, keep it.</strong> {passPrice()} once · full refund within {MANTRA_PASS_REFUND_DAYS} days
              <span style={{ display: 'block' }}>UPI, cards, net banking, wallets and PayPal</span>
            </p>
          </div>
        </div>
      </header>

      {/* Key features */}
      <section style={{ ...sec, paddingTop: 0 }}>
        <div style={wrap}>
          <SectionTitle palette={palette} art="bowl" artHeight={110} kicker="Made for real days" title="A practice that fits the life you already have" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
            {[
              { slug: 'tulsi-mantra', h: 'For everyone at home', b: 'Short, gentle chants that children can join, parents can keep up, and grandparents already know by heart.' },
              { slug: 'om-suryaya-namah', h: 'Play it, chant it, or simply listen', b: 'On the way to work, while cooking, beside the puja lamp or at bedtime. Chant along when you want to go deeper.' },
              { slug: 'kubera-ashtalakshmi-mantra', h: 'Invite abundance, health and peace', b: 'Lakshmi and Kubera mantras have been chanted for wealth and prosperity, and Dhanvantari for good health, for centuries. Chant them daily with a calm mind and a clear intention.' },
              { slug: 'mahalakshmi-mantra', h: 'Ready for every festival', b: 'When Diwali, Dhanteras or Chhath arrives, the right mantras are already together, in the order of the puja.' },
            ].map((f) => {
              const m = findMantra(f.slug) || MANTRAS[0];
              return (
                <div key={f.h} className="sms-card" style={{ ...box, padding: 16, display: 'flex', flexDirection: 'column' }}>
                  <img src={m.cover || (m.videos && m.videos[0] ? thumb(m.videos[0].id) : '/marketing/mantras/emblem-sunburst.webp')} alt="" loading="lazy" width={480} height={360}
                    style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 16, display: 'block', marginBottom: 14 }} />
                  <h3 style={{ margin: '0 6px 6px', fontFamily: SERIF, fontSize: 25, fontWeight: 500, lineHeight: 1.2 }}>{f.h}</h3>
                  <p style={{ margin: '0 6px 6px', fontSize: 15.5, lineHeight: 1.65, color: palette.INK2 }}>{f.b}</p>
                </div>
              );
            })}
          </div>
          <div style={{ textAlign: 'center', marginTop: 26 }}>{buy('MANTRA_SALES_FEATURES_CTA')}</div>
        </div>
      </section>

      {/* What changes in your day */}
      <section style={{ ...sec, background: palette.BG2 }}>
        <div style={wrap}>
          <SectionTitle palette={palette} art="namaste" artHeight={100} kicker="What it gives your day" title="Six quiet changes to your day" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {PASS_MOMENTS.map(({ icon: Icon, h, b }) => (
              <div key={h} style={{ ...box, padding: '20px 20px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <span style={{ flexShrink: 0, display: 'grid', placeItems: 'center', width: 42, height: 42, borderRadius: '50%', background: palette.BAND, color: palette.ON_BAND }}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span>
                  <strong style={{ display: 'block', fontFamily: SERIF, fontSize: 22, fontWeight: 500, lineHeight: 1.2, marginBottom: 4 }}>{h}</strong>
                  <span style={{ fontSize: 15.5, lineHeight: 1.6, color: palette.INK2 }}>{b}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it is organised */}
      <section style={sec}>
        <div style={{ ...wrap, maxWidth: 900 }}>
          <SectionTitle palette={palette} art="emblem" artHeight={92} kicker="Organised for you" title="Find the right chant in a moment"
            sub="Every mantra sits in more than one playlist, so you can reach it the way you think of it." />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {[
              { h: 'By deity', items: DEITIES },
              { h: 'By time of day', items: MOMENTS.filter((m) => m.id !== 'festival').map((m) => m.label) },
              { h: 'By festival', items: Array.from(new Set(MANTRAS.flatMap((m) => m.occasions))).filter((o) => /Diwali|Dhanteras|Chhath|Tulsi Vivah|Ganesh Chaturthi/.test(o)) },
            ].map((g) => (
              <div key={g.h} style={{ ...box, padding: '20px 20px' }}>
                <h3 style={{ margin: '0 0 12px', fontFamily: SERIF, fontSize: 24, fontWeight: 500 }}>{g.h}</h3>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {g.items.map((it) => (
                    <li key={it} style={{ padding: '6px 12px', borderRadius: 999, border: `1px solid ${palette.BORDER}`, fontSize: 13.5, fontWeight: 600, color: palette.INK2 }}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three steps */}
      <section style={{ ...sec, background: palette.BG2 }}>
        <div style={wrap}>
          <SectionTitle palette={palette} kicker="How you will use it" title="Three small steps, every day" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
            {[
              { n: '1', h: 'Choose your moment', b: 'Morning, the evening lamp, a festival or bedtime. Open that playlist and pick one mantra.' },
              { n: '2', h: 'Press play and let it loop', b: 'Listen first. Read the meaning. Join in when the words feel familiar, with a mala or without.' },
              { n: '3', h: 'Stay with it', b: 'Begin a 21 or 40 day sankalp. Same mantra, same time, a few minutes a day, with the count and your streak kept for you.' },
            ].map((s) => (
              <div key={s.n} style={{ ...box, padding: '22px 22px' }}>
                <span style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', color: palette.BROWN, marginBottom: 8 }}>Step {s.n}</span>
                <h3 style={{ margin: '0 0 6px', fontFamily: SERIF, fontSize: 24, fontWeight: 500 }}>{s.h}</h3>
                <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: palette.INK2 }}>{s.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What is inside + price */}
      <section id="pass" style={sec}>
        <SectionTitle palette={palette} kicker="Everything in the pass" title="What you receive" />
        <PassCheckout palette={palette} />
      </section>

      {/* One payment band */}
      <section style={{ padding: '0 clamp(16px, 5vw, 96px)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', background: '#241E24', color: '#F4F1EA', borderRadius: 28, padding: 'clamp(28px, 5vw, 44px)', textAlign: 'center' }}>
          <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 400, margin: '0 0 8px', color: '#E9C98A' }}>Paid once. Yours to keep.</h2>
          <p style={{ margin: '0 auto', maxWidth: 600, fontSize: 15.5, lineHeight: 1.65, color: 'rgba(244,241,234,0.85)' }}>
            There is nothing to renew and nothing to cancel. A single payment opens the whole library on any device, and every mantra we add later arrives in your pass at no extra cost.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={sec}>
        <SectionTitle palette={palette} art="bowl" artHeight={92} kicker="Questions" title="Before you decide" />
        <div style={{ maxWidth: 780, margin: '0 auto', display: 'grid', gap: 10 }}>
          {MANTRA_FAQ.map((f) => (
            <details key={f.q} style={{ ...box, borderRadius: 18, padding: '4px 22px' }}>
              <summary style={{ cursor: 'pointer', padding: '14px 0', fontSize: 15.5, fontWeight: 700 }}>{f.q}</summary>
              <p style={{ margin: '0 0 16px', fontSize: 14.5, lineHeight: 1.7, color: palette.INK2 }}>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing */}
      <section style={{ ...sec, paddingTop: 0, textAlign: 'center' }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 400, lineHeight: 1.15, margin: '0 0 10px' }}>Begin today, keep it for life.</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.65, color: palette.INK2, margin: '0 0 20px' }}>
            Pay once: {passPrice()}. No subscription.
          </p>
          {buy('MANTRA_SALES_FINAL_CTA')}
          <p style={{ fontSize: 12.5, lineHeight: 1.6, color: palette.INK2, margin: '16px 0 6px' }}>
            Full refund within {MANTRA_PASS_REFUND_DAYS} days. Mantra chanting is a devotional practice, not a substitute for medical, psychological or professional advice.
          </p>
          <a href={PAGE} onClick={() => t('MANTRA_SALES_DECLINE')} style={{ display: 'inline-block', padding: '10px 6px', fontSize: 14, color: palette.INK2 }}>
            Not now. Take me to the free mantra library
          </a>
        </div>
      </section>

      <MantraFooter palette={palette} />

      {MANTRA_PASS_OPEN && (
        <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 50, background: '#1B1714', borderTop: '1px solid rgba(233,201,138,0.3)',
          padding: '10px clamp(14px, 4vw, 40px)', paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
          <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingRight: 64 }}>
            <span style={{ color: '#F4F1EA', fontSize: 14.5, fontWeight: 700, lineHeight: 1.3 }}>
              {passPrice()} · one payment
              <span style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'rgba(244,241,234,0.7)' }}>No subscription · {MANTRA_PASS_REFUND_DAYS}-day refund</span>
            </span>
            <a href={ORDER_PATH} onClick={() => t('MANTRA_SALES_STICKY_CTA')} className="sms-btn" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 46, padding: '0 22px',
              borderRadius: 999, background: '#E9C98A', color: '#241E24', fontSize: 14.5, fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap' }}>
              Get the pass →
            </a>
          </div>
        </div>
      )}

      <MantraWalkthroughModal
        isOpen={isWalkthroughOpen}
        onClose={() => setIsWalkthroughOpen(false)}
        palette={palette}
      />
    </div>
  );
}

// ── /mantras/lifetime-pass/checkout (order page) ─────────────────────────────
function MantraPassOrder() {
  const { palette, toggle } = useSiteTheme();
  usePageSeo({
    title: 'Order: Mantra Pass | Soulful Mantra Studio',
    description: 'Complete your order for the Mantra Pass. One payment, no subscription.',
    url: `${MANTRA_BASE_URL}/lifetime-pass/checkout`,
  });
  useEffect(() => { t('PAGE_VISIT_MANTRA_ORDER'); }, []);

  return (
    <div className="min-h-screen w-full antialiased" style={{ fontFamily: SANS, background: palette.BG, color: palette.INK, overflowX: 'hidden' }}>
      <PageStyles palette={palette} />
      <Header palette={palette} toggle={toggle} home={false} />
      <main style={{ ...sec, paddingTop: 'clamp(24px, 4vw, 44px)' }}>
        <nav aria-label="Breadcrumb" style={{ maxWidth: 1000, margin: '0 auto 16px', fontSize: 13, color: palette.INK2 }}>
          <a href={PASS_PATH} style={{ color: palette.PURPLE_STRONG, fontWeight: 600, display: 'inline-block', padding: '6px 0' }}>← Back to the Mantra Pass</a>
        </nav>
        <PassCheckout palette={palette} layout="order" />
        <p style={{ maxWidth: 1000, margin: '20px auto 0', fontSize: 12.5, lineHeight: 1.6, color: palette.INK2 }}>
          Your name, email and phone are used only to deliver your pass and to answer you, and are shared with our payment provider to process the payment.
          See our <a href="/policies#privacy" style={{ color: palette.PURPLE_STRONG }}>privacy policy</a> and <a href="/policies#terms" style={{ color: palette.PURPLE_STRONG }}>terms</a>.
        </p>
      </main>
      <MantraFooter palette={palette} />
    </div>
  );
}

// ── /meditation-music (Meditation Music Pass sales page) ─────────────────────
// Payment runs through the shared checkout on /pricing, exactly like the Mantra Pass,
// then the buyer signs in at /mindgym and finds Meditation Music unlocked.
const MUSIC_ORDER_PATH = '/pricing?select=meditation_music_pass';
const MUSIC_PASS_PATH = '/meditation-music/lifetime-pass';
const musicPrice = () => formatKidsPrice(MUSIC_PASS_PRICE[MANTRA_CURRENCY], MANTRA_CURRENCY);

const MUSIC_FAQ: { q: string; a: string }[] = [
  { q: 'What do I get?', a: 'Every meditation music track here and in the Mind Gym, with play all, loop, playlists by mood and a sleep timer. The pass is for listening, so it does not include downloads.' },
  { q: 'Can I buy one track and download it?', a: 'Yes. Sign in, buy a single track for a one-time price and download it as an mp3. It stays in your account and appears in the Mind Gym app too.' },
  { q: 'Is it a subscription?', a: 'No. You pay once and keep it. There is nothing to renew or cancel.' },
  { q: 'Does it include the mantras?', a: 'No. Meditation Music and the Mantra Pass are separate, so you pay only for what you will use. Adult Mind Gym membership includes both.' },
  { q: 'Can I listen before I buy?', a: 'Yes. Every track plays as a short free preview, so you can hear it first.' },
  { q: 'How do I open it after paying?', a: 'Go to the Mind Gym, sign in with the address you paid with, and choose Meditation Music from the left-hand menu. Your confirmation message says the same.' },
  { q: 'What if it is not right for me?', a: `Tell us within ${MANTRA_PASS_REFUND_DAYS} days by message or WhatsApp and we refund you in full.` },
];

function MusicPassSales() {
  const { palette, toggle } = useSiteTheme();
  const url = 'https://www.skrmblissai.in/meditation-music/lifetime-pass';
  usePageSeo({
    title: 'Meditation Music Pass: Calm, Sleep & Deep Practice | Soulful Meditation Studio',
    description: 'One payment for all our meditation music, with loop, playlists by mood and a sleep timer. No subscription.',
    url,
    image: 'https://www.skrmblissai.in/og/meditation-music.jpg',
    jsonLd: [{
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: MUSIC_FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    }],
  });
  useEffect(() => { t('PAGE_VISIT_MUSIC_PASS'); }, []);

  const box: React.CSSProperties = { background: palette.CARD, border: `1px solid ${palette.BORDER}`, borderRadius: 24 };
  const buy = (event: string) => <Btn palette={palette} href={MUSIC_ORDER_PATH} label={`Get the Meditation Music Pass — ${musicPrice()}`} event={event} />;
  const items: [typeof Moon, string, string][] = [
    [Moon, 'Music for sleep', 'Slow, quiet tracks with a sleep timer that fades out as you drift off.'],
    [Repeat, 'Loop as long as you sit', 'Play one track on repeat for your whole practice, with no ads and no breaks.'],
    [ListMusic, 'Playlists by mood', 'Calm, deep, uplifting and healing, already sorted for you.'],
    [Bell, 'Lock-screen controls', 'Pause or skip from your phone without opening the app.'],
    [Sunrise, 'A calm start or close', 'Begin the morning or end the day with the same few quiet minutes.'],
    [Play, 'Hear it before you pay', 'Every track plays as a short free preview on our meditation music page.'],
  ];

  return (
    <div className="min-h-screen w-full antialiased" style={{ fontFamily: SANS, background: palette.BG, color: palette.INK, overflowX: 'hidden', paddingBottom: 84 }}>
      <PageStyles palette={palette} />
      <Header palette={palette} toggle={toggle} home={false} studio="meditation" />

      <nav aria-label="Back" style={{ ...wrap, padding: '10px 20px 0' }}>
        <a href="/meditation-music" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, color: palette.PURPLE_STRONG, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>
          <ChevronLeft size={18} aria-hidden="true" /> Back to the meditation music
        </a>
      </nav>

      <header style={{ ...sec, paddingTop: 'clamp(20px, 4vw, 48px)' }}>
        <div className="sms-sales-hero" style={{ ...wrap, maxWidth: 1200, display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 'clamp(24px, 4vw, 56px)', alignItems: 'center' }}>
          <figure style={{ margin: 0, padding: 'clamp(14px, 2.2vw, 22px)', borderRadius: 30, background: GOLD_BAR,
            boxShadow: palette.isDark ? '0 30px 70px rgba(0,0,0,.55)' : '0 30px 70px rgba(122,95,68,.28)' }}>
            <div style={{ borderRadius: 18, overflow: 'hidden' }}>
              <div style={{ background: '#F7F1E6', padding: 'clamp(18px, 4vw, 40px)', display: 'grid', placeItems: 'center' }}>
                <img src="/SoulfulStudios/Meditation/emblem.webp" alt="Soulful Meditation Studio emblem" width={480} height={480}
                  style={{ width: 'min(100%, 380px)', height: 'auto', aspectRatio: '1 / 1', display: 'block' }} />
              </div>
            </div>
            <figcaption style={{ textAlign: 'center', paddingTop: 14, color: '#241E24' }}>
              <span style={{ display: 'block', fontFamily: SERIF, fontSize: 'clamp(20px, 2.4vw, 26px)', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Meditation Music</span>
              <span style={{ display: 'block', fontSize: 11.5, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.75, marginTop: 2 }}>Soulful Meditation Studio</span>
            </figcaption>
          </figure>
          <div>
            <Kicker palette={palette}>Meditation Music Pass</Kicker>
            <h1 style={{ fontFamily: SERIF, fontSize: 'clamp(34px, 4.8vw, 56px)', fontWeight: 400, lineHeight: 1.08, letterSpacing: '-0.02em', margin: '0 0 14px' }}>
              One payment. <span style={{ color: palette.BROWN }}>Calm for every day and night.</span>
            </h1>
            <p style={{ fontSize: 17, lineHeight: 1.7, color: palette.INK2, margin: '0 0 22px', maxWidth: 560 }}>
              All our meditation music in one quiet place, for sleep, for stillness and for deep practice.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>{buy('MUSIC_SALES_HERO_CTA')}</div>
            <p style={{ margin: '14px 0 0', fontSize: 15, lineHeight: 1.6, color: palette.INK2 }}>
              <strong style={{ color: palette.INK }}>Pay once, keep it.</strong> {musicPrice()} once · full refund within {MANTRA_PASS_REFUND_DAYS} days
              <span style={{ display: 'block' }}>UPI, cards, net banking, wallets and PayPal</span>
            </p>
          </div>
        </div>
      </header>

      <section style={sec}>
        <div className="sms-sales-hero" style={{ ...wrap, maxWidth: 1000, display: 'grid', gridTemplateColumns: '1fr 1.1fr', gap: 'clamp(20px, 4vw, 48px)', alignItems: 'center' }}>
          <div style={{ borderRadius: 28, background: '#14111C', padding: 'clamp(16px, 3vw, 28px)' }}>
            <LightScene palette={{ ...palette, isDark: true }} bare />
          </div>
          <div>
            <Kicker palette={palette}>Made for the quiet hours</Kicker>
            <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(28px, 3.6vw, 42px)', fontWeight: 400, lineHeight: 1.15, margin: '0 0 12px' }}>Light a candle, press play, let go.</h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: palette.INK2 }}>
              The music is made for the end of the day and the start of a sit. Put it on a loop, set the sleep timer, and let the room go quiet around you.
            </p>
          </div>
        </div>
      </section>

      <section style={{ ...sec, background: palette.BG2 }}>
        <div style={wrap}>
          <SectionTitle palette={palette} art="bowl" artHeight={100} kicker="What you get" title="Quiet music, made easy to use" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {items.map(([Icon, h, b]) => (
              <div key={h} style={{ ...box, padding: '20px 20px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <span style={{ flexShrink: 0, display: 'grid', placeItems: 'center', width: 42, height: 42, borderRadius: '50%', background: palette.BAND, color: palette.ON_BAND }}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span>
                  <strong style={{ display: 'block', fontFamily: SERIF, fontSize: 22, fontWeight: 500, lineHeight: 1.2, marginBottom: 4 }}>{h}</strong>
                  <span style={{ fontSize: 15.5, lineHeight: 1.6, color: palette.INK2 }}>{b}</span>
                </span>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 26 }}>{buy('MUSIC_SALES_FEATURES_CTA')}</div>
        </div>
      </section>

      <section style={sec}>
        <div style={wrap}>
          <SectionTitle palette={palette} kicker="How it works" title="Three small steps" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
            {[
              { n: '1', h: 'Pay once', b: `${musicPrice()}, with UPI, card, net banking, wallet or PayPal.` },
              { n: '2', h: 'Sign in', b: 'Open the Mind Gym with the address you paid with.' },
              { n: '3', h: 'Press play', b: 'Choose Meditation Music from the left-hand menu and begin.' },
            ].map((s) => (
              <div key={s.n} style={{ ...box, padding: '22px 22px' }}>
                <span style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', color: palette.BROWN, marginBottom: 8 }}>Step {s.n}</span>
                <h3 style={{ margin: '0 0 6px', fontFamily: SERIF, fontSize: 24, fontWeight: 500 }}>{s.h}</h3>
                <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: palette.INK2 }}>{s.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '0 clamp(16px, 5vw, 96px)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', background: '#241E24', color: '#F4F1EA', borderRadius: 28, padding: 'clamp(28px, 5vw, 44px)', textAlign: 'center' }}>
          <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 400, margin: '0 0 8px', color: '#E9C98A' }}>Paid once. Yours to keep.</h2>
          <p style={{ margin: '0 auto 18px', maxWidth: 600, fontSize: 15.5, lineHeight: 1.65, color: 'rgba(244,241,234,0.85)' }}>
            There is nothing to renew and nothing to cancel. One payment opens the music on any device.
          </p>
          {buy('MUSIC_SALES_BAND_CTA')}
        </div>
      </section>

      <section id="faq" style={sec}>
        <SectionTitle palette={palette} art="bowl" artHeight={92} kicker="Questions" title="Before you decide" />
        <div style={{ maxWidth: 780, margin: '0 auto', display: 'grid', gap: 10 }}>
          {MUSIC_FAQ.map((f) => (
            <details key={f.q} style={{ ...box, borderRadius: 18, padding: '4px 22px' }}>
              <summary style={{ cursor: 'pointer', padding: '14px 0', fontSize: 15.5, fontWeight: 700 }}>{f.q}</summary>
              <p style={{ margin: '0 0 16px', fontSize: 14.5, lineHeight: 1.7, color: palette.INK2 }}>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section style={{ ...sec, paddingTop: 0, textAlign: 'center' }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 400, lineHeight: 1.15, margin: '0 0 10px' }}>Begin tonight, keep it for life.</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.65, color: palette.INK2, margin: '0 0 20px' }}>Pay once: {musicPrice()}. No subscription.</p>
          {buy('MUSIC_SALES_FINAL_CTA')}
          <p style={{ fontSize: 12.5, lineHeight: 1.6, color: palette.INK2, margin: '16px 0 6px' }}>
            Full refund within {MANTRA_PASS_REFUND_DAYS} days. Meditation music supports relaxation and is not a substitute for medical or professional care.
          </p>
        </div>
      </section>

      <MusicFooter palette={palette} />

      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 50, background: '#1B1714', borderTop: '1px solid rgba(233,201,138,0.3)',
        padding: '10px clamp(14px, 4vw, 40px)', paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingRight: 64 }}>
          <span style={{ color: '#F4F1EA', fontSize: 14.5, fontWeight: 700, lineHeight: 1.3 }}>
            {musicPrice()} · one payment
            <span style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'rgba(244,241,234,0.7)' }}>No subscription · {MANTRA_PASS_REFUND_DAYS}-day refund</span>
          </span>
          <a href={MUSIC_ORDER_PATH} onClick={() => t('MUSIC_SALES_STICKY_CTA')} className="sms-btn" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 46, padding: '0 22px',
            borderRadius: 999, background: '#E9C98A', color: '#241E24', fontSize: 14.5, fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap' }}>
            Get the pass →
          </a>
        </div>
      </div>
    </div>
  );
}

// ── /meditation-music (library page, like /mantras) ──────────────────────────
function MusicHub() {
  const { palette, toggle } = useSiteTheme();
  const url = 'https://www.skrmblissai.in/meditation-music';
  usePageSeo({
    title: 'Soulful Meditation Studio: Meditation Music for Calm, Sleep & Deep Practice',
    description: 'Meditation music for calm, sleep and deep practice. Preview every track free, listen to all of it with the Meditation Music Pass, or buy a track and download it.',
    url,
    image: 'https://www.skrmblissai.in/og/meditation-music.jpg',
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'MusicPlaylist', name: 'Soulful Meditation Studio: Meditation Music', url,
        description: 'Meditation music for calm, sleep and deep practice.',
        numTracks: SACRED_TRACKS.length,
        track: SACRED_TRACKS.map((tr) => ({
          '@type': 'MusicRecording', name: tr.title, description: tr.description, byArtist: { '@type': 'MusicGroup', name: 'Soulful Meditation Studio' },
          duration: `PT${tr.duration.split(':')[0]}M${tr.duration.split(':')[1]}S`,
          offers: { '@type': 'Offer', priceCurrency: 'USD', price: tr.priceUSD.toFixed(2), availability: 'https://schema.org/InStock', url },
        })),
      },
      {
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: MUSIC_FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  });
  useEffect(() => { t('PAGE_VISIT_MUSIC_HUB'); }, []);
  // The hero video plays once on its own, then the words fade in over its last frame.
  // If it cannot play (autoplay blocked, reduced motion, load error) the words show at once.
  const [heroDone, setHeroDone] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const heroVideo = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = heroVideo.current;
    if (!v || heroDone) return;
    v.play().catch(() => setHeroDone(true));
    const failsafe = setTimeout(() => setHeroDone(true), 45000);
    return () => clearTimeout(failsafe);
  }, [heroDone]);

  const [mood, setMood] = useState<Mood | null>(null);
  const shown = mood ? SACRED_TRACKS.filter((tr) => tr.mood === mood) : SACRED_TRACKS;
  const box: React.CSSProperties = { background: palette.CARD, border: `1px solid ${palette.BORDER}`, borderRadius: 24 };

  return (
    <div className="min-h-screen w-full antialiased" style={{ fontFamily: SANS, background: palette.BG, color: palette.INK, overflowX: 'hidden' }}>
      <PageStyles palette={palette} />
      <Header palette={palette} toggle={toggle} home={false} studio="meditation" />

      <header style={{ position: 'relative', overflow: 'hidden', background: '#14202A', color: '#FFFFFF', padding: 'clamp(36px, 6vw, 80px) clamp(16px, 5vw, 96px)' }}>
        <video ref={heroVideo} autoPlay muted playsInline preload="auto" poster="/SoulfulStudios/Meditation/banner.webp" aria-hidden="true"
          onEnded={() => setHeroDone(true)} onError={() => setHeroDone(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: heroDone ? 0.6 : 1, filter: heroDone ? 'blur(7px)' : 'none', transform: heroDone ? 'scale(1.06)' : 'none', transition: 'opacity 1s ease, filter 1s ease, transform 1s ease' }}>
          <source src="/SoulfulStudios/Meditation/hero.mp4" type="video/mp4" />
        </video>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,20,28,.35), rgba(10,20,28,.7))', opacity: heroDone ? 1 : 0, transition: 'opacity 1s ease' }} />
        <div style={{ ...wrap, position: 'relative', maxWidth: 900, textAlign: 'center', opacity: heroDone ? 1 : 0, transform: heroDone ? 'none' : 'translateY(10px)',
          transition: 'opacity 1s ease, transform 1s ease', pointerEvents: heroDone ? 'auto' : 'none' }} aria-hidden={!heroDone}>
          <img src="/SoulfulStudios/Meditation/emblem.webp" alt="Soulful Meditation Studio" width={132} height={132}
            style={{ width: 132, height: 132, display: 'block', margin: '0 auto 18px', borderRadius: '50%', boxShadow: '0 10px 30px rgba(0,0,0,.45)' }} />
          <span style={{ display: 'block', fontSize: 12, fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#E9C98A', marginBottom: 10 }}>@SoulfulMeditationStudio</span>
          <h1 style={{ fontFamily: SERIF, fontSize: 'clamp(38px, 6vw, 70px)', fontWeight: 400, lineHeight: 1.08, letterSpacing: '-0.02em', margin: '0 0 12px', color: '#FFFFFF' }}>
            Soulful Meditation Studio
          </h1>
          <p style={{ fontFamily: SERIF, fontSize: 'clamp(22px, 3vw, 32px)', fontStyle: 'italic', lineHeight: 1.2, margin: '0 0 16px', color: '#E9C98A' }}>
            Meditation music for calm, sleep and deep practice
          </p>
          <p style={{ fontSize: 17, lineHeight: 1.7, color: 'rgba(255,255,255,.88)', margin: '0 auto 22px', maxWidth: 600 }}>
            Quiet music to sit with, sleep to and come back to. Listen to a preview of any track, then keep the whole library with one payment.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <Btn palette={palette} href={MUSIC_PASS_PATH} label={`Meditation Music Pass · ${musicPrice()}`} event="MUSIC_HUB_PASS" />
            <a href="#library" onClick={() => t('MUSIC_HUB_BROWSE')} className="sms-btn"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 48, padding: '12px 22px', borderRadius: 999,
                border: '1.5px solid rgba(255,255,255,.7)', background: 'rgba(255,255,255,.1)', color: '#FFFFFF', fontFamily: SANS, fontSize: 15, fontWeight: 700, textDecoration: 'none' }}>
              Browse the music
            </a>
          </div>
        </div>
      </header>

      <section style={{ ...sec, paddingBottom: 'clamp(12px, 2vw, 24px)' }}>
        <div style={wrap}>
          <SectionTitle palette={palette} kicker="Start with a feeling" title="How do you want to feel?"
            sub="Hover over one to wake it up. Choose it to see only that music." />
          <MoodMoments palette={palette} value={mood} onChange={(m) => { setMood(m); t('MUSIC_HUB_MOOD', m ?? 'all'); if (m) document.getElementById('library')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} />
        </div>
      </section>

      <section id="library" style={{ ...sec, paddingTop: 'clamp(24px, 4vw, 48px)' }}>
        <div style={wrap}>
          <SectionTitle palette={palette} kicker="The library" title={mood ? `${mood} music` : 'All the music'}
            sub={mood ? undefined : 'Every track plays as a free 30-second preview. Hear it all with the pass, or buy a track to keep.'} />
          {!mood && (
            <p style={{ textAlign: 'center', margin: '-8px 0 18px' }}>
              <a href={studio('meditation').subscribe} target="_blank" rel="noopener noreferrer" onClick={() => t('MUSIC_HUB_YOUTUBE')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 7, minHeight: 32, fontSize: 13.5, fontWeight: 600, color: palette.INK2 }}>
                <Youtube size={17} aria-hidden="true" /> Watch and listen on {studio('meditation').handle}
              </a>
            </p>
          )}
          {mood && (
            <p style={{ textAlign: 'center', margin: '-8px 0 18px' }}>
              <button type="button" onClick={() => setMood(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: palette.PURPLE_STRONG, fontFamily: SANS, fontSize: 14.5, fontWeight: 700, textDecoration: 'underline', padding: 8 }}>Show all the music</button>
            </p>
          )}

          <MusicLibrary palette={palette} tracks={shown} passPath={MUSIC_PASS_PATH} passPrice={musicPrice()} />
        </div>
      </section>

      <section style={{ background: palette.BAND, color: palette.ON_BAND, padding: 'clamp(36px, 6vw, 56px) clamp(16px, 5vw, 96px)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ flex: '1 1 420px' }}>
            <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase', color: palette.ON_BAND_ACCENT }}>Meditation Music Pass</span>
            <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(26px, 3.6vw, 38px)', fontWeight: 400, lineHeight: 1.15, margin: '8px 0' }}>All the music, on loop, with a sleep timer.</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: palette.ON_BAND_SOFT }}>{musicPrice()} once, no subscription. Full refund within {MANTRA_PASS_REFUND_DAYS} days.</p>
          </div>
          <a href={MUSIC_PASS_PATH} onClick={() => t('MUSIC_HUB_BAND_CTA')} className="sms-btn" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 50, padding: '0 28px',
            borderRadius: 999, background: palette.ON_BAND, color: '#FFFFFF', fontFamily: SANS, fontSize: 15, fontWeight: 700, textDecoration: 'none' }}>
            See the Meditation Music Pass →
          </a>
        </div>
      </section>

      <section id="faq" style={sec}>
        <SectionTitle palette={palette} kicker="Questions" title="Before you decide" />
        <div style={{ maxWidth: 780, margin: '0 auto', display: 'grid', gap: 10 }}>
          {MUSIC_FAQ.map((f) => (
            <details key={f.q} style={{ ...box, borderRadius: 18, padding: '4px 22px' }}>
              <summary style={{ cursor: 'pointer', padding: '14px 0', fontSize: 15.5, fontWeight: 700 }}>{f.q}</summary>
              <p style={{ margin: '0 0 16px', fontSize: 14.5, lineHeight: 1.7, color: palette.INK2 }}>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <MusicFooter palette={palette} />
    </div>
  );
}

/** `view` picks the pass pages; otherwise `slug` undefined → the library hub.
 *  An unknown slug returns null so the router can 404. */
export default function MantraStudio({ slug, view }: { slug?: string; view?: 'pass' | 'order' | 'music' | 'musichub' }) {
  if (view === 'musichub') return <MusicHub />;
  if (view === 'music') return <MusicPassSales />;
  if (view === 'pass') return <MantraPassSales />;
  if (view === 'order') return <MantraPassOrder />;
  if (!slug) return <MantraHub />;
  const m = findMantra(slug);
  return m ? <MantraDetail m={m} /> : null;
}
