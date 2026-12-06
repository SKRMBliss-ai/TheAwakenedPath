import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { usePageSeo } from '../../lib/seo';
import {
    ArrowRight,
    Sparkles,
    BookOpen,
    Loader2,
    Sun,
    Moon,
    Download
} from 'lucide-react';
import presenceGuideImg from '../../assets/presence_guide_cover.png';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getSuggestion, validateEmailLocally, checkMxRecords } from '../../utils/emailValidation';
import { db } from '../../firebase';
import {
    AboutHero, HowADayWorks, ScreensSection, FeaturesSection, LibrarySection,
    WhoSection, PlansSection, FaqSection, ClosingCta, FAQ,
} from './AboutMindGymSections';


// ─── Activity Tracker ─────────────────────────────────────────────────────────
const LOG_URL = 'https://us-central1-awakened-path-2026.cloudfunctions.net/logWebActivity';

function getTrackedEmail(): string {
    if (typeof window === 'undefined') return 'anonymous';
    // Check URL param first (appended by emailClickTracker redirect)
    const params = new URLSearchParams(window.location.search);
    const utmEmail = params.get('utm_email');
    if (utmEmail) return utmEmail.toLowerCase();
    return localStorage.getItem('journal_access_email') || 'anonymous';
}

async function trackActivity(action: string, details = '', emailOverride?: string) {
    try {
        if (import.meta.env.DEV) return; // never let local testing write into production analytics
        const email = emailOverride || getTrackedEmail();
        fetch(LOG_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email,
                action,
                page: typeof window !== 'undefined' ? window.location.pathname : '/aboutmindgym',
                details,
                source: typeof document !== 'undefined' ? document.referrer || 'direct' : 'direct',
            }),
        }).catch(() => {}); // fire and forget — never block UI
    } catch (_) { /* silent */ }
}

// Gold border utility for premium look
const GOLD_BORDER = "border border-[#A98A67]/30 dark:border-[#A98A67]/40";

// ─── Theme Hook ──────────────────────────────────────────────────────────────
const useLandingTheme = () => {
    const [theme, setTheme] = useState<'dark' | 'light'>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('AP_LANDING_THEME');
            if (saved === 'light' || saved === 'dark') return saved;
            // Default to dark
            return 'dark';
        }
        return 'dark';
    });

    useEffect(() => {
        localStorage.setItem('AP_LANDING_THEME', theme);
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [theme]);

    const toggle = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    return { theme, toggle };
};

// ─── Section: 30-Day Journal Download ─────────────────────────────────────────
const JournalDownload = () => {
    const [email, setEmail] = useState('');
    const [suggestion, setSuggestion] = useState<string | null>(null);
    const [status, setStatus] = useState<'idle' | 'checking' | 'submitting' | 'done' | 'error'>('idle');
    const [errorMsg, setErrorMsg] = useState('');
    const [hasAccess, setHasAccess] = useState(false);
    const [accessEmail, setAccessEmail] = useState('');

    useEffect(() => {
        if (typeof window !== 'undefined' && localStorage.getItem('journal_access_granted') === 'true') {
            setHasAccess(true);
            setAccessEmail(localStorage.getItem('journal_access_email') || '');
        }
    }, []);

    const handleEmailChange = (v: string) => {
        setEmail(v);
        setErrorMsg('');
        setSuggestion(getSuggestion(v));
    };

    const handleGrantAccess = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = email.trim().toLowerCase();

        const localError = validateEmailLocally(trimmed);
        if (localError) { setErrorMsg(localError); setStatus('error'); return; }

        setStatus('checking');
        const domain = trimmed.split('@')[1];
        const hasMx = await checkMxRecords(domain);
        if (!hasMx) {
            setErrorMsg(`"${domain}" doesn't appear to have email configured. Please use your real email.`);
            setStatus('error');
            return;
        }

        setStatus('submitting');
        try {
            await addDoc(collection(db, 'waitlist'), {
                email: trimmed,
                source: 'journal_download_gate',
                userAgent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 200) : '',
                mailingList: true,
                createdAt: serverTimestamp(),
            });
            localStorage.setItem('journal_access_granted', 'true');
            localStorage.setItem('journal_access_email', trimmed);
            setAccessEmail(trimmed);
            setHasAccess(true);
            setStatus('done');
            trackActivity('EMAIL_FORM_SUBMIT', 'Submitted email for journal access on /aboutmindgym', trimmed);
        } catch (err) {
            console.error('Email capture failed:', err);
            setErrorMsg('Something went wrong. Please try again.');
            setStatus('error');
        }
    };

    const handleDownloadClick = () => {
        const emailToTrack = accessEmail || email.trim().toLowerCase();
        if (emailToTrack) {
            addDoc(collection(db, 'waitlist'), {
                email: emailToTrack,
                source: 'journal_download_clicked',
                type: 'download',
                mailingList: true,
                createdAt: serverTimestamp(),
            }).catch(() => {});
            trackActivity('JOURNAL_DOWNLOAD', 'Downloaded 30-day journal PDF from /aboutmindgym', emailToTrack);
        }
    };

    return (
        <section id="download" className={`px-6 py-12 md:py-16 border-b ${GOLD_BORDER} bg-[#8C7B8A]/[0.03] dark:bg-[#8C7B8A]/[0.05]`}>
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-8 md:gap-12">
                <div className="flex-1 text-center md:text-left">
                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#8C7B8A]/10 ${GOLD_BORDER} text-[10px] tracking-[0.2em] uppercase font-semibold text-[#8C7B8A] mb-6`}>
                        <BookOpen className="w-3 h-3" />
                        Free Resource
                    </div>
                    <h2 className="font-[Outfit] text-[clamp(28px,4vw,40px)] font-light tracking-tight text-black dark:text-white leading-[1.1]">
                        The 30-Day <br />
                        <span className="font-medium text-[#8C7B8A]">Presence Guide.</span>
                    </h2>
                    <p className="mt-6 text-base text-black/60 dark:text-white/65 leading-relaxed">
                        A beautiful, printable 30-day guided journal to help you begin the practice of witnessing your thoughts. 
                        No app required to start — just a pen and your presence.
                    </p>
                    
                    <div className="mt-8">
                        {!hasAccess ? (
                            <form onSubmit={handleGrantAccess} className="max-w-md">
                                <div className={`flex flex-col sm:flex-row gap-2 p-1.5 rounded-full bg-white dark:bg-white/5 border transition-colors shadow-sm ${
                                    errorMsg ? 'border-red-400/50' : suggestion ? 'border-amber-400/50' : GOLD_BORDER
                                } focus-within:border-[#8C7B8A]/50`}>
                                    <input
                                        type="text"
                                        value={email}
                                        onChange={(e) => handleEmailChange(e.target.value)}
                                        placeholder="Enter email to get access"
                                        autoCapitalize="none"
                                        spellCheck={false}
                                        className="flex-1 bg-transparent px-5 py-2.5 text-sm text-black dark:text-white placeholder:text-black/30 dark:placeholder:text-white/35 focus:outline-none"
                                    />
                                    <button
                                        type="submit"
                                        disabled={status === 'submitting' || status === 'checking'}
                                        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#8C7B8A] hover:bg-[#8C7B8A] disabled:opacity-50 text-[#0c0910] text-sm font-semibold tracking-wide transition-all shadow-sm group"
                                    >
                                        {status === 'checking' ? (
                                            <><Loader2 className="w-4 h-4 animate-spin" /><span>Verifying…</span></>
                                        ) : status === 'submitting' ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <>Get Journal <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" /></>
                                        )}
                                    </button>
                                </div>
                                {suggestion && !errorMsg && (
                                    <div className="mt-2 px-4 py-2 rounded-2xl flex items-center justify-between gap-2"
                                        style={{ background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.25)' }}>
                                        <span className="text-[11px] text-yellow-500 dark:text-yellow-400">Did you mean <strong>{suggestion}</strong>?</span>
                                        <button type="button"
                                            onClick={() => { setEmail(suggestion); setSuggestion(null); setErrorMsg(''); }}
                                            className="text-[10px] font-black uppercase tracking-widest text-yellow-500 dark:text-yellow-400 hover:opacity-70 transition-opacity">
                                            Fix
                                        </button>
                                    </div>
                                )}
                                {errorMsg && (
                                    <p className="mt-2 text-xs text-red-500 ml-4">{errorMsg}</p>
                                )}
                                <p className="mt-3 text-[10px] text-black/40 dark:text-white/40 ml-4 uppercase tracking-widest font-medium">
                                    Instant access to PDF · Free Forever
                                </p>
                            </form>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col sm:flex-row gap-4 items-center justify-center md:justify-start"
                            >
                                <a
                                    href="https://firebasestorage.googleapis.com/v0/b/awakened-path-2026.firebasestorage.app/o/AboutJournal%2FSoulfulIntelligenceStudio-30day_journal.docx.pdf?alt=media"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={handleDownloadClick}
                                    className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#8C7B8A] hover:bg-[#8C7B8A] text-[#0c0910] text-sm font-bold tracking-wide transition-all shadow-lg hover:shadow-[#8C7B8A]/20"
                                >
                                    Download PDF Journal
                                    <Download className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                                </a>
                                <span className="text-xs text-black/65 dark:text-white/65 font-medium">Digital & Printable · Free Forever</span>
                            </motion.div>
                        )}
                    </div>
                </div>
                
                <div className="relative flex-1 max-w-[320px] md:max-w-none">
                    <div className={`aspect-[3/4] rounded-3xl overflow-hidden border-4 border-white dark:border-white/5 shadow-2xl rotate-3 translate-y-4 hover:rotate-0 transition-transform duration-700`}>
                        <img 
                            src={presenceGuideImg} 
                            alt="30 Day Journal Preview" 
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    </div>
                    <div className={`absolute inset-0 aspect-[3/4] rounded-3xl overflow-hidden border border-white/20 shadow-xl -rotate-6 transition-transform duration-700 bg-white/10 backdrop-blur-sm -z-10`} />
                </div>
            </div>
        </section>
    );
};





// ─── Footer ───────────────────────────────────────────────────────────────────
const Footer = () => (
    <footer className={`px-6 py-8 border-t ${GOLD_BORDER}`}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-black/65 dark:text-white/65">
            <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#A98A67]" />
                <span className="tracking-wide">Mind Gym</span>
            </div>
            {/* inline-flex + min-h reaches the 24px minimum tap target
                (WCAG 2.2 §2.5.8); these rendered ~16px tall. */}
            <div className="flex items-center gap-5">
                <a href="/mindgym" className="inline-flex items-center min-h-[44px] hover:text-black dark:hover:text-white transition-colors">Open the app</a>
                <a href="mailto:connect@skrmblissai.in" className="inline-flex items-center min-h-[44px] hover:text-black dark:hover:text-white/70 transition-colors">Contact</a>
            </div>
        </div>
    </footer>
);

export default function AboutJournal() {
    const { theme, toggle } = useLandingTheme();

    usePageSeo({
        title: 'Mind Gym: a one-minute daily practice for a calmer mind',
        description: 'Mind Gym is a daily practice for a calmer mind: a one-minute practice with no sign-up, a 1 to 10 feeling score before and after, a guide that remembers, and a path you can see. Free to start; membership adds the Meditation Course, courses, mantras and music.',
        url: 'https://www.skrmblissai.in/aboutmindgym',
        image: 'https://www.skrmblissai.in/og/mindgym.png',
        jsonLd: [
            {
                '@context': 'https://schema.org',
                '@type': 'WebApplication',
                name: 'Mind Gym',
                url: 'https://www.skrmblissai.in/mindgym',
                applicationCategory: 'HealthApplication',
                operatingSystem: 'Web, any modern browser',
                description: 'A daily self-help practice for a calmer mind: a one-minute practice with no sign-up, feeling scores from 1 to 10, an AI guide that remembers recent sessions, a visible path and a gentle streak. Not therapy or medical care.',
                publisher: { '@type': 'Organization', name: 'Soulful Intelligence Studio', url: 'https://www.skrmblissai.in' },
            },
            {
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
            },
        ],
    });

    // Track page visit once on mount
    useEffect(() => {
        trackActivity('PAGE_VISIT_ABOUT', 'Visited /aboutmindgym');
    }, []);

    return (
        <div
            className={`min-h-screen w-full transition-colors duration-1000 antialiased ${theme === 'dark' ? 'bg-[#0c0910]' : 'bg-[#fcf8f2]'}`}
            style={{
                fontFamily: 'Outfit, system-ui, -apple-system, sans-serif',
            }}
        >
            <header className="fixed top-0 left-0 right-0 z-[110] px-6 py-4 flex items-center justify-between bg-black/10 dark:bg-black/20 backdrop-blur-md border-b border-white/5">
                {/* The only child is a decorative icon, so without an explicit
                    label a screen reader announces this as just "link". */}
                <a href="/aboutmindgym" aria-label="About Mind Gym" className="flex items-center gap-3 text-black/90 dark:text-white/95 hover:text-black dark:hover:text-white transition-all group">
                    <div className={`w-9 h-9 rounded-full bg-[#A98A67]/15 ${GOLD_BORDER} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <Sparkles className="w-4 h-4 text-[#A98A67]" />
                    </div>
                </a>
                <div className="flex items-center gap-8">
                    <button 
                        onClick={toggle}
                        className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-white/5 dark:bg-white/10 ${GOLD_BORDER} text-black/80 dark:text-white/80 hover:text-[#A98A67] transition-all hover:scale-110`}
                        aria-label="Toggle theme"
                    >
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                    <a
                        href="/mindgym"
                        className="inline-flex items-center min-h-[44px] px-2 text-sm text-black/80 dark:text-white/85 hover:text-[#8C7B8A] transition-colors font-bold tracking-wide uppercase"
                    >
                        Sign in
                    </a>
                </div>
            </header>


            <main>
                <AboutHero />
                <HowADayWorks />
                <ScreensSection />
                <FeaturesSection />
                <LibrarySection />
                <WhoSection />
                <PlansSection />
                <FaqSection />
                <ClosingCta />
                <JournalDownload />
            </main>
            <Footer />
        </div>
    );
}
