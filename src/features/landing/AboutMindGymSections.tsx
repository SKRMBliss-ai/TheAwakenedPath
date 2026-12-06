import type { ReactNode } from 'react';
import { FLAGSHIP, priceOf, refundOf } from '../catalog/catalog';

// Sections of /aboutmindgym. Everything stated here is checked against the app
// (src/features/daily, src/UntetheredSoulApp.tsx). Prices come from catalog.ts.

const APP_URL = '/mindgym';
const GOLD = 'border border-[#A98A67]/30 dark:border-[#A98A67]/40';
const EYEBROW = 'text-[11px] uppercase tracking-[0.22em] text-[#8A6A45] dark:text-[#C9A877] mb-3 font-semibold';
const H2 = 'font-[Outfit] text-[clamp(26px,4vw,38px)] font-light tracking-tight text-black dark:text-white leading-tight';
const BODY = 'text-base leading-relaxed text-black/75 dark:text-white/75';
const PRIMARY = 'inline-flex items-center justify-center min-h-[52px] px-8 rounded-full bg-[#4A3260] dark:bg-[#C4913A] text-white dark:text-[#1a1410] font-bold text-base tracking-wide shadow-lg hover:opacity-90 transition-opacity';
const SECONDARY = 'inline-flex items-center justify-center min-h-[48px] px-6 rounded-full border border-black/20 dark:border-white/25 text-black dark:text-white font-semibold text-sm hover:bg-black/5 dark:hover:bg-white/10 transition-colors';

// ─── App-screen mock-ups ────────────────────────────────────────────────────
// Faithful re-drawings of the daily session screens, using the app's own
// palette (daily.css). They are illustrations, not live screenshots, so the
// numbers in them are examples.
const P = { bg: '#EFEDF4', panel: '#FFFFFF', line: '#DAD6E4', ink: '#25233A', mute: '#5C5873', accent: '#A8462D', mint: '#1D7A60' };

function Phone({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
    return (
        <div
            role="img"
            aria-label={label}
            className={`relative w-[250px] shrink-0 rounded-[34px] border-[6px] border-[#25233A] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] overflow-hidden ${className}`}
            style={{ background: `linear-gradient(180deg,#E9E6F1,#F6F2F0)`, color: P.ink, fontFamily: 'Outfit, system-ui, sans-serif' }}
        >
            <div aria-hidden="true" className="px-4 pt-5 pb-5 flex flex-col gap-3 min-h-[430px]">{children}</div>
        </div>
    );
}

const Eyebrow = ({ children, color = P.accent }: { children: ReactNode; color?: string }) => (
    <p style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', fontWeight: 600, color }}>{children}</p>
);
const Display = ({ children, size = 24 }: { children: ReactNode; size?: number }) => (
    <p style={{ fontFamily: "'Cormorant Garamond',Georgia,serif", fontSize: size, lineHeight: 1.15, fontWeight: 500 }}>{children}</p>
);
const Cta = ({ children }: { children: ReactNode }) => (
    <div style={{ background: P.ink, color: '#fff', borderRadius: 28, minHeight: 46, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 14 }}>{children}</div>
);
const Ghost = ({ children }: { children: ReactNode }) => (
    <div style={{ border: `1.5px solid ${P.line}`, borderRadius: 24, minHeight: 40, display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: 12, textAlign: 'center', padding: '4px 10px' }}>{children}</div>
);
const Card = ({ children }: { children: ReactNode }) => (
    <div style={{ background: P.panel, border: `1px solid ${P.line}`, borderRadius: 22, padding: 14, boxShadow: '0 10px 28px rgba(37,35,58,.09)' }}>{children}</div>
);

export function TodayScreen({ className }: { className?: string }) {
    return (
        <Phone className={className} label="Mind Gym home screen: Today's session, a 3 to 5 minute practice with a Start today button, and an I need help now button, always free.">
            <p style={{ fontFamily: "'Cormorant Garamond',Georgia,serif", fontWeight: 600, fontSize: 19 }}>Mind <b style={{ color: P.accent }}>Gym</b></p>
            <Card>
                <Eyebrow>Today’s session · 3–5 min</Eyebrow>
                <div style={{ marginTop: 6 }}><Display>Settle a busy mind</Display></div>
                <p style={{ fontSize: 12, color: P.mute, margin: '6px 0 12px' }}>Breathe, watch your thoughts like leaves on a stream, and look at them with fresh eyes.</p>
                <Cta>▶ Start today</Cta>
                <div style={{ height: 8 }} />
                <Ghost>Something on your mind? Tell your guide</Ghost>
            </Card>
            <Card>
                <Eyebrow>Your path starts today</Eyebrow>
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                        <span key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i < 2 ? '#C25B3F' : P.line }} />
                    ))}
                </div>
            </Card>
            <div style={{ flex: 1 }} />
            <Ghost>I need help now · 2 minutes, always free</Ghost>
        </Phone>
    );
}

export function FeelScreen({ className }: { className?: string }) {
    return (
        <Phone className={className} label="Mind Gym before-and-after screen: a one to ten score for how you feel, and an example result showing the score before and after a practice.">
            <Eyebrow>Before we start</Eyebrow>
            <Display size={26}>How do you feel right now?</Display>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 6, marginTop: 4 }}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <span key={n} style={{ height: 36, borderRadius: 12, display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: 14, background: n === 4 ? P.ink : P.panel, color: n === 4 ? '#fff' : P.ink, border: `1px solid ${P.line}` }}>{n}</span>
                ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: P.mute }}><span>1 · very low</span><span>10 · very good</span></div>
            <div style={{ flex: 1 }} />
            <Card>
                <Eyebrow>How you feel · example</Eyebrow>
                <p style={{ fontFamily: "'Cormorant Garamond',Georgia,serif", fontSize: 30, fontWeight: 500, margin: '4px 0' }}>4 → 6</p>
                <p style={{ fontSize: 12, color: P.mute }}>You score yourself before and after. The numbers are only yours.</p>
            </Card>
        </Phone>
    );
}

export function PathScreen({ className }: { className?: string }) {
    return (
        <Phone className={className} label="Mind Gym path screen: a mountain path with seven steps, showing day 3, step 3 of 7 on The Foothills, with a note that up to two rest days in a row keep your run going.">
            <Eyebrow>Session complete</Eyebrow>
            <Display size={28}>One step higher.</Display>
            <svg viewBox="0 0 220 130" style={{ width: '100%', borderRadius: 18, background: '#E4E0EC', border: `1px solid ${P.line}` }}>
                <path d="M0 130 L50 60 L85 95 L140 25 L220 120 L220 130 Z" fill="#B9B2D1" />
                <path d="M0 130 L40 85 L75 105 L120 70 L170 100 L220 80 L220 130 Z" fill="#8F86B5" />
                <path d="M18 122 C50 108 70 112 92 96 S140 70 178 52" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="3 4" />
                {[[18, 122], [48, 112], [72, 108], [92, 96], [120, 82], [150, 64], [178, 52]].map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={i < 3 ? 5 : 4} fill={i < 3 ? '#C25B3F' : '#fff'} stroke="#25233A" strokeWidth="1" />
                ))}
            </svg>
            <p style={{ fontSize: 12, fontWeight: 600 }}>Day 3 · step 3 of 7 · The Foothills</p>
            <Card>
                <Eyebrow color="#4B4880">Carry this into your day</Eyebrow>
                <p style={{ fontSize: 13, marginTop: 4 }}>One small thing to try today, made for what you shared.</p>
            </Card>
            <p style={{ fontSize: 11, color: P.mute }}>Rest days are fine: up to 2 in a row keep your run going.</p>
        </Phone>
    );
}

// ─── Hero ───────────────────────────────────────────────────────────────────
export function AboutHero() {
    return (
        <section className={`relative overflow-hidden border-b ${GOLD} pt-12 pb-16 md:pt-16 md:pb-20 px-6`}>
            <div className="max-w-6xl mx-auto grid md:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
                <div>
                    <p className={EYEBROW}>Mind Gym · for adults</p>
                    <h1 className="font-[Outfit] text-[clamp(34px,6vw,64px)] font-light leading-[1.05] tracking-tight text-black dark:text-white">
                        One short practice a day for a <span className="font-medium text-[#6B4F66] dark:text-[#C9B3C6]">calmer mind.</span>
                    </h1>
                    <p className={`mt-6 max-w-xl text-lg ${BODY}`}>
                        Open the app, put what is on your mind into a line, do one short practice, and notice how you feel. Come back tomorrow. It starts in one minute, with no sign-up.
                    </p>
                    <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:items-center">
                        <a href={APP_URL} className={PRIMARY}>Try the one-minute practice</a>
                        <a href="#plans" className={SECONDARY}>Free vs membership</a>
                    </div>
                    <p className="mt-4 text-sm text-black/65 dark:text-white/65 max-w-md">
                        Mind Gym is a self-help practice. It is not therapy, and the guide is not a therapist.
                    </p>
                </div>
                <div className="relative mx-auto w-full max-w-[440px] pb-16 md:pb-10">
                    <img
                        src="/marketing/adult-mind-gym-hero@640.webp"
                        width={640}
                        height={640}
                        alt="A woman sitting at a desk with her eyes closed, a pen in her hand and a journal open in front of her, a candle glowing behind."
                        fetchPriority="high"
                        className="w-full h-auto rounded-[32px] border border-black/10 dark:border-white/10 shadow-xl"
                    />
                    <TodayScreen className="absolute -bottom-2 -right-2 sm:-right-8 !w-[190px] sm:!w-[220px] scale-100 origin-bottom-right" />
                </div>
            </div>
        </section>
    );
}

// ─── How a day works ────────────────────────────────────────────────────────
const DAY = [
    { n: '1', title: 'Open', body: 'Open Mind Gym in your browser or on your phone. Your session for today is already chosen.' },
    { n: '2', title: 'One short practice', body: 'About three to five minutes: breathe, look at a thought differently, or let it go. Or start with the one-minute version.' },
    { n: '3', title: 'Feel the change', body: 'Give yourself a score from 1 to 10 before and after, so you can see what the practice did for you today.' },
    { n: '4', title: 'Come back tomorrow', body: 'Your path moves one step. Miss a day or two and your run keeps going; the app asks nothing of you.' },
];
export function HowADayWorks() {
    return (
        <section className={`px-6 py-14 md:py-20 border-b ${GOLD}`}>
            <div className="max-w-6xl mx-auto">
                <p className={`${EYEBROW} text-center`}>How a day works</p>
                <h2 className={`${H2} text-center`}>Small enough to do on a busy day.</h2>
                <ol className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {DAY.map((s) => (
                        <li key={s.n} className="rounded-3xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.04] p-6">
                            <span className="inline-grid place-items-center w-10 h-10 rounded-full bg-[#4A3260] dark:bg-[#C4913A] text-white dark:text-[#1a1410] font-bold" aria-hidden="true">{s.n}</span>
                            <h3 className="mt-4 text-lg font-semibold text-black dark:text-white">{s.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-black/75 dark:text-white/75">{s.body}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}

// ─── Screens ────────────────────────────────────────────────────────────────
export function ScreensSection() {
    return (
        <section className={`px-6 py-14 md:py-20 border-b ${GOLD} bg-[#8C7B8A]/[0.05]`}>
            <div className="max-w-6xl mx-auto">
                <p className={`${EYEBROW} text-center`}>Inside the app</p>
                <h2 className={`${H2} text-center`}>What you will see.</h2>
                <p className={`mt-3 text-center max-w-xl mx-auto ${BODY}`}>Three of the screens from a daily session, redrawn from the app.</p>
                <div className="mt-10 flex flex-col md:flex-row gap-10 md:gap-6 items-center justify-center">
                    {[
                        { el: <TodayScreen />, cap: 'Today’s session is chosen for you. Help is always one tap away.' },
                        { el: <FeelScreen />, cap: 'A 1 to 10 score before and after, so you can see the change.' },
                        { el: <PathScreen />, cap: 'A visible path with a gentle streak: rest days are fine.' },
                    ].map((s) => (
                        <figure key={s.cap} className="flex flex-col items-center gap-4 m-0">
                            {s.el}
                            <figcaption className="max-w-[250px] text-center text-sm text-black/70 dark:text-white/70">{s.cap}</figcaption>
                        </figure>
                    ))}
                </div>
                <p className="mt-8 text-center text-xs text-black/60 dark:text-white/60">Illustrations of the app. The numbers shown are examples.</p>
            </div>
        </section>
    );
}

// ─── Features ───────────────────────────────────────────────────────────────
const FEATURES = [
    { title: 'A one-minute practice', body: 'Type what is on your mind in a line and get one short practice for it straight away. No account, no sign-up.' },
    { title: 'A session chosen for you', body: 'Each day there is one 3 to 5 minute session to “Start today”, picked from your recent days. No menu to scroll through.' },
    { title: 'A guide that remembers', body: 'Share what is on your mind, typed or spoken. An AI guide remembers your recent sessions, so you do not start from zero. It is a self-help tool, not a therapist.' },
    { title: 'Practices that are not just words', body: 'Slow breathing, sorting fact from story, letting thoughts float away like leaves, a kinder way of speaking to yourself, and one small thing to try in real life.' },
    { title: 'A path you can see', body: 'A mountain path of seven steps for each stage. A gentle streak: up to two rest days in a row do not break your run.' },
    { title: '“I need help now”', body: 'A two-minute guided calm practice for anger, panic or a sleepless night. Always free, no account. If you may be in crisis, the app shows who to call.' },
    { title: 'A weekly look back', body: 'A short report of your moods, triggers and what helped, so patterns become easier to see.' },
    { title: 'A reminder, if you want one', body: 'Add a daily event to your own calendar at the time you choose. Optional, and we send nothing.' },
];
export function FeaturesSection() {
    return (
        <section className={`px-6 py-14 md:py-20 border-b ${GOLD}`}>
            <div className="max-w-6xl mx-auto">
                <p className={`${EYEBROW} text-center`}>What it does</p>
                <h2 className={`${H2} text-center`}>Real tools, kept simple.</h2>
                <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {FEATURES.map((f) => (
                        <li key={f.title} className="rounded-3xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.04] p-6">
                            <h3 className="text-base font-semibold text-black dark:text-white">{f.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-black/75 dark:text-white/75">{f.body}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

// ─── Courses and playlists ──────────────────────────────────────────────────
type Lib = { title: string; body: string; img?: { src: string; w: number; h: number; alt: string }; href: string; cta: string };
const LIBRARY: Lib[] = [
    { title: FLAGSHIP.name, body: FLAGSHIP.line, href: FLAGSHIP.href, cta: 'See the course', img: { src: '/SoulfulStudios/Meditation/banner@800.webp', w: 800, h: 320, alt: 'Soulful Meditation Studio: candle, lotus and stacked stones on still water in warm light.' } },
    { title: 'Meditation music', body: 'Playlists for calm, sleep and deep practice, with a sleep timer.', href: '/pricing?select=meditation_music_pass', cta: 'See the music pass', img: { src: '/SoulfulStudios/Meditation/ritual-objects.webp', w: 900, h: 600, alt: 'Singing bowl, lotus, candles, tingsha bells and wind chimes in golden light.' } },
    { title: 'Mantras', body: 'Sacred Indian mantras with a mala counter, sankalp tracker and puja sequences.', href: '/pricing?select=mantra_lifetime_pass', cta: 'See the mantra pass', img: { src: '/marketing/mantras/altar-9-mantras@640.webp', w: 640, h: 360, alt: 'A cream and gold board with nine illustrated mantra cards under a lotus.' } },
    { title: 'Feelings & Emotions course', body: 'A guided video course on meeting strong feelings and breaking the overthinking loop.', href: '/feelingsandemotioncourse', cta: 'See the course' },
];
export function LibrarySection() {
    return (
        <section className={`px-6 py-14 md:py-20 border-b ${GOLD}`}>
            <div className="max-w-6xl mx-auto">
                <p className={`${EYEBROW} text-center`}>Courses and playlists</p>
                <h2 className={`${H2} text-center`}>When you want to go deeper.</h2>
                <p className={`mt-3 text-center max-w-2xl mx-auto ${BODY}`}>
                    All of this is included while you are an Adult Mind Gym member. Each can also be bought on its own, once: see the price on each page.
                </p>
                <div className="mt-10 grid sm:grid-cols-2 gap-5">
                    {LIBRARY.map((l) => (
                        <a key={l.title} href={l.href} className="group relative block rounded-3xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#F4EEF3] dark:bg-[#1c1722] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B4F66]">
                            {l.img && (
                                <img
                                    src={l.img.src}
                                    width={l.img.w}
                                    height={l.img.h}
                                    alt={l.img.alt}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-44 object-cover transition-[filter] duration-500 blur-[2px] md:blur-none md:group-hover:blur-[3px]"
                                />
                            )}
                            <div className="p-6">
                                <h3 className="text-lg font-semibold text-black dark:text-white">{l.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-black/75 dark:text-white/75">{l.body}</p>
                                <span className="mt-4 inline-flex items-center min-h-[44px] text-sm font-semibold text-[#4A3260] dark:text-[#E0B66B] underline underline-offset-4">{l.cta} →</span>
                            </div>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ─── Who it is for ──────────────────────────────────────────────────────────
export function WhoSection() {
    return (
        <section className={`px-6 py-14 md:py-20 border-b ${GOLD}`}>
            <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-5">
                <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.04] p-6 md:p-8">
                    <h2 className="font-[Outfit] text-2xl font-light text-black dark:text-white">Who it is for</h2>
                    <ul className="mt-4 grid gap-3 text-sm text-black/80 dark:text-white/80 leading-relaxed">
                        <li>Adults whose mind will not slow down: overthinking, stress, restless nights.</li>
                        <li>Busy people who want a practice that fits into five minutes.</li>
                        <li>Beginners. You do not need any meditation experience.</li>
                        <li>People who like to see their own progress, in their own numbers.</li>
                    </ul>
                </div>
                <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.04] p-6 md:p-8">
                    <h2 className="font-[Outfit] text-2xl font-light text-black dark:text-white">What it is not</h2>
                    <ul className="mt-4 grid gap-3 text-sm text-black/80 dark:text-white/80 leading-relaxed">
                        <li>Not therapy or medical care, and not a replacement for either. The guide is an AI, not a therapist.</li>
                        <li>Not a promise of any result. Practice helps many people feel calmer, but it affects everyone differently.</li>
                        <li>Not for emergencies. If you may be in danger, call 112. In India, Tele-MANAS is free at 14416.</li>
                    </ul>
                </div>
            </div>
        </section>
    );
}

// ─── Free vs membership ─────────────────────────────────────────────────────
const FREE_ITEMS = [
    'The one-minute practice, with no sign-up',
    '“I need help now”: two minutes for anger, panic or a sleepless night, with no sign-up',
    'The daily session you “Start today”, with your 1 to 10 scores',
    'Your visible path and gentle streak',
    'The weekly look back at your moods, triggers and what helped',
    'An optional daily calendar reminder',
];
const MEMBER_ITEMS = [
    `${FLAGSHIP.name}, the flagship mind-training programme`,
    'Every course, including Feelings & Emotions, while you are a member',
    'All mantras and all meditation music',
    'Journal, Breathe and the full practice library',
];
const Tick = () => <span className="text-[#8A6A45] dark:text-[#C9A877] font-bold" aria-hidden="true">✓</span>;

export function PlansSection() {
    return (
        <section id="plans" className={`px-6 py-14 md:py-20 border-b ${GOLD}`}>
            <div className="max-w-5xl mx-auto">
                <p className={`${EYEBROW} text-center`}>Free vs membership</p>
                <h2 className={`${H2} text-center`}>Start free. Join when it helps.</h2>
                <div className="mt-10 grid md:grid-cols-2 gap-5">
                    <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.04] p-6 md:p-8">
                        <h3 className="text-lg font-semibold text-black dark:text-white">Free, every day</h3>
                        <p className="mt-1 text-xs text-black/65 dark:text-white/65">The first two need no sign-up. The rest need a free account.</p>
                        <ul className="mt-4 grid gap-2.5 text-sm text-black/80 dark:text-white/80">
                            {FREE_ITEMS.map((x) => <li key={x} className="flex gap-3"><Tick />{x}</li>)}
                        </ul>
                        <a href={APP_URL} className={`${SECONDARY} mt-6`}>Open the app</a>
                    </div>
                    <div className="rounded-3xl border-2 border-[#A98A67]/60 bg-[#8C7B8A]/[0.08] p-6 md:p-8">
                        <h3 className="text-lg font-semibold text-black dark:text-white">Adult Mind Gym membership</h3>
                        <p className="mt-1 text-sm text-black/75 dark:text-white/75">
                            <strong className="text-2xl font-semibold text-black dark:text-white">{priceOf('membership_monthly')}</strong> a month, or {priceOf('membership_yearly')} a year
                        </p>
                        <ul className="mt-4 grid gap-2.5 text-sm text-black/80 dark:text-white/80">
                            <li className="flex gap-3"><Tick />Everything that is free, plus:</li>
                            {MEMBER_ITEMS.map((x) => <li key={x} className="flex gap-3"><Tick />{x}</li>)}
                        </ul>
                        <a href="/pricing?select=membership_monthly" className={`${SECONDARY} mt-6`}>See membership plans</a>
                        <p className="mt-3 text-xs text-black/65 dark:text-white/65">
                            {refundOf('membership_monthly')} <a href="/policies#refund" className="underline">Refund policy</a>
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}

// ─── FAQ + closing ──────────────────────────────────────────────────────────
export const FAQ: Array<{ q: string; a: string }> = [
    { q: 'Do I need to sign up?', a: 'No. The one-minute practice and the “I need help now” practices work without an account. A free account keeps your daily session, scores, path and weekly look back.' },
    { q: 'Is the guide a therapist?', a: 'No. The guide is an AI that remembers your recent sessions and suggests short practices. Mind Gym is a self-help tool, not therapy or medical care.' },
    { q: 'What if I miss a day?', a: 'Nothing is lost. Up to two rest days in a row keep your run going.' },
    { q: 'What does membership add?', a: 'The Meditation Course, every course, all mantras and meditation music, plus Journal, Breathe and the full practice library, for as long as you are a member. The daily session stays free.' },
    { q: 'Can I get a refund?', a: 'Yes. Refund terms are shown at checkout and on the refund policy page.' },
];

export function FaqSection() {
    return (
        <section className={`px-6 py-14 md:py-20 border-b ${GOLD}`}>
            <div className="max-w-3xl mx-auto">
                <h2 className={`${H2} text-center`}>Questions</h2>
                <div className="mt-8 grid gap-3">
                    {FAQ.map((f) => (
                        <details key={f.q} className="group rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.04]">
                            <summary className="cursor-pointer list-none min-h-[48px] px-5 py-3 flex items-center justify-between gap-4 font-semibold text-black dark:text-white">
                                {f.q}<span aria-hidden="true" className="transition-transform group-open:rotate-45 text-xl">+</span>
                            </summary>
                            <p className="px-5 pb-4 text-sm leading-relaxed text-black/75 dark:text-white/75">{f.a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function ClosingCta() {
    return (
        <section className={`px-6 py-14 md:py-20 border-b ${GOLD} text-center`}>
            <h2 className={H2}>Take one minute for your mind.</h2>
            <p className={`mt-3 max-w-md mx-auto ${BODY}`}>No sign-up. Just put what is on your mind into a line.</p>
            <a href={APP_URL} className={`${PRIMARY} mt-8`}>Try the one-minute practice</a>
        </section>
    );
}
