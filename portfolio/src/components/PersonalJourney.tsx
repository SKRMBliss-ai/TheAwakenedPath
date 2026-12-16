import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import './PersonalJourney.css';

interface PersonalJourneyProps {
    isDarkMode: boolean;
    itemVariants: any;
    personalProfileSketch: string;
    personalProfileImage: string;
    ponDark: string;
    ponLight: string;
    untetheredSoulDark: string;
    untetheredSoulLight: string;
    setPreviewImage: (img: string | null) => void;
}

const PersonalJourney: React.FC<PersonalJourneyProps> = ({
    isDarkMode,
    itemVariants,
    ponDark,
    ponLight,
    untetheredSoulDark,
    untetheredSoulLight,
    setPreviewImage
}) => {
    const rituals = [
        { icon: "✍️", title: "Morning Pages", desc: "Clearing the mind", time: "06:30 AM" },
        { icon: "🧘‍♀️", title: "Vinyasa Flow", desc: "Movement as medicine", time: "07:15 AM" },
        { icon: "🥤", title: "Detox Juice", desc: "Mindful preparation", time: "08:30 AM" },
        { icon: "🌿", title: "Nature Walks", desc: "Reconnecting groundedness", time: "05:30 PM" }
    ];

    const wisdom = [
        {
            title: "The Power of Now",
            author: "Eckhart Tolle",
            quote: "Realize deeply that the present moment is all you have.",
            darkCover: ponDark,
            lightCover: ponLight
        },
        {
            title: "The Untethered Soul",
            author: "Michael Singer",
            quote: "There is nothing more important to true growth than realizing that you are not the voice of the mind - you are the one who hears it.",
            darkCover: untetheredSoulDark,
            lightCover: untetheredSoulLight
        }
    ];

    return (
        <motion.div initial="hidden" animate="visible" className="personal-journey-container">
            <div className="personal-details-grid">
                <motion.div variants={itemVariants} className="personal-card">
                    <div className="ritual-time-badge">Current State: Flow 🌊</div>
                    <h3 className="card-title">My Story</h3>
                    <p className="card-text">
                        My mission is to bridge ancient wisdom with modern technology, creating spaces where people can reconnect with themselves. Every product I build is infused with intention and care.
                    </p>
                </motion.div>

                <motion.div variants={itemVariants} className="personal-card">
                    <h3 className="card-title">What Drives Me</h3>
                    <div className="personal-stats">
                        <div className="personal-stat-item">
                            <span className="stat-icon">🧘</span>
                            <div className="stat-info">
                                <strong>Daily Meditator</strong>
                                <p>Finding peace in stillness</p>
                            </div>
                        </div>
                        <div className="personal-stat-item">
                            <span className="stat-icon">🌱</span>
                            <div className="stat-info">
                                <strong>Mindful Eater</strong>
                                <p>Conscious eating & living</p>
                            </div>
                        </div>
                        <div className="personal-stat-item">
                            <span className="stat-icon">📚</span>
                            <div className="stat-info">
                                <strong>Lifelong Learner</strong>
                                <p>Always curious, always growing</p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="personal-content-expanded">
                <motion.div variants={itemVariants} className="personal-card wide-card">
                    <h3 className="card-title">Daily Rituals</h3>
                    <p className="card-subtitle">Small habits that ground my energy.</p>
                    <div className="ritual-grid">
                        {rituals.map((ritual, idx) => (
                            <div key={idx} className="ritual-item">
                                <span className="ritual-time">{ritual.time}</span>
                                <span className="ritual-icon">{ritual.icon}</span>
                                <div className="ritual-info">
                                    <strong>{ritual.title}</strong>
                                    <span>{ritual.desc}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                <motion.div variants={itemVariants} className="personal-card wide-card">
                    <h3 className="card-title">Curated Wisdom</h3>
                    <p className="card-subtitle">Books & voices that shape my perspective.</p>
                    <div className="wisdom-list">
                        {wisdom.map((book, idx) => (
                            <div key={idx} className="wisdom-item">
                                <div
                                    className="wisdom-cover-wrapper"
                                    onClick={() => setPreviewImage(isDarkMode ? book.darkCover : book.lightCover)}
                                >
                                    <img
                                        src={isDarkMode ? book.darkCover : book.lightCover}
                                        alt={book.title}
                                        className="wisdom-cover"
                                    />
                                    <div className="tap-hint">Tap to Preview</div>
                                </div>
                                <div className="wisdom-details">
                                    <strong>{book.title}</strong>
                                    <span>{book.author}</span>
                                    <p>"{book.quote}"</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            <motion.div variants={itemVariants} className="cta-banner personal-cta">
                <h3>Let's create something beautiful together.</h3>
                <p className="cta-subtitle">Open to conversations about wellness, mindfulness, and human connection.</p>
                <a href="mailto:connect@skrmblissai.in" className="premium-btn">
                    Connect with Me <ArrowUpRight size={20} />
                </a>
                <p className="last-note">"In every line of code, there's room for compassion."</p>
            </motion.div>
        </motion.div>
    );
};

export default PersonalJourney;
