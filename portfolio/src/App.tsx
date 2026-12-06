import { motion, type Variants, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { MousePointer2, ArrowUpRight, MapPin, BriefcaseBusiness, LayoutGrid, CheckCircle2, Bookmark, Mail, X, Sun, Moon, User, ChevronDown, Map, ChevronRight, Hand } from 'lucide-react';
import Resume from './Resume';
import EcosystemMap from './components/EcosystemMap';
import PersonalJourney from './components/PersonalJourney';
import { trackVisitor } from './utils/visitorTracker';
import './hero_video.css';
import './personal.css';
import './components/EcosystemMap.css';
import sartoriaLogo from './assets/sartoria_logo.jpg';
import sartoriaHero from './assets/sartoria_hero.mp4';

const proProfileImage = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768149380/ShrutiPhoto_lgj15k.jpg";
const personalProfileImage = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768394941/605402856_10164601176021579_3537267864411983965_n_zylsfa.jpg";
// (the old raster SKRMBLISS.ai badge is replaced by the <SILogo /> vector mark)
const personalProfileSketch = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768394941/605402856_10164601176021579_3537267864411983965_n_zylsfa.jpg";

const habitTrackerWebClosed = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768162341/AllProdGlimpseWeb_g3uxgr.png";
const habitTrackerMobClosed = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768162620/AllProMobClosed_b5bir1.png";
const habitTrackerMobOpen = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768162728/AllProdOpenMob_helnbw.jpg";
const habitTrackerWebOpen = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768162971/AllProdOpenWeb_y20jcp.jpg";
const habitTrackerLogo = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1767694469/Gemini_Generated_Image_v16bssv16bssv16b_jkwrxc.png";
const cbseLogo = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768213514/cbseLogo_rmbvn9.png";
const laughterLogo = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768214596/Gemini_Generated_Image_h3zwyqh3zwyqh3zw_ht8je5.png";
const innerBalanceLogo = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768215738/Gemini_Generated_Image_y0010by0010by001_cdairp.png";
const innerBalanceLight = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770039160/InnerBalLight_nggvn4.jpg";
const innerBalanceDark = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770039171/InnerBalDark_xmitox.jpg";
const schoolOfBreathLogo = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768214967/Gemini_Generated_Image_eecapseecapseeca_y9pqwx.png";
const schoolOfBreathProdImg = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768216927/sob_u3bifn.jpg";
const skrmLogo = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1762506135/SKRMBlissAILogo1_rzcopu.png";
const habitTrackerLight = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770039266/HabitLight_owsbeo.jpg";
const habitTrackerDark = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770039444/HabitDark_eck1jo.jpg";
const cbseTrackerLight = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770039596/cbseLight_hshczr.jpg";
const cbseTrackerDark = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770039599/cbseDark_krlgpq.jpg";
const dharmaKitchenLight = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770039871/light_yjasv5.jpg";
const dharmaKitchenDark = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770039872/dark_ksgqar.jpg";
const laughAppProdImg = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1764859253/LaughterAppWhiteLabel_zpf5wc.png";
const portalProdImg2 = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1768240658/dark_h9jhcm.jpg";
const ponLight = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1769252788/ponlight_auwvnc.png";
const ponDark = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1769252805/pondark_tv2g2v.png";
const untetheredSoulLight = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1769253027/UnthSoulLight_to1mkm.png";
const untetheredSoulDark = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1769253181/UnthSoulDark_kegg5p.jpg";
const sartoriaCardImg = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770038021/ChatGPT_Image_Feb_2_2026_06_43_30_PM_yjoy9e.png";
const skrmBlissLight = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770038574/SKRMBLissLight_yd3ime.jpg";
const skrmBlissDark = "https://res.cloudinary.com/dfopoyt9v/image/upload/v1770038574/SKRMBLissDark_cxgutd.jpg";
const ramaKitchenVideo = "https://res.cloudinary.com/dfopoyt9v/video/upload/v1769618895/South_Indian_Food_Reel_Generation_h0g2qw.mp4";
const artVaneProdImg = "https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?q=80&w=1974&auto=format&fit=crop";


const projects = [
  {
    logo: skrmLogo,
    name: "SKRM Bliss AI",
    desc: "The foundational hub of the SKRM Bliss ecosystem, serving as a unified gateway for all AI-driven wellness and productivity initiatives. Designed to blend ethereal aesthetics with complex backend logic, it coordinates multiple applications into a single, cohesive user experience focus on mindful growth.",
    link: "https://www.skrmblissai.in",
    darkVideo: skrmBlissDark,
    lightVideo: skrmBlissLight,
    image: skrmBlissDark,
    projectType: "Our own product"
  },
  {
    logo: schoolOfBreathLogo,
    name: "Mindful Breathing",
    desc: "A specialized mobile sanctuary for breathwork and meditative practices. Developed with a high-performance native-first approach, the app features immersive audio-visual guidance, real-time feedback loops, and a robust offline mode for practitioners who seek silence in nature. Features advanced session tracking and personalized routine builders.",
    iosLink: "https://apps.apple.com/us/app/the-school-of-breath/id6736984340",
    androidLink: "https://play.google.com/store/apps/details?id=com.meditatewithabhi.theschoolofbreath&hl=en_IN",
    features: ["Breathwork Guidance", "Native iOS & Android", "Offline Practice Support", "Immersive Audio Systems", "Session History Analytics", "Biometric Feedback Integration"],
    image: schoolOfBreathProdImg,
    projectType: "For a Client"
  },
  {
    logo: laughterLogo,
    name: "Laughter Wellness",
    desc: "A cutting-edge PWA that leverages AI to promote mental wellness through laughter therapy. Using sophisticated laughter detection algorithms, the app gamifies the practice with daily quests, XP progression, and social challenges. This project explores the intersection of bio-feedback and joyful interaction design.",
    link: "https://sumansuneja.com/app",
    label: "View App",
    features: ["AI Laughter Detection", "XP & Gamification", "Daily Challenges", "Bio-Metric Mood Tracking", "PWA Offline Capabilities", "Social Progression Leaderboards"],
    image: laughAppProdImg,
    darkVideo: "https://res.cloudinary.com/dfopoyt9v/video/upload/v1764306359/media_1_qcvke1.mp4",
    lightVideo: "https://res.cloudinary.com/dfopoyt9v/video/upload/v1764306359/media_1_qcvke1.mp4",
    projectType: "For a Client"
  },
  {
    logo: innerBalanceLogo,
    name: "Global Meditation",
    desc: "A real-time global meditation platform that transforms individual practice into a collective experience. Users from across the globe drop into synchronized sessions, visualized through a minimalist, glassmorphic 'presence map'. Built for scale and low latency, it fosters a sense of global community through shared silence.",
    link: "https://inner-balance-1032671267314.us-west1.run.app",
    label: "View App",
    features: ["Global Collective Meditation", "Intuitive Zen UI", "Mindfulness Analytics", "Real-time Presence Tracking", "Synchronized Group Sessions", "Ambient Soundscape Engine"],
    image: innerBalanceDark,
    darkVideo: innerBalanceDark,
    lightVideo: innerBalanceLight,
    projectType: "Our own product"
  },
  {
    logo: habitTrackerLogo,
    name: "Habit Tracker",
    desc: "A high-precision performance architect designed for those who demand granular insights into their daily routines. Featuring complex SVG-based data visualizations, heatmaps, and velocity meters, it goes beyond simple streaks to analyze habit sustainability and environmental triggers. Fully synchronized across the Bliss ecosystem.",
    link: "https://habits-79544639754.us-west1.run.app/#/sheet",
    label: "View App",
    features: ["Streak Management", "Data Visualizations", "Cross-Device Sync", "Sustainable Growth Metrics", "Environmental Factor Analysis", "Custom SVG Heatmap Generators"],
    image: habitTrackerDark,
    darkVideo: habitTrackerDark,
    lightVideo: habitTrackerLight,
    projectType: "Our own product"
  },
  {
    logo: cbseLogo,
    name: "Academic Planner",
    desc: "The ultimate AI-driven academic companion for Grade 10 students. This project revolutionizes study habits by calibrating preparation 'velocity' against actual syllabus depth. Features include real-time progress forecasting, adaptive PYQ mastery modules, and a smart mistake log that uses spaced repetition to ensure retention.",
    link: "https://exam-buddy-47747597006.us-west1.run.app/",
    label: "View App",
    features: ["Real-time Syllabus Tracking", "Exam Readiness Score", "Study Velocity Meter", "PYQ Mastery", "Smart Mistake Log", "NCERT Deep-Dive", "Velocity-Based Progress Forecasting", "Spaced Repetition Integration"],
    image: cbseTrackerDark,
    darkVideo: cbseTrackerDark,
    lightVideo: cbseTrackerLight,
    projectType: "Our own product"
  },
  {
    emoji: "🥘",
    name: "Vegan Culinary",
    desc: "A premium vegan culinary platform that marries traditional flavors with modern interface design. Beyond a simple recipe collection, it features an integrated reservation ecosystem and a bespoke 'mindful cooking' timer. The design system uses earthy tones and cinematic imagery to reflect the philosophy of conscious consumption.",
    link: "https://dharmakitchen.web.app/",
    features: ["Authentic Recipes", "Online Reservations", "Culinary Exploration", "Bespoke Zen Design System", "Mindful Cooking Timers", "Integrated Booking Ecosystem"],
    image: dharmaKitchenDark,
    darkVideo: dharmaKitchenDark,
    lightVideo: dharmaKitchenLight,
    projectType: "For a Client"
  },
  {
    emoji: "🍲",
    name: "Food & Culinary",
    desc: "A spiritual culinary sanctuary dedicated to Sattvic nutrition. This platform integrates traditional Ayurvedic principles with a modern digital interface, featuring seasonal ritual menus and a mindful meal-prep companion.",
    link: "https://ramakrishnakitchen-9dbb1.web.app/",
    label: "Visit Kitchen",
    features: ["Sattvic Menu Integration", "Mindful Nutrition AI", "Ayurvedic Ritual Mapping"],
    image: ramaKitchenVideo,
    darkVideo: ramaKitchenVideo,
    lightVideo: ramaKitchenVideo,
    category: "SPIRITUAL CULINARY HUB",
    projectType: "For a Client"
  },
  {
    logo: sartoriaLogo,
    name: "Luxury Atelier",
    desc: "A cinematic digital boutique for a high-end Milanese tailoring house. This project captures the essence of 'Quiet Luxury' through immersive video backgrounds, bespoke typography, and a refined digital concierge system. Designed to feel like a walk through a private atelier.",
    link: "https://sartoriapura-milano-26.web.app",
    label: "Visit Atelier",
    features: ["Cinematic Hero Narrative", "Custom Artisanal Typography", "Digital Concierge Integration", "High-Fidelity Editorial Visuals", "Fluid Page Transitions", "Responsive Luxury Layouts"],
    image: sartoriaHero,
    websiteImage: sartoriaCardImg,
    category: "LUXURY DIGITAL ATELIER",
    projectType: "For a Client"
  },
  {
    emoji: "🎨",
    name: "Artist Showcase",
    desc: "A high-end minimalist portfolio for contemporary artist Julian Vane. This project captures the interaction between organic form and industrial resilience through immersive GSAP animations, a custom-built Aura Orb interactive component, and a sophisticated theme system. Designed to showcase a diverse range of sculptures and mixed-media masterpieces.",
    link: "https://art-vane-portfolio.web.app",
    label: "Visit Gallery",
    features: ["Immersive GSAP Animations", "Interactive Aura Orb Component", "Dark/Light Mode Sync", "Responsive Masonry Grid", "Magnetic Interaction Design", "High-Fidelity Artistic Showcase"],
    image: artVaneProdImg,
    darkVideo: artVaneProdImg,
    lightVideo: artVaneProdImg,
    category: "CONTEMPORARY ART PORTFOLIO",
    projectType: "For a Client"
  },
  {
    logo: skrmLogo,
    name: "Bliss Gateway",
    desc: "A comprehensive digital gateway for the SKRM Bliss community. This portal serves as the central orchestration layer for user accounts, global platform settings, and ecosystem-wide progress tracking. It provides a seamless entry point for users to manage their wellness journey across all Bliss-integrated tools.",
    link: "https://portal.skrmblissai.in",
    image: portalProdImg2,
    projectType: "Our own product"
  }
];





const ecosystemData = {
  core: "SKRM Bliss AI",
  clusters: {
    "Apps": ["Mindful Breathing", "Global Meditation", "Habit Tracker", "Academic Planner", "Laughter Wellness"],
    "Websites": ["Vegan Culinary", "Bliss Gateway", "Luxury Atelier", "Food & Culinary", "Artist Showcase"]
  }
};

export default function App({ onBack, onEnterSmriti, isDarkMode, onToggleTheme }: {
  onBack?: () => void;
  onEnterSmriti?: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}) {

  const [activeCategory, setActiveCategory] = useState<'PRO' | 'PERSONAL'>('PRO');
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [globalMousePos, setGlobalMousePos] = useState({ x: 0, y: 0 });
  const [isSkrmFlipped, setIsSkrmFlipped] = useState(false);
  const [isPhotoRevealed, setIsPhotoRevealed] = useState(false);
  const [isImageOpen, setIsImageOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showEcosystem, setShowEcosystem] = useState(false);
  const [viewMode, setViewMode] = useState<'MAP' | 'CLASSICAL'>('MAP');
  const [ecosystemTab, setEcosystemTab] = useState<"Apps" | "Websites">("Apps");
  const [deepDiveProject, setDeepDiveProject] = useState<string | null>(null);
  const [isHoveringShowcase, setIsHoveringShowcase] = useState(false);
  const [localMousePos, setLocalMousePos] = useState({ x: 0, y: 0 });
  const [trailIndex, setTrailIndex] = useState(0);
  const [lastTrailPos, setLastTrailPos] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showSidebarBreathing, setShowSidebarBreathing] = useState(false);
  const [showHeroBreathing, setShowHeroBreathing] = useState(false);
  const [sidebarBreathPhase, setSidebarBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [heroBreathPhase, setHeroBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const deepDiveRef = useRef<HTMLDivElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showResume, setShowResume] = useState(false);

  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});



  const toggleFlip = (projectName: string) => {
    setFlippedCards(prev => ({
      ...prev,
      [projectName]: !prev[projectName]
    }));
  };

  const trailImages = projects.map(p => p.image).filter(Boolean) as string[];

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    const handleMouseMove = (e: MouseEvent) => {
      setGlobalMousePos({ x: e.clientX, y: e.clientY });
    };
    const handleHashChange = () => {
      if (window.location.hash === '#resume') {
        setShowResume(true);
      } else {
        setShowResume(false);
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('hashchange', handleHashChange);

    // Initial check
    if (window.location.hash === '#resume') {
      setShowResume(true);
    }

    // Track visitor
    trackVisitor();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // NOTE: the dark-mode body class is owned by main.tsx now (shared across the
  // coin gateway, Shruti's world and Sim's world) — don't set it here too.

  // Auto-scroll to deep dive section when a project is selected
  useEffect(() => {
    if (deepDiveProject) {
      // Small delay to allow AnimatePresence to start entering the DOM if needed
      const timer = setTimeout(() => {
        deepDiveRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [deepDiveProject]);

  // Auto-scroll to showcase when any project expands
  useEffect(() => {
    if (expandedProject) {
      setTimeout(() => {
        const element = document.querySelector('.project-showcase');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 300);
    }
  }, [expandedProject]);


  // Auto-scroll to Ecosystem Section when revealed
  useEffect(() => {
    if (showEcosystem) {
      setTimeout(() => {
        const element = document.querySelector('.ecosystem-section');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 500);
    }
  }, [showEcosystem]);

  const proWords = ["that matter", "with spirit", "for connection", "to inspire"];
  const personalWords = ["breath", "words", "thoughts", "mantras"];
  const typewriterWords = activeCategory === 'PRO' ? proWords : personalWords;

  const [displayText, setDisplayText] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Reset typewriter when category changes
  useEffect(() => {
    setDisplayText("");
    setWordIndex(0);
    setIsDeleting(false);
  }, [activeCategory]);

  useEffect(() => {
    const currentWord = typewriterWords[wordIndex];
    if (!currentWord) return;

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setDisplayText(currentWord.substring(0, displayText.length + 1));
        if (displayText.length === currentWord.length) {
          setTimeout(() => setIsDeleting(true), 1500);
        }
      } else {
        setDisplayText(currentWord.substring(0, displayText.length - 1));
        if (displayText.length === 0) {
          setIsDeleting(false);
          setWordIndex((prev) => (prev + 1) % typewriterWords.length);
        }
      }
    }, isDeleting ? 75 : 125);

    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, wordIndex, typewriterWords]);

  // Sidebar breathing animation cycle
  useEffect(() => {
    if (!showSidebarBreathing) return;

    const phases: Array<'inhale' | 'hold' | 'exhale'> = ['inhale', 'hold', 'exhale'];
    let currentIndex = 0;

    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % phases.length;
      setSidebarBreathPhase(phases[currentIndex]);
    }, 4000);

    return () => clearInterval(interval);
  }, [showSidebarBreathing]);

  // Hero breathing animation cycle
  useEffect(() => {
    if (!showHeroBreathing) return;

    const phases: Array<'inhale' | 'hold' | 'exhale'> = ['inhale', 'hold', 'exhale'];
    let currentIndex = 0;

    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % phases.length;
      setHeroBreathPhase(phases[currentIndex]);
    }, 4000);

    return () => clearInterval(interval);
  }, [showHeroBreathing]);


  const handleShowcaseMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setLocalMousePos({ x, y });

    // Detect movement to trigger image change
    const dist = Math.sqrt(Math.pow(x - lastTrailPos.x, 2) + Math.pow(y - lastTrailPos.y, 2));
    if (dist > 80) { // Distance threshold for trail
      setTrailIndex((prev) => (prev + 1) % trailImages.length);
      setLastTrailPos({ x, y });
    }
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <>
      {showResume ? (
        <Resume />
      ) : (
        <div className={`app-wrapper ${isDarkMode ? 'dark-mode' : ''} ${activeCategory === 'PERSONAL' ? 'personal-mode' : ''}`}>
          <div className="bg-texture-grain"></div>
          <div
            className="magic-light"
            style={{
              transform: `translate(${globalMousePos.x - 400}px, ${globalMousePos.y - 400}px)`
            }}
          ></div>
          {/* Sidebar */}
          <motion.aside className="sidebar" initial={{ x: -100, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
            <div
              className="profile-img-container"
              onClick={() => {
                if (activeCategory === 'PERSONAL') {
                  setShowSidebarBreathing(!showSidebarBreathing);
                  setSidebarBreathPhase('inhale');
                } else {
                  setIsPhotoRevealed(!isPhotoRevealed);
                }
              }}
              style={{ cursor: 'pointer', position: 'relative', perspective: '1000px', border: 'none', background: 'transparent', transform: 'none', WebkitTapHighlightColor: 'transparent' }}
            >
              {/* Breathing Animation Mode for Personal only */}
              {activeCategory === 'PERSONAL' && showSidebarBreathing ? (
                <div style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #2d1f3d 0%, #1a1225 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  position: 'relative',
                  border: '4px solid var(--border-color)'
                }}>
                  {/* Ambient glow */}
                  <div style={{
                    position: 'absolute',
                    width: '150%',
                    height: '150%',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(170, 152, 169, 0.3) 0%, transparent 60%)',
                    animation: 'breathPulse 4s ease-in-out infinite'
                  }} />
                  {/* Breathing sphere */}
                  <motion.div
                    animate={{
                      scale: sidebarBreathPhase === 'inhale' ? 1.3 : sidebarBreathPhase === 'hold' ? 1.3 : 0.7,
                    }}
                    transition={{ duration: 4, ease: 'easeInOut' }}
                    style={{
                      width: '50%',
                      height: '50%',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, rgba(170, 152, 169, 0.8), rgba(179, 158, 181, 0.6))',
                      boxShadow: '0 0 40px rgba(170, 152, 169, 0.6), 0 0 80px rgba(170, 152, 169, 0.3), inset 0 0 20px rgba(255, 255, 255, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 2
                    }}
                  >
                    <div style={{
                      width: '50%',
                      height: '50%',
                      borderRadius: '50%',
                      background: 'radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, transparent 70%)'
                    }} />
                  </motion.div>
                  {/* Phase text */}
                  <motion.span
                    key={sidebarBreathPhase}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{
                      position: 'absolute',
                      bottom: '10%',
                      fontSize: '0.6rem',
                      color: 'rgba(255, 255, 255, 0.8)',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      fontWeight: 700
                    }}>
                    {sidebarBreathPhase === 'inhale' ? 'Inhale' : sidebarBreathPhase === 'hold' ? 'Hold' : 'Exhale'}
                  </motion.span>
                </div>
              ) : (
                <motion.div
                  animate={{ rotateY: isPhotoRevealed ? 180 : 0 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d' }}
                >
                  {/* Front: Sketch/Photo */}
                  <div style={{
                    backfaceVisibility: 'hidden',
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '4px solid var(--border-color)',
                    boxShadow: '0 15px 35px rgba(0,0,0,0.1)'
                  }}>
                    <img
                      src={activeCategory === 'PRO' ? proProfileImage : personalProfileSketch}
                      alt="Shruti"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transform: activeCategory === 'PRO' ? 'scale(1)' : 'scale(1.5)',
                        objectPosition: activeCategory === 'PRO' ? 'center 10%' : 'center 70%'
                      }}
                    />
                    <div className="profile-tap-hint">Tap me</div>
                  </div>

                  {/* Back: Real Photo */}
                  <div style={{
                    backfaceVisibility: 'hidden',
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '4px solid var(--border-color)',
                    transform: 'rotateY(180deg)',
                    boxShadow: '0 15px 35px rgba(0,0,0,0.1)'
                  }}>
                    <img
                      src={activeCategory === 'PRO' ? proProfileImage : personalProfileImage}
                      alt="Shruti"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transform: 'scale(1)',
                        objectPosition: 'center 10%',
                        maskImage: 'radial-gradient(circle at center, black 40%, transparent 95%)',
                        WebkitMaskImage: 'radial-gradient(circle at center, black 40%, transparent 95%)'
                      }}
                    />
                  </div>
                </motion.div>
              )}
            </div>
            {activeCategory === 'PRO' && (
              <div className="experience-tag"><BriefcaseBusiness size={16} /> Open to Collaborate</div>
            )
            }
            <div className="user-info">
              <h2 className="user-name">Shruti</h2>

              <div className="mode-switcher-container">
                <div className="mode-switcher">
                  <button
                    className={`mode-btn ${activeCategory === 'PRO' ? 'active' : ''}`}
                    onClick={() => setActiveCategory('PRO')}
                  >
                    <BriefcaseBusiness size={14} /> Pro
                  </button>
                  <button
                    className={`mode-btn ${activeCategory === 'PERSONAL' ? 'active' : ''}`}
                    onClick={() => setActiveCategory('PERSONAL')}
                  >
                    <Sun size={14} style={{ fill: activeCategory === 'PERSONAL' ? 'currentColor' : 'none' }} /> Personal
                  </button>
                </div>
              </div>

              <div className="location-tag"><MapPin size={14} /> Bangalore, India</div>
              <p style={{ marginTop: '0.5rem', fontWeight: 600 }}>
                {activeCategory === 'PRO' ? 'Product Builder & Designer' : 'Wellness Enthusiast & Creative Soul'}
              </p>
            </div>
            <div className="sidebar-nav">
              <button
                className="sidebar-theme sidebar-btn"
                onClick={onToggleTheme}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                  <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{isDarkMode ? 'Light' : 'Dark'}</span>
                </div>
                <div className="theme-toggle-visual">
                  <div className="theme-toggle-knob"></div>
                </div>
              </button>

              {activeCategory === 'PRO' && (
                <>
                  <a href="#about" className="sidebar-btn" data-label="Journey" style={{ color: 'var(--text-color)' }}>
                    <CheckCircle2 size={22} />
                  </a>
                  <a href="#work" className="sidebar-btn btn-portfolio" data-label="Portfolio">
                    <LayoutGrid size={22} />
                  </a>
                </>
              )}
              <a href="mailto:connect@skrmblissai.in" className="sidebar-btn" data-label="Contact Me" style={{ color: 'var(--text-color)' }}>
                <Mail size={22} />
              </a>
              <button className="sidebar-btn" onClick={() => window.print()} data-label="Save Portfolio" style={{ color: 'var(--text-color)' }}>
                <Bookmark size={22} />
              </button>
            </div>
          </motion.aside >

          {/* Main Layout */}
          < div className="main-layout" >
            <header>
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="header-left">
                {onBack ? (
                  <button
                    onClick={onBack}
                    className="back-to-coin-btn"
                    aria-label="Back to Coin"
                    title="Back to Coin"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                    <span>Back to Coin</span>
                  </button>
                ) : (
                  <MousePointer2 fill="currentColor" size={32} />
                )}
                <button
                  className="mobile-theme-toggle"
                  onClick={onToggleTheme}
                  aria-label="Toggle Theme"
                >
                  {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <button
                  className="mobile-theme-toggle mobile-mode-toggle"
                  onClick={() => setActiveCategory(activeCategory === 'PRO' ? 'PERSONAL' : 'PRO')}
                  aria-label="Toggle Mode"
                  title={activeCategory === 'PRO' ? "Switch to Personal Me" : "Switch to Professional Profile"}
                >
                  {activeCategory === 'PRO' ? <User size={20} /> : <BriefcaseBusiness size={20} />}
                </button>
              </motion.div>
              <nav className="main-nav">
                {activeCategory === 'PRO' && (
                  <>
                    <a href="#work" className="nav-link">Work</a>
                    <a href="#playground" className="nav-link">Playground</a>
                    <a href="#about" className="nav-link">About Me</a>
                  </>
                )}
                <a href="#resume" className="nav-link resume-link" onClick={() => setShowResume(true)}>
                  <span>Resume</span>
                  <ArrowUpRight size={16} />
                </a>
              </nav>
            </header>

            <main>
              <>
                {activeCategory === 'PERSONAL' && (
                  <motion.div
                    key="personal-mode"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    variants={containerVariants}
                    className="mode-content-wrapper"
                  >
                    <motion.div variants={itemVariants} className="journal-section hero-glass">
                      <div className="bg-glow-orb glow-blue" style={{ width: '400px', height: '400px', top: '-100px', right: '-100px', opacity: 0.1, animationDelay: '0s' }}></div>
                      <div className="bg-glow-orb glow-purple" style={{ width: '300px', height: '300px', bottom: '-50px', left: '-50px', opacity: 0.1, animationDelay: '2s' }}></div>
                      <div className="bg-glow-orb glow-green" style={{ position: 'absolute', width: '250px', height: '250px', top: '40%', right: '20%', background: 'radial-gradient(circle, rgba(100, 255, 218, 0.15) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(40px)', opacity: 0.08, animationDelay: '5s' }}></div>
                      <div className="category-tag"><Sun size={14} /> EXPLORING LIFE</div>
                      <h1 className="hero-title serif" style={{ margin: '1rem 0 2rem', position: 'relative', zIndex: 1 }}>
                        A wanderer at heart who believes <br />
                        <span className="italic highlight">in the power of {displayText}</span>
                        <span className="typewriter-caret">|</span>
                      </h1>
                      <p className="journal-p" style={{ fontStyle: 'italic', color: 'var(--text-color)', opacity: 0.8, position: 'relative', zIndex: 1 }}>
                        Creating digital sanctuaries for the modern soul. Beyond code and pixels, I'm deeply rooted in meditation, breathwork, and conscious living.
                      </p>
                    </motion.div>

                    {/* Personal Hero Profile Card */}
                    <motion.div
                      variants={itemVariants}
                      className="hero-video-container"
                      onClick={() => { setShowHeroBreathing(!showHeroBreathing); setHeroBreathPhase('inhale'); }}
                      style={{ cursor: 'pointer', perspective: '1000px', WebkitTapHighlightColor: 'transparent' }}
                    >
                      <div className="hero-pulse-glow"></div>
                      {/* Breathing Animation Mode for Hero */}
                      {showHeroBreathing ? (
                        <div style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #2d1f3d 0%, #1a1225 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          position: 'relative'
                        }}>
                          {/* Ambient glow */}
                          <div style={{
                            position: 'absolute',
                            width: '150%',
                            height: '150%',
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, rgba(170, 152, 169, 0.3) 0%, transparent 60%)',
                            animation: 'breathPulse 4s ease-in-out infinite'
                          }} />
                          {/* Breathing sphere */}
                          <motion.div
                            animate={{
                              scale: heroBreathPhase === 'inhale' ? 1.3 : heroBreathPhase === 'hold' ? 1.3 : 0.7,
                            }}
                            transition={{ duration: 4, ease: 'easeInOut' }}
                            style={{
                              width: '40%',
                              height: '40%',
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, rgba(170, 152, 169, 0.8), rgba(179, 158, 181, 0.6))',
                              boxShadow: '0 0 60px rgba(170, 152, 169, 0.6), 0 0 120px rgba(170, 152, 169, 0.3), inset 0 0 30px rgba(255, 255, 255, 0.2)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              zIndex: 2
                            }}
                          >
                            <div style={{
                              width: '50%',
                              height: '50%',
                              borderRadius: '50%',
                              background: 'radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, transparent 70%)'
                            }} />
                          </motion.div>
                          {/* Phase text */}
                          <motion.span
                            key={heroBreathPhase}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={{
                              position: 'absolute',
                              bottom: '15%',
                              fontSize: '1.2rem',
                              color: 'rgba(255, 255, 255, 0.9)',
                              letterSpacing: '0.2em',
                              textTransform: 'uppercase',
                              fontWeight: 700,
                              fontFamily: 'var(--font-serif)',
                              fontStyle: 'italic'
                            }}
                          >
                            {heroBreathPhase === 'inhale' ? 'Breathe In' : heroBreathPhase === 'hold' ? 'Hold' : 'Breathe Out'}
                          </motion.span>
                          {/* Tap to close hint */}
                          <span style={{
                            position: 'absolute',
                            bottom: '5%',
                            fontSize: '0.7rem',
                            color: 'rgba(255, 255, 255, 0.5)'
                          }}>Tap to close</span>
                        </div>
                      ) : (
                        <>
                          <AnimatePresence>
                            {!isSkrmFlipped && (
                              <motion.div
                                className="hero-tap-bubble"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                              >
                                Tap on me
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <motion.div
                            animate={{ rotateY: isSkrmFlipped ? 180 : 0 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d', background: 'transparent' }}
                          >
                            {/* Front Side: Personal Sketch/Image */}
                            <div style={{ backfaceVisibility: 'hidden', position: 'absolute', width: '100%', height: '100%', background: 'transparent' }}>
                              <div className="hero-video-frame" style={{ overflow: 'hidden' }}>
                                <img
                                  src={personalProfileSketch}
                                  alt="Personal Sketch"
                                  className="hero-video-content no-invert"
                                  style={{ width: '120%', height: '120%', objectFit: 'cover', transform: 'scale(1.2)', objectPosition: 'center 80%' }}
                                />
                              </div>
                              <div className="hero-video-label">EXPLORER LIFE</div>
                            </div>

                            {/* Back Side: Personal Photo */}
                            <div
                              style={{
                                backfaceVisibility: 'hidden',
                                position: 'absolute',
                                width: '100%',
                                height: '100%',
                                transform: 'rotateY(180deg)',
                                background: 'transparent',
                              }}
                            >
                              <div className="hero-video-frame" style={{ overflow: 'hidden' }}>
                                <img
                                  src={personalProfileImage}
                                  alt="Shruti Personal"
                                  className="hero-video-content no-invert"
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover'
                                  }}
                                />
                              </div>
                              <div className="hero-video-label">PERSONAL SOUL</div>
                            </div>
                          </motion.div>
                        </>
                      )}
                    </motion.div>

                    <div className="signature-container">
                      <div className="signature-text">Shruti</div>
                    </div>

                    <PersonalJourney
                      isDarkMode={isDarkMode}
                      itemVariants={itemVariants}
                      personalProfileSketch={personalProfileSketch}
                      personalProfileImage={personalProfileImage}
                      ponDark={ponDark}
                      ponLight={ponLight}
                      untetheredSoulDark={untetheredSoulDark}
                      untetheredSoulLight={untetheredSoulLight}
                      setPreviewImage={setPreviewImage}
                    />
                  </motion.div>
                )}

                {activeCategory === 'PRO' && (
                  <motion.div variants={containerVariants} initial="hidden" animate="visible" style={{ display: 'flex', flexDirection: 'column' }}>
                    {/* Hero Card */}
                    <motion.div variants={itemVariants} className="journal-section hero-glass">
                      <div className="bg-glow-orb glow-blue" style={{ width: '400px', height: '400px', top: '-100px', right: '-100px', opacity: 0.1 }}></div>
                      <div className="bg-glow-orb glow-purple" style={{ width: '300px', height: '300px', bottom: '-50px', left: '-50px', opacity: 0.1 }}></div>
                      <div className="category-tag"><BriefcaseBusiness size={14} /> BUILDING TECH</div>
                      <h1 className="hero-title serif" style={{ margin: '1rem 0 2rem', position: 'relative', zIndex: 1 }}>
                        Hi, I'm on a journey of building things <br />
                        <span className="italic highlight">{displayText}</span>
                        <span className="typewriter-caret">|</span>
                      </h1>
                      <p className="journal-p" style={{ fontStyle: 'italic', color: 'var(--text-color)', opacity: 0.7, position: 'relative', zIndex: 1 }}>
                        Passionate product builder with 20 years of experience blending enterprise logic with human-centric design.
                      </p>
                    </motion.div>

                    {/* Animation Hero - 3D Flip Card */}
                    <motion.div
                      variants={itemVariants}
                      className="hero-video-container"
                      onClick={() => setIsSkrmFlipped(!isSkrmFlipped)}
                      style={{ cursor: 'pointer', perspective: '1000px', WebkitTapHighlightColor: 'transparent' }}
                    >
                      <div className="hero-pulse-glow"></div>
                      {/* Tap Me Bubble */}
                      {!isSkrmFlipped && (
                        <motion.div
                          className="hero-tap-bubble"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                        >
                          Tap on me
                        </motion.div>
                      )}

                      <motion.div
                        animate={{ rotateY: isSkrmFlipped ? 180 : 0 }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d', background: 'transparent' }}
                      >
                        {/* Front Side: Video */}
                        <div style={{ backfaceVisibility: 'hidden', position: 'absolute', width: '100%', height: '100%', background: 'transparent' }}>
                          <div className="hero-video-frame" style={{ overflow: 'hidden' }}>
                            <video
                              src="https://res.cloudinary.com/dfopoyt9v/video/upload/v1768155718/ShGif_w2hggk.mp4"
                              autoPlay
                              muted
                              loop
                              playsInline
                              className="hero-video-content"
                            />
                          </div>
                          <div className="hero-video-label">SKRMBliss.ai</div>
                        </div>

                        {/* Back Side: Profile Photo */}
                        <div
                          style={{
                            backfaceVisibility: 'hidden',
                            position: 'absolute',
                            width: '100%',
                            height: '100%',
                            transform: 'rotateY(180deg)',
                            background: 'transparent',
                          }}
                        >
                          <div className="hero-video-frame" style={{ overflow: 'hidden' }}>
                            <img
                              src={proProfileImage}
                              alt="Shruti"
                              className="hero-video-content no-invert"
                              style={{
                                objectFit: 'cover',
                                transform: 'scale(1.05)',
                                maskImage: 'radial-gradient(circle at center, black 40%, transparent 85%)',
                                WebkitMaskImage: 'radial-gradient(circle at center, black 40%, transparent 85%)',
                                filter: 'contrast(1.05) saturate(1.1)'
                              }}
                            />
                          </div>
                          <div className="hero-video-label">Shruti</div>
                        </div>
                      </motion.div>
                    </motion.div>

                    <div className="signature-container">
                      <div className="pro-signature">skrmbliss.ai</div>
                    </div>

                    {/* About Section */}
                    <motion.div variants={itemVariants} className="journal-section hero-glass section-spacing" id="about" style={{ position: 'relative', overflow: 'hidden' }}>
                      <div className="bg-glow-orb" style={{
                        width: '400px',
                        height: '400px',
                        top: '-50px',
                        right: '-100px',
                        background: 'radial-gradient(circle, rgba(179, 158, 181, 0.25) 0%, transparent 70%)',
                        zIndex: 0,
                        opacity: 0.6
                      }}></div>
                      <div className="bg-glow-orb" style={{
                        width: '350px',
                        height: '350px',
                        bottom: '-50px',
                        left: '-100px',
                        background: 'radial-gradient(circle, rgba(170, 152, 169, 0.2) 0%, transparent 70%)',
                        zIndex: 0,
                        opacity: 0.5
                      }}></div>
                      <span className="journal-date" style={{ position: 'relative', zIndex: 1 }}>Genesis & Craft</span>
                      <h2 className="journal-title" style={{ position: 'relative', zIndex: 1 }}>Building with Intent</h2>
                      <p className="journal-p" style={{ position: 'relative', zIndex: 1 }}>
                        Passionate product builder with extensive experience blending enterprise logic with human-centric design.
                        While my corporate path was diverse, my dedicated journey into independent product creation found its true genesis at <span className="highlight">SKRMBliss.ai</span>, where wellness meets agentic innovation.
                      </p>

                      {/* Twin Souls — the studio behind the work */}
                      <div style={{ marginTop: '3rem', position: 'relative', zIndex: 1 }}>
                        <span className="journal-date" style={{ color: 'var(--text-color)', fontWeight: 600 }}>By Twin Souls</span>
                        <p className="journal-p" style={{ marginTop: '0.75rem' }}>
                          <span className="highlight">Soulful Intelligence Studio</span> is built by two souls — two sides of the same coin. Where I bring the systems and the craft, my partner brings the presence and the stillness. Together, technology and inner awareness meet.
                        </p>
                        <div className="corporate-experience-grid" style={{ marginTop: '1.5rem' }}>
                          <motion.div className="corporate-card" style={{ padding: '1.2rem', alignItems: 'flex-start' }} whileHover={{ y: -6 }}>
                            <div className="corporate-logo-box" style={{ width: '56px', height: '56px', borderRadius: '50%', overflow: 'hidden', padding: 0 }}>
                              <img src={proProfileImage} alt="Shruti" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div className="corporate-info">
                              <strong>Shruti</strong>
                              <span style={{ display: 'block', marginTop: '0.35rem', textTransform: 'none', letterSpacing: 'normal', lineHeight: 1.5 }}>
                                Product Builder · Systems &amp; Automation<br />App &amp; Web Engineering · Creative Production
                              </span>
                            </div>
                          </motion.div>
                          <motion.button
                            type="button"
                            onClick={() => onEnterSmriti?.()}
                            className="corporate-card"
                            style={{ padding: '1.2rem', alignItems: 'flex-start', textDecoration: 'none', color: 'inherit', textAlign: 'left', cursor: 'pointer', border: 'none' }}
                            whileHover={{ y: -6 }}
                          >
                            <div className="corporate-logo-box" style={{ width: '56px', height: '56px', borderRadius: '50%', overflow: 'hidden', padding: 0 }}>
                              <img src={`${import.meta.env.BASE_URL}smriti.jpg`} alt="Sim" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div className="corporate-info">
                              <strong>Sim</strong>
                              <span style={{ display: 'block', marginTop: '0.35rem', textTransform: 'none', letterSpacing: 'normal', lineHeight: 1.5 }}>
                                Presence &amp; Awareness Guide · Teacher &amp; Facilitator<br />Inner Transformation · Mind &amp; Consciousness
                              </span>
                            </div>
                          </motion.button>
                        </div>
                      </div>

                      <div style={{ marginTop: '3rem', position: 'relative', zIndex: 1 }}>
                        <span className="journal-date" style={{ color: 'var(--text-color)', fontWeight: 600 }}>Experience Includes:</span>
                        <div className="corporate-experience-grid">
                          {[
                            { name: 'Walmart', logo: 'https://res.cloudinary.com/dfopoyt9v/image/upload/v1769243827/Walmart_spark__2025.svg_xtqecp.png', role: 'Global Tech' },
                            { name: 'Deloitte', logo: 'https://res.cloudinary.com/dfopoyt9v/image/upload/v1769243827/deloitte-logo-deloitte-11563208578meecmuosyp_xs5vnh.png', role: 'Enterprise Strategy' },
                            { name: 'Infosys', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Infosys_logo.svg/512px-Infosys_logo.svg.png', role: 'Digital Transformation' }
                          ].map((company) => (
                            <motion.div
                              key={company.name}
                              className="corporate-card"
                              whileHover={{ y: -10, scale: 1.02 }}
                            >
                              <div className="corporate-logo-box">
                                <img src={company.logo} alt={company.name} />
                              </div>
                              <div className="corporate-info">
                                <strong>{company.name}</strong>
                                <span>{company.role}</span>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </motion.div>

                    {/* Work Section */}
                    <motion.div variants={itemVariants} className="journal-section hero-glass section-spacing" id="work">
                      <div className="infinite-canvas-card">
                        <div className="bg-glow-orb glow-peach" style={{ width: '450px', height: '450px', top: '10%', right: '-150px', opacity: 0.3 }}></div>
                        <div className="bg-glow-orb glow-mint" style={{ width: '400px', height: '400px', bottom: '10%', left: '-150px', opacity: 0.3 }}></div>
                        <span className="journal-date">What I've Built</span>
                        <div className="work-header-flex">
                          <h2 className="journal-title">From Enterprise Logic to Human Healing </h2>

                        </div>
                        <p className="selected-works-desc">
                          My background is in building powerful systems for corporate giants. But I saw an even greater opportunity: empowering the incredible potential of the human mind to navigate the modern world. SKRMBliss.ai is an attempt to offer professional-grade tools designed to help you unlock your full potential
                        </p>
                        <div className="journey-wrapper">
                          <motion.div
                            className="journey-cta-box"
                            whileHover={{
                              scale: 1.05,
                              boxShadow: isDarkMode ? "0 25px 50px rgba(169,138,103, 0.4)" : "0 20px 40px rgba(170, 152, 169, 0.3)"
                            }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              setExpandedProject(expandedProject === "Habit Tracker" ? null : "Habit Tracker");
                              setIsImageOpen(false);
                              setShowEcosystem(false);
                            }}
                            initial={{ y: 0 }}
                            animate={{ y: [0, -6, 0] }}
                            transition={{
                              duration: 4,
                              repeat: Infinity,
                              ease: "easeInOut"
                            }}
                          >
                            {!isMobile && (
                              <motion.div
                                className="click-me-text"
                                initial={{ y: 0, opacity: 0 }}
                                animate={{ y: -65, opacity: 1 }}
                                transition={{ duration: 0.8 }}
                                style={{
                                  position: 'absolute',
                                  left: '50%',
                                  transform: 'translateX(-50%) translateZ(0)',
                                  top: 0,
                                  fontSize: '0.7rem',
                                  width: 'max-content',
                                  pointerEvents: 'none',
                                  background: isDarkMode ? 'var(--gold-2)' : 'var(--lavender-4)',
                                  color: isDarkMode ? '#000' : '#fff',
                                  boxShadow: isDarkMode ? '0 10px 20px rgba(169,138,103, 0.3)' : '0 10px 20px rgba(0,0,0,0.1)'
                                }}
                              >
                                START HERE
                              </motion.div>
                            )}
                            <span>CLICK TO KNOW MY JOURNEY</span>
                            <motion.div
                              animate={{ y: [0, 5, 0] }}
                              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                            >
                              <ChevronDown size={24} className="journey-arrow" />
                            </motion.div>
                          </motion.div>
                          <div className="journey-indicator-arrows">
                            {[1, 2, 3].map((i) => (
                              <ChevronDown key={i} size={28} strokeWidth={4} className={`indicator-arrow arrow-${i}`} />
                            ))}
                          </div>
                        </div>

                        {/* Expanded Showcase Section */}
                        <AnimatePresence>
                          {expandedProject === "Habit Tracker" && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className={`project-showcase ${isImageOpen ? 'showcase-open' : 'showcase-closed'}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (isImageOpen) {
                                  setShowEcosystem(!showEcosystem);
                                } else {
                                  setIsImageOpen(true);
                                }
                              }}
                              onMouseEnter={() => setIsHoveringShowcase(true)}
                              onMouseLeave={() => setIsHoveringShowcase(false)}
                              onMouseMove={handleShowcaseMouseMove}
                            >
                              {!isImageOpen && !isMobile && (
                                <svg viewBox="0 0 1200 400" className="curved-text-svg" style={{ overflow: 'visible' }}>
                                  <path id="curvePath" d="M50,350 Q600,-50 1150,350" fill="transparent" />
                                  <text>
                                    <textPath xlinkHref="#curvePath" startOffset="50%" textAnchor="middle" className="curved-text-content">
                                      Unboxing the Creative Process
                                    </textPath>
                                  </text>
                                </svg>
                              )}
                              <div className="showcase-inner">
                                <img
                                  src={isImageOpen ? (isMobile ? habitTrackerMobOpen : habitTrackerWebOpen) : (isMobile ? habitTrackerMobClosed : habitTrackerWebClosed)}

                                  alt="Showcase"
                                  className="showcase-image"
                                />
                                <div className="showcase-overlay">
                                  {!isImageOpen && !isMobile && (
                                    <motion.div
                                      className="click-me-text"
                                      initial={{ opacity: 0, scale: 0.8 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      style={{
                                        position: 'absolute',
                                        top: '35%',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        background: '#000',
                                        color: '#fff',
                                        padding: '1rem 2rem',
                                        border: '2px solid var(--teal-accent)',
                                        boxShadow: '0 0 30px rgba(0, 201, 191, 0.4)',
                                        zIndex: 10
                                      }}
                                    >
                                      UNBOX THE PROCESS
                                    </motion.div>
                                  )}
                                  <motion.div
                                    className="click-me-text"
                                    animate={{ y: [0, -10, 0] }}
                                    transition={{
                                      repeat: Infinity,
                                      duration: 1.5,
                                      ease: "easeInOut"
                                    }}
                                  >
                                    <MousePointer2 size={14} /> {isImageOpen ? (showEcosystem ? 'Collapse Map' : (isMobile ? 'Click to Open Map' : 'Hover for Trail • Click for Ecosystem Map')) : 'Click to Open'}
                                  </motion.div>
                                </div>

                                {/* Scroll Indicator Arrows - Only shown when unboxed */}
                                {isImageOpen && (
                                  <div className="showcase-scroll-indicator">
                                    <ChevronDown className="indicator-arrow arrow-1" size={36} strokeWidth={4} />
                                    <ChevronDown className="indicator-arrow arrow-2" size={36} strokeWidth={4} />
                                    <ChevronDown className="indicator-arrow arrow-3" size={36} strokeWidth={4} />
                                  </div>
                                )}

                                <AnimatePresence>
                                  {isHoveringShowcase && !isMobile && isImageOpen && (
                                    <motion.div
                                      className="showcase-lens"
                                      initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
                                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                      exit={{ opacity: 0, scale: 0.5 }}
                                      key={trailIndex} // Forces re-animation when image changes
                                      style={{
                                        left: localMousePos.x,
                                        top: localMousePos.y,
                                        width: '220px',
                                        height: '220px',
                                        padding: '10px'
                                      }}
                                    >
                                      <div style={{
                                        width: '100%',
                                        height: '100%',
                                        borderRadius: '50%',
                                        overflow: 'hidden',
                                        border: '2px solid rgba(255,255,255,0.8)',
                                        boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                                      }}>
                                        {trailImages[trailIndex]?.endsWith('.mp4') ? (
                                          <video
                                            src={trailImages[trailIndex]}
                                            autoPlay
                                            muted
                                            loop
                                            playsInline
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                          />
                                        ) : (
                                          <motion.img
                                            src={trailImages[trailIndex]}
                                            alt="Trail"
                                            initial={{ scale: 1.5 }}
                                            animate={{ scale: 1 }}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                          />
                                        )}
                                      </div>
                                      <div className="lens-text" style={{
                                        position: 'absolute',
                                        bottom: '-30px',
                                        background: 'rgba(0,0,0,0.8)',
                                        padding: '4px 12px',
                                        borderRadius: '20px',
                                        whiteSpace: 'nowrap'
                                      }}>
                                        {projects[trailIndex]?.name}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Ecosystem Map Section */}
                        <AnimatePresence>
                          {showEcosystem && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="ecosystem-section"
                              id="ecosystem-map"
                            >
                              <div style={{ marginBottom: '4rem', maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
                                <span className="journal-date">CRAFTED EXPERIENCES</span>
                                <h2 className="journal-title">Ecosystem of Innovation</h2>
                                <p className="selected-works-desc" style={{ margin: '1.5rem auto 0 auto' }}>
                                  These are some of the key projects and initiatives I have worked upon—a diverse collection of digital architectures designed to bridge the gap between complex enterprise logic and mindful human healing.
                                </p>
                              </div>

                              {/* View Toggle */}
                              <div className="view-toggle-container">
                                <button
                                  className={`view-toggle-btn ${viewMode === 'MAP' ? 'active' : ''}`}
                                  onClick={(e) => { e.stopPropagation(); setViewMode('MAP'); }}
                                >
                                  MAP VIEW
                                </button>
                                <button
                                  className={`view-toggle-btn ${viewMode === 'CLASSICAL' ? 'active' : ''}`}
                                  onClick={(e) => { e.stopPropagation(); setViewMode('CLASSICAL'); }}
                                >
                                  CLASSICAL VIEW
                                </button>
                              </div>

                              {viewMode === 'MAP' ? (
                                <EcosystemMap
                                  ecosystemData={ecosystemData}
                                  ecosystemTab={ecosystemTab}
                                  setEcosystemTab={setEcosystemTab}
                                  projects={projects as any}
                                  setDeepDiveProject={setDeepDiveProject}
                                  skrmLogo={skrmLogo}
                                  isMobile={isMobile}
                                />
                              ) : (
                                <div className="classical-view">
                                  {isMobile && (
                                    <div className="mobile-swipe-hint">
                                      <Hand size={14} /> <span>Swipe to Explore</span> <ChevronRight size={16} />
                                    </div>
                                  )}
                                  <motion.div
                                    className="classical-grid"
                                    initial="hidden"
                                    animate="visible"
                                    variants={{
                                      visible: { transition: { staggerChildren: 0.1 } }
                                    }}
                                  >
                                    {projects.map((p) => {
                                      const isFlipped = flippedCards[p.name] || false;
                                      return (
                                        <div key={p.name} className={`classical-card-container ${isFlipped ? 'is-flipped' : ''}`}>
                                          <motion.div
                                            className="classical-card-inner"
                                            animate={{ rotateY: isFlipped ? 180 : 0 }}
                                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                          >
                                            {/* Front Side: Visual Focus */}
                                            <div className="classical-card-front">
                                              {(() => {
                                                const media = isDarkMode ? ((p as any).darkVideo || p.image) : ((p as any).lightVideo || p.image);
                                                const isVideo = media?.endsWith('.mp4') || media?.includes('video/upload');


                                                if (isVideo) {
                                                  return (
                                                    <video
                                                      key={media}
                                                      src={media}
                                                      autoPlay={true}
                                                      muted
                                                      loop
                                                      playsInline
                                                      className={`card-media-bg playing`}
                                                      style={{ objectPosition: (p.name === "Mindful Breathing" || p.name === "Habit Tracker") ? 'top' : 'center', transform: 'translateZ(0)' }}
                                                      ref={(el) => {
                                                        if (el) {
                                                          el.play().catch(() => { });
                                                        }
                                                      }}
                                                    />
                                                  );
                                                }
                                                return (
                                                  <img
                                                    src={media || p.logo}
                                                    alt={p.name}
                                                    loading="lazy"
                                                    decoding="async"
                                                    style={{ objectPosition: p.name === "Mindful Breathing" || p.name === "Habit Tracker" ? 'top' : 'center', transform: 'translateZ(0)' }}
                                                  />
                                                );
                                              })()}
                                              <div
                                                className="card-front-overlay"
                                                style={{
                                                  backgroundColor: (isDarkMode && (p.name === "Mindful Breathing" || p.name === "Laughter Wellness")) ? 'rgba(0, 0, 0, 0.6)' : 'transparent',
                                                  opacity: (isDarkMode && (p.name === "Mindful Breathing" || p.name === "Laughter Wellness")) ? 1 : undefined
                                                }}
                                              ></div>
                                              <div className="card-front-content">
                                                <div className="card-front-footer">
                                                  <img src={p.logo || skrmLogo} alt="" className="card-mini-logo" />
                                                </div>
                                              </div>
                                            </div>

                                            {/* Back Side: Text Focus */}
                                            <div className="classical-card-back">
                                              <div className="card-accent-line"></div>
                                              <div className="card-category-box">
                                                {(p as any).projectType || (p as any).category || "PRODUCT"}
                                              </div>
                                              <h3 className="card-name-classical">{p.name}</h3>
                                              <p className="card-desc-classical">
                                                "{p.desc.split('.')[0]}."
                                              </p>
                                              <div className="back-features">
                                                {p.features?.slice(0, 3).map((f, i) => (
                                                  <div key={i} className="back-feature-item">
                                                    <CheckCircle2 size={12} /> {f}
                                                  </div>
                                                ))}
                                              </div>
                                            </div>
                                          </motion.div>

                                          {/* Permanent Action Bar at Bottom */}
                                          <div className="card-action-bar">
                                            <a
                                              href={(p as any).link || (p as any).iosLink}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="card-action-btn visit-btn"
                                            >
                                              {(p as any).label || (p.iosLink ? `Visit ${p.name} App` : `Visit ${p.name}`)}
                                            </a>
                                            <button
                                              className="card-action-btn flip-toggle-btn"
                                              onClick={() => toggleFlip(p.name)}
                                            >
                                              {isFlipped ? "Show Preview" : "Flip the Card"}
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </motion.div>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Deep Dive Section */}
                        <AnimatePresence>
                          {showEcosystem && deepDiveProject && (
                            <motion.div
                              ref={deepDiveRef}
                              id="deep-dive-section"
                              initial={{ opacity: 0, y: 50 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 50 }}
                              className="deep-dive-section"
                            >
                              <div className="deep-dive-header">
                                <span className="node-emoji">
                                  {projects.find(p => p.name === deepDiveProject)?.logo ? (
                                    <img src={projects.find(p => p.name === deepDiveProject)?.logo} alt="" className="deep-dive-logo" />
                                  ) : (
                                    projects.find(p => p.name === deepDiveProject)?.emoji
                                  )}
                                </span>
                                <h2>{deepDiveProject}</h2>
                                <span className="project-type-badge">{(projects.find(p => p.name === deepDiveProject) as any)?.projectType}</span>
                                <button className="close-deep-dive" onClick={() => setDeepDiveProject(null)}>
                                  <X size={20} />
                                </button>
                              </div>

                              <div className="deep-dive-grid">
                                <div className="deep-dive-info">
                                  <p className="deep-dive-desc">{projects.find(p => p.name === deepDiveProject)?.desc}</p>

                                  <div className="feature-list">
                                    {(projects.find(p => p.name === deepDiveProject)?.features || ["Custom Prototyping", "AI-First Architecture", "User-Centric Motion"]).map((feat, i) => (
                                      <div key={i} className="feature-item">
                                        <CheckCircle2 size={16} />
                                        <span>{feat}</span>
                                      </div>
                                    ))}
                                  </div>

                                  <div className="deep-dive-actions">
                                    {(projects.find(p => p.name === deepDiveProject) as any)?.link && (
                                      <a href={(projects.find(p => p.name === deepDiveProject) as any).link} target="_blank" rel="noopener noreferrer" className="live-link">
                                        {(projects.find(p => p.name === deepDiveProject) as any)?.label || (ecosystemTab === "Websites" ? "Visit Website" : "View Web App")} <ArrowUpRight size={18} />
                                      </a>
                                    )}

                                    <button
                                      onClick={() => {
                                        setDeepDiveProject(null);
                                        setTimeout(() => {
                                          document.getElementById('ecosystem-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        }, 100);
                                      }}
                                      className="live-link secondary"
                                    >
                                      Explore <Map size={18} />
                                    </button>

                                    <div className="store-buttons-inline">
                                      {(projects.find(p => p.name === deepDiveProject) as any)?.iosLink && (
                                        <a href={(projects.find(p => p.name === deepDiveProject) as any).iosLink} target="_blank" rel="noopener noreferrer" className="simple-store-link">
                                          <svg viewBox="0 0 384 512" width="20" height="24" fill="currentColor">
                                            <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
                                          </svg>
                                        </a>
                                      )}
                                      {(projects.find(p => p.name === deepDiveProject) as any)?.androidLink && (
                                        <a href={(projects.find(p => p.name === deepDiveProject) as any).androidLink} target="_blank" rel="noopener noreferrer" className="simple-store-link">
                                          <svg viewBox="0 0 512 512" width="22" height="24" fill="currentColor">
                                            <path d="M325.3 234.3l-42.2-42.1-106.3 106.2c-5.6 5.6-14.7 5.6-20.3 0s-5.6-14.7 0-20.3L262.7 172l-42.2-42.1c-13.8-13.8-36.1-13.8-49.9 0l-106.2 106.3c-13.8 13.8-13.8 36.1 0 49.9L170.6 392.3c13.8 13.8 36.1 13.8 49.9 0l106.3-106.2c13.8-13.8 13.8-36.1 0-49.9l-1.5-1.9zM512 256c0 141.4-114.6 256-256 256S0 397.4 0 256 114.6 0 256 0s256 114.6 256 256zM283.1 364.5c10.4 10.4 27.3 10.4 37.7 0l110.6-110.6c10.4-10.4 10.4-27.3 0-37.7l-110.6-110.6c-10.4-10.4-27.3-10.4-37.7 0-10.4 10.4-10.4 27.3 0 37.7l71.7 71.7H133.4c-14.7 0-26.7 11.9-26.7 26.7s11.9 26.7 26.7 26.7h221.4l-71.7 71.7c-10.4 10.4-10.4 27.3 0 37.7z" />
                                          </svg>
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <motion.div
                                  className="deep-dive-media-wrapper"
                                  onClick={() => setShowModal(true)}
                                  style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '2rem' }}
                                >
                                  {(() => {
                                    const p = projects.find(p => (p as any).name === deepDiveProject);
                                    if (!p) return null;

                                    // Use the theme-aware primary media selection
                                    const media = isDarkMode ? ((p as any).darkVideo || p.image) : ((p as any).lightVideo || p.image);
                                    const isVideo = media?.endsWith('.mp4') || media?.includes('video/upload');

                                    const websiteImage = (p as any).websiteImage;

                                    // Detect if the websiteImage is just the "other" theme's version of the primary media
                                    const otherThemeMedia = isDarkMode ? (p as any).lightVideo : (p as any).darkVideo;
                                    const isRedundantOtherTheme = websiteImage === otherThemeMedia || (websiteImage === p.image && p.image !== media);

                                    return (
                                      <>
                                        {/* Main Showcase Section */}
                                        {media && (
                                          <div className={`deep-dive-media ${isVideo ? 'video-container' : 'image-container'}`}>
                                            <div className="media-label">{isVideo ? 'Dynamic Preview' : 'Interface Design'}</div>
                                            {isVideo ? (
                                              <video
                                                key={media}
                                                src={media}
                                                autoPlay
                                                muted
                                                loop
                                                playsInline
                                                className="deep-dive-video"
                                              />
                                            ) : (
                                              <img
                                                src={media}
                                                alt={deepDiveProject}
                                                className="deep-dive-image"
                                              />
                                            )}
                                          </div>
                                        )}

                                        {/* Website/Architecture Section - Shown ONLY if it's unique and matches/neutral to the theme */}
                                        {websiteImage && websiteImage !== media && !isRedundantOtherTheme && (
                                          <div className="deep-dive-media image-container">
                                            <div className="media-label">Website Architecture</div>
                                            <img
                                              src={websiteImage}
                                              alt={deepDiveProject}
                                              className="deep-dive-image"
                                            />
                                          </div>
                                        )}
                                      </>
                                    );
                                  })()}
                                </motion.div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>

                    {/* Toolkit/Playground Section */}
                    <motion.div variants={itemVariants} className="journal-section hero-glass" id="playground" style={{ overflow: 'visible' }}>
                      <span className="journal-date">My Toolkit</span>
                      <h2 className="journal-title">Skills I've picked up</h2>

                      <div className="skills-grid">
                        {[
                          { name: "End-to-End Development", label: "Fullstack", icon: "⚡" },
                          { name: "Progressive Web Apps", label: "Web", icon: "🌐" },
                          { name: "iOS & Android", label: "Mobile", icon: "📱" },
                          { name: "UI/UX Design", label: "Creative", icon: "🎨" },
                          { name: "Wellness Tech", label: "Specialty", icon: "🧘" },
                          { name: "AI Integration", label: "Future", icon: "🧠" },
                          { name: "Cloud Deployment", label: "DevOps", icon: "☁️" },
                          { name: "Gamification", label: "Logic", icon: "🎮" }
                        ].map((s, idx) => (
                          <motion.div
                            key={s.name}
                            className="skill-card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            whileHover={{ scale: 1.02, y: -5 }}
                            onMouseMove={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const x = e.clientX - rect.left;
                              const y = e.clientY - rect.top;
                              e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
                              e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
                            }}
                          >
                            <div className="skill-content">
                              <div className="skill-label">{s.label}</div>
                              <div className="skill-name">{s.name}</div>
                            </div>
                            <div className="skill-icon-float">{s.icon}</div>
                            <div className="card-shine"></div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>

                    <motion.div variants={itemVariants} className="cta-banner">
                      <div className="cta-content">
                        <motion.h3
                          className="serif"
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 10 }}
                        >
                          Let's weave a mindful future.
                        </motion.h3>
                        <p className="cta-subtitle">Currently seeking collaborations that blend AI, design, and wellbeing.</p>

                        <motion.div
                          className="magnetic-btn-wrapper"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <a href="mailto:connect@skrmblissai.in" className="cta-btn premium-btn">
                            <span>Initiate Connection</span>
                            <ArrowUpRight size={20} />
                          </a>
                        </motion.div>

                        <div className="last-note">
                          <motion.p
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 0.6 }}
                            transition={{ delay: 0.5 }}
                          >
                            “The digital space should feel as natural as breath.”
                          </motion.p>
                        </div>
                      </div>

                      {/* Decorative elements */}
                      <div className="cta-orb-1"></div>
                      <div className="cta-orb-2"></div>
                    </motion.div>
                  </motion.div>
                )}
              </>
            </main >

            <footer style={{ padding: '4rem 0', opacity: 0.6, fontSize: '0.9rem', textAlign: 'center', letterSpacing: '0.5px' }}>
              <a href="https://www.skrmblissai.in" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'inherit', fontWeight: 500 }}>
                Built by www.skrmblissai.in
              </a>
            </footer>
          </div >

          {/* Close-up Modal Moved Here for Stacking */}
          <AnimatePresence>
            {
              showModal && deepDiveProject && (
                <motion.div
                  className="modal-overlay"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onClick={() => setShowModal(false)}
                >
                  <motion.button className="modal-close" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                    <X size={32} />
                  </motion.button>
                  <motion.div
                    className="modal-content"
                    initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
                  >
                    <img
                      src={(deepDiveProject === "Habit Tracker")
                        ? habitTrackerWebOpen
                        : (deepDiveProject === "Academic Planner")
                          ? cbseTrackerDark
                          : (deepDiveProject === "Bliss Gateway")
                            ? portalProdImg2
                            : (deepDiveProject === "Vegan Culinary")
                              ? dharmaKitchenDark
                              : (projects.find(p => p.name === deepDiveProject)?.image)}
                      loading="lazy"
                      decoding="async"
                      alt="Close-up View"
                    />
                  </motion.div>
                </motion.div>
              )
            }
          </AnimatePresence >

          <a
            href="https://wa.me/918217581238"
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-widget"
            aria-label="Chat on WhatsApp"
          >
            <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
          </a>
          {/* Generic Image Preview Modal */}
          <AnimatePresence>
            {previewImage && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="modal-overlay"
                onClick={() => setPreviewImage(null)}
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(0,0,0,0.9)',
                  zIndex: 10000,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '2rem',
                  backdropFilter: 'blur(10px)'
                }}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  style={{ position: 'relative', maxWidth: '90%', maxHeight: '90%' }}
                >
                  <button
                    onClick={() => setPreviewImage(null)}
                    style={{
                      position: 'absolute',
                      top: '-50px',
                      right: 0,
                      background: 'transparent',
                      border: 'none',
                      color: 'white',
                      cursor: 'pointer'
                    }}
                  >
                    <X size={32} />
                  </button>
                  <img
                    src={previewImage}
                    alt="Preview"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '85vh',
                      borderRadius: '12px',
                      boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                    }}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div >
      )
      }
    </>
  );
}
