import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import './SimJourney.css';

// ─────────────────────────────────────────────────────────────────────────────
// Sim's world — migrated in-app from the standalone public/smriti.html so both
// halves of Soulful Intelligence Studio live under the same umbrella / router.
// Narrative content here is written fresh and condensed rather than ported
// verbatim from the original page; structure, real facts and reading list are
// preserved, but the prose itself is paraphrased and considerably shorter.
// ─────────────────────────────────────────────────────────────────────────────

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

const stagger: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
};

// ─── Icon set ────────────────────────────────────────────────────────────────
// Inline SVG line-icons rather than emoji: emoji render as different (often
// cartoonish) glyphs per-platform and cheapen an otherwise editorial layout.
// These are a consistent 1.4px-stroke set that inherits currentColor, and cost
// zero extra network requests — important on slow connections.
const Ico = ({ d, size = 22 }: { d: string; size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {d.split('|').map((seg, i) => <path key={i} d={seg} />)}
    </svg>
);

const ICONS = {
    seed:      'M12 21c0-6 3-9 8-9 0 5-3 8-8 9Z|M12 21c0-6-3-9-8-9 0 5 3 8 8 9Z|M12 21v-4',
    home:      'M3 10.5 12 3l9 7.5|M5 9.5V21h14V9.5|M10 21v-6h4v6',
    plane:     'M10.2 13.8 3 12l18-7-7 18-1.8-7.2Z|M10.2 13.8 21 5',
    rain:      'M7 17a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5a3.75 3.75 0 0 1 .3 7.5|M8 20l-.8 1.6|M12 20l-.8 1.6|M16 20l-.8 1.6',
    book:      'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z|M4 5.5v15',
    lotus:     'M12 20c-4 0-7-2.5-8-5 2.5-1 5 0 6 1 0-3 1-5 2-6 1 1 2 3 2 6 1-1 3.5-2 6-1-1 2.5-4 5-8 5Z',
    compass:   'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z|M14.8 9.2 13 13l-3.8 1.8L11 11l3.8-1.8Z',
    orb:       'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z|M3.6 9h16.8|M3.6 15h16.8|M12 3a14 14 0 0 1 0 18|M12 3a14 14 0 0 0 0 18',
    leaf:      'M4 20C4 11 11 4 20 4c0 9-7 16-16 16Z|M9 15c2-3 5-5 8-6',
    candle:    'M9 21h6V10H9v11Z|M12 10V7|M12 7c1.5-1.2 1.5-2.6 0-4-1.5 1.4-1.5 2.8 0 4Z',
    sparkle:   'M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4L12 3Z',
    drop:      'M12 3.5c3 4 5.5 6.4 5.5 9.5a5.5 5.5 0 1 1-11 0c0-3.1 2.5-5.5 5.5-9.5Z',
    flower:    'M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z|M12 12c-3 0-5 2-5 5 3 0 5-2 5-5Zm0 0c3 0 5 2 5 5-3 0-5-2-5-5Z|M12 12 7.5 9.5M12 12l4.5-2.5',
    butterfly: 'M12 6v12|M12 8C10 4 4 4.5 4 9c0 4 6 4.5 8 1|M12 8c2-4 8-3.5 8 1 0 4-6 4.5-8 1',
    sun:       'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z|M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    moon:      'M20.5 14.3A8.5 8.5 0 1 1 9.7 3.5a6.6 6.6 0 0 0 10.8 10.8Z',
    gear:      'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z|M19.4 14a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V20a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7.5 18.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 4 14a2 2 0 1 1 0-4 1.6 1.6 0 0 0 .7-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 4V4a2 2 0 1 1 4 0 1.6 1.6 0 0 0 2.7.7l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.6 1.6 0 0 0 20 10a2 2 0 1 1 0 4Z',
    dove:      'M21 5c-3 0-5 1.5-6.5 4S11 13 8 13c0 3.5 3 6 6.5 6 4 0 6.5-3 6.5-7V5Z|M8 13 3 18',
    globe:     'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z|M3.6 9h16.8M3.6 15h16.8|M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z',
    infinity:  'M7 9.5c-2 0-3.5 1.1-3.5 2.5S5 14.5 7 14.5c3.5 0 6.5-5 10-5 2 0 3.5 1.1 3.5 2.5S19 14.5 17 14.5c-3.5 0-6.5-5-10-5Z',
    star:      'M12 3.8l2.5 5.4 5.5.7-4 3.9 1 5.6-5-2.8-5 2.8 1-5.6-4-3.9 5.5-.7L12 3.8Z',
    heart:     'M12 20s-7-4.4-7-9.3A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.7C19 15.6 12 20 12 20Z',
    mountain:  'M3 19h18L14 6l-3.5 6.5L8.5 10 3 19Z',
} as const;

const Reveal: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <motion.div
        className={className}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        variants={fadeUp}
    >
        {children}
    </motion.div>
);

const timeline = [
    { icon: ICONS.seed, chip: 'Origin', era: 'Early Years', title: 'A sensitive child', body: 'Deeply attuned to the emotions and energy of everyone around her — a gift, and her first challenge.' },
    { icon: ICONS.home, chip: 'Foundation', era: 'Family', title: 'Learning resilience', body: 'Early hardship at home became her first teacher in quiet, unbreakable inner strength.' },
    { icon: ICONS.plane, chip: 'The Crossing', era: 'Marriage', title: 'India to the UK', body: 'A marriage carried her across oceans — new horizons, and slowly, old pain surfacing in new ways.' },
    { icon: ICONS.rain, chip: 'Darkest Chapter', era: 'Adversity', title: 'Through loss', body: 'Autoimmune illness and pregnancy loss tested her completely. She met it with awareness instead of despair.' },
    { icon: ICONS.book, chip: 'The Spark', era: 'Awakening', title: 'Finding her teacher', body: "Wayne Dyer's writing was the first thing that ever felt fully true. Something in her finally aligned." },
    { icon: ICONS.lotus, chip: 'Living the Teaching', era: 'Today', title: 'Guide & presence teacher', body: 'She now guides others toward presence and emotional freedom — not from theory, but from a life that tested every word of it.' },
];

const teachings = [
    { icon: ICONS.sparkle, name: 'Wayne Dyer', book: 'The Catalyst' },
    { icon: ICONS.leaf, name: 'Eckhart Tolle', book: 'A New Earth' },
    { icon: ICONS.butterfly, name: 'Michael A. Singer', book: 'The Untethered Soul' },
    { icon: ICONS.sun, name: 'Louise Hay', book: 'Heal Your Life' },
    { icon: ICONS.orb, name: 'Linda Howe', book: 'Akashic Records' },
    { icon: ICONS.star, name: 'Robert Schwartz', book: "Your Soul's Plan" },
    { icon: ICONS.mountain, name: 'David Goggins', book: "Can't Hurt Me" },
    { icon: ICONS.moon, name: 'Neville Goddard', book: 'The Power of Awareness' },
    { icon: ICONS.gear, name: 'James Clear', book: 'Atomic Habits' },
    { icon: ICONS.dove, name: 'David R. Hawkins', book: 'Letting Go' },
    { icon: ICONS.compass, name: 'Gabrielle Bernstein', book: 'The Universe Has Your Back' },
    { icon: ICONS.heart, name: 'Sister Shivani', book: 'Inner Peace & Clarity' },
];

const philosophy = [
    { icon: ICONS.leaf, num: '01', title: 'Presence is the practice', body: 'Healing happens now, not in the past or the future — a lived practice, not a theory.' },
    { icon: ICONS.drop, num: '02', title: 'Pain is a doorway', body: 'Her deepest struggles became her clearest teachers.' },
    { icon: ICONS.lotus, num: '03', title: 'Joy as liberation', body: "Real joy isn't the absence of pain — it's the presence of freedom." },
    { icon: ICONS.flower, num: '04', title: 'The body remembers', body: 'What the mind suppresses, the body speaks. Healing means listening to both.' },
];

const impact: { n: string; icon?: string; label: string }[] = [
    { n: '12', label: 'Teachers Who Shaped Her' },
    { n: '', icon: ICONS.globe, label: 'Lives Touched Worldwide' },
    { n: '∞', label: 'Years of Inner Work' },
    { n: '1', label: 'Unshakeable Truth' },
];

interface Props {
    onBack: () => void;
    isDarkMode: boolean;
    onToggleTheme?: () => void;
}

const SIM_HERO_IMAGE = 'https://firebasestorage.googleapis.com/v0/b/awakened-path-2026.firebasestorage.app/o/EmotionAndFeelingsCourse%2FSimWriting.png?alt=media';

const SimJourney: React.FC<Props> = ({ onBack, isDarkMode }) => {
    return (
        <div className={`sim-world ${isDarkMode ? 'sim-dark' : 'sim-light'}`}>
            <div style={{ maxWidth: 1120, margin: '0 auto', padding: '16px 20px 0', display: 'flex', justifyContent: 'flex-start' }}>
                {onBack && (
                    <button onClick={onBack} className="sim-back-btn" style={{ cursor: 'pointer' }}>
                        <ArrowLeft size={14} /> Back to Coin
                    </button>
                )}
            </div>

            {/* Hero */}
            <section className="sim-hero">
                <div className="sim-hero-mesh" />
                <motion.div
                    className="sim-hero-content"
                    initial="hidden"
                    animate="visible"
                    variants={stagger}
                >
                    <motion.div variants={fadeUp} className="sim-hero-portrait-wrapper" style={{ margin: '0 auto 1.75rem', width: '220px', height: '220px', position: 'relative' }}>
                        <div style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '50%',
                            overflow: 'hidden',
                            border: '3px solid var(--gold)',
                            boxShadow: '0 15px 40px rgba(0,0,0,0.2), 0 0 30px rgba(169,138,103,0.3)',
                            background: 'var(--ink2)'
                        }}>
                            <img
                                src={SIM_HERO_IMAGE}
                                alt="Sim writing"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    objectPosition: 'center'
                                }}
                            />
                        </div>
                    </motion.div>

                    <motion.span variants={fadeUp} className="sim-eyebrow">Presence · Healing · Transformation</motion.span>
                    <motion.h1 variants={fadeUp} className="sim-hero-title">SIM</motion.h1>
                    <motion.p variants={fadeUp} className="sim-hero-subtitle">From struggle to stillness — a life lived from the inside out</motion.p>
                    <motion.div variants={fadeUp} className="sim-divider">
                        <span className="sim-divider-line" /><span className="sim-diamond" /><span className="sim-divider-line" />
                    </motion.div>
                    <motion.div variants={fadeUp} className="sim-pillars">
                        {[[ICONS.leaf, 'Presence'], [ICONS.candle, 'Awareness'], [ICONS.lotus, 'Healing'], [ICONS.sparkle, 'Freedom']].map(([icon, label]) => (
                            <div key={label} className="sim-pillar">
                                <span className="sim-pillar-icon"><Ico d={icon} size={26} /></span>
                                <span className="sim-pillar-label">{label}</span>
                            </div>
                        ))}
                    </motion.div>
                </motion.div>
            </section>

            {/* Her Story — condensed narrative */}
            <section className="sim-chapter">
                <Reveal className="sim-bio-grid">
                    <div className="sim-bio-text">
                        <span className="sim-section-label">Her Story</span>
                        <h2 className="sim-section-heading">A quiet<br /><em>becoming</em></h2>
                        <p>
                            Sim was a highly sensitive child, deeply attuned to the emotions and energy around her —
                            a trait that shaped how she read people and relationships long before she had words for it.
                            Difficulty at home taught her resilience early, and a quiet pull toward spirituality became her compass.
                        </p>
                        <p>
                            Marriage carried her from India to the UK, opening new horizons — and slowly surfacing
                            emotional weight she hadn't yet processed. It showed up in her body: autoimmune illness,
                            and a run of pregnancy losses that tested her completely. She held her family together
                            through it, choosing awareness over collapse.
                        </p>
                        <p>
                            Then came Wayne Dyer's writing — the first thing that ever felt fully true. What started
                            as a search for healing became a lasting practice of presence, and eventually, a calling
                            to guide others through the same work.
                        </p>
                    </div>
                    <div className="sim-ornament">
                        <span className="sim-ornament-label">On Her Path</span>
                        <blockquote className="sim-ornament-quote">"Her pain was not a wound to hide — it was a doorway."</blockquote>
                        <div className="sim-ornament-tiles">
                            <div className="sim-tile"><span><Ico d={ICONS.compass} size={26} /></span><small>Inner Compass</small></div>
                            <div className="sim-tile"><span><Ico d={ICONS.orb} size={26} /></span><small>Spiritual Seeker</small></div>
                        </div>
                    </div>
                </Reveal>
            </section>

            {/* Timeline */}
            <section className="sim-timeline">
                <Reveal className="sim-tl-header">
                    <span className="sim-section-label">Her Journey Through Time</span>
                    <h2 className="sim-section-heading sim-center">THE <em>TIMELINE</em></h2>
                </Reveal>
                <div className="sim-tl-list">
                    {timeline.map((t, i) => (
                        <Reveal key={t.title} className={`sim-tl-item ${i % 2 === 0 ? 'sim-tl-left' : 'sim-tl-right'}`}>
                            <div className="sim-tl-dot" />
                            <div className="sim-tl-card">
                                <span className="sim-tl-icon"><Ico d={t.icon} size={22} /></span>
                                <span className="sim-tl-chip">{t.chip} · {t.era}</span>
                                <h3 className="sim-tl-title">{t.title}</h3>
                                <p className="sim-tl-body">{t.body}</p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* Teachings */}
            <section className="sim-teachings">
                <Reveal className="sim-center-block">
                    <span className="sim-section-label">The Library of Her Soul</span>
                    <h2 className="sim-section-heading sim-center">Teachings that <em>shaped her</em></h2>
                    <p className="sim-section-body">Each book a mirror, each teacher a guide — read not just to know, but to live.</p>
                </Reveal>
                <motion.div className="sim-teachings-grid" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={stagger}>
                    {teachings.map((t) => (
                        <motion.div key={t.name} variants={fadeUp} className="sim-teaching-card">
                            <span className="sim-teaching-icon"><Ico d={t.icon} size={24} /></span>
                            <div className="sim-teaching-name">{t.name}</div>
                            <div className="sim-teaching-book">{t.book}</div>
                        </motion.div>
                    ))}
                </motion.div>
            </section>

            {/* Impact */}
            <section className="sim-impact">
                <Reveal className="sim-center-block">
                    <span className="sim-section-label">The Ripple</span>
                    <h2 className="sim-section-heading sim-center">Her <em>impact</em></h2>
                </Reveal>
                <div className="sim-impact-row">
                    {impact.map((i) => (
                        <Reveal key={i.label} className="sim-impact-cell">
                            <div className="sim-impact-n">{i.icon ? <Ico d={i.icon} size={44} /> : i.n}</div>
                            <div className="sim-impact-l">{i.label}</div>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* Philosophy */}
            <section className="sim-philosophy">
                <Reveal className="sim-center-block">
                    <span className="sim-section-label">Her Core Pillars</span>
                    <h2 className="sim-section-heading sim-center">The <em>philosophy</em></h2>
                </Reveal>
                <div className="sim-phil-grid">
                    {philosophy.map((p) => (
                        <Reveal key={p.title} className="sim-phil-cell">
                            <span className="sim-phil-num">{p.num}</span>
                            <span className="sim-phil-icon"><Ico d={p.icon} size={24} /></span>
                            <h3 className="sim-phil-heading">{p.title}</h3>
                            <p className="sim-phil-body">{p.body}</p>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* Mind Gym and courses — wording and prices are the ones already on
                skrmblissai.in (src/features/catalog/catalog.ts); keep them in step. */}
            <section className="sim-offer" aria-labelledby="sim-offer-heading">
                <Reveal className="sim-center-block">
                    <span className="sim-section-label">Practice with Sim</span>
                    <h2 id="sim-offer-heading" className="sim-section-heading sim-center">Mind Gym <em>&amp; courses</em></h2>
                </Reveal>
                <div className="sim-offer-grid">
                    <Reveal className="sim-offer-card sim-offer-main">
                        <h3 className="sim-offer-title">Adult Mind Gym</h3>
                        <p className="sim-offer-body">A few quiet minutes a day for a calmer, clearer mind, with the Meditation Course to train it.</p>
                        <p className="sim-offer-price">&#8377;499 / month &middot; &#8377;4,999 / year</p>
                        <a className="sim-offer-link" href="https://www.skrmblissai.in/mindgym">Start free at Mind Gym</a>
                    </Reveal>
                    <Reveal className="sim-offer-card">
                        <h3 className="sim-offer-title">Feelings &amp; Emotions course</h3>
                        <p className="sim-offer-body">Just this one course, yours to keep. Also included in Adult Mind Gym.</p>
                        <p className="sim-offer-price">&#8377;1,499 once</p>
                        <a className="sim-offer-link" href="https://www.skrmblissai.in/pricing?select=emotion_feelings_course">See the course</a>
                    </Reveal>
                    <Reveal className="sim-offer-card">
                        <h3 className="sim-offer-title">Wisdom Untethered</h3>
                        <p className="sim-offer-body">A journey into the depth of your awareness: spiritual explanations, guided videos and a Practice Room for chapter-based practices.</p>
                        <a className="sim-offer-link" href="https://www.skrmblissai.in/mindgym">Explore in Mind Gym</a>
                    </Reveal>
                </div>
            </section>

            {/* Closing */}
            <section className="sim-closing">
                <span className="sim-closing-emoji"><Ico d={ICONS.lotus} size={54} /></span>
                <Reveal>
                    <blockquote className="sim-closing-quote">
                        She keeps growing while helping others find their way back to <em>the present moment</em>.
                    </blockquote>
                </Reveal>
                <div className="sim-closing-rule" />
                <Reveal>
                    <p className="sim-closing-line">Always learning · Always becoming</p>
                    <p className="sim-closing-sig">SIM</p>
                </Reveal>
                <div className="sim-closing-tags">
                    {[[ICONS.leaf, 'Presence'], [ICONS.candle, 'Awareness'], [ICONS.lotus, 'Inner Freedom']].map(([icon, label]) => (
                        <span key={label} className="sim-closing-tag">
                            <Ico d={icon} size={15} /> {label}
                        </span>
                    ))}
                </div>
                <a href="https://wa.me/918217581238" target="_blank" rel="noreferrer" className="sim-connect-btn">
                    <MessageCircle size={16} /> Connect on WhatsApp
                </a>
            </section>
        </div>
    );
};

export default SimJourney;
