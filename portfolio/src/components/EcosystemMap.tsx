import React from 'react';
import { motion } from 'framer-motion';

interface Project {
    logo?: string;
    emoji?: string;
    name: string;
    projectType: string;
}

interface EcosystemMapProps {
    ecosystemData: {
        clusters: {
            Apps: string[];
            Websites: string[];
        };
    };
    ecosystemTab: "Apps" | "Websites";
    setEcosystemTab: (tab: "Apps" | "Websites") => void;
    projects: Project[];
    setDeepDiveProject: (name: string | null) => void;
    skrmLogo: string;
    isMobile: boolean;
}

const EcosystemMap: React.FC<EcosystemMapProps> = ({
    ecosystemData,
    ecosystemTab,
    setEcosystemTab,
    projects,
    setDeepDiveProject,
    skrmLogo,
    isMobile
}) => {
    const currentItems = ecosystemData.clusters[ecosystemTab] || [];
    const total = currentItems.length;
    const radius = 220; // Fixed orbital radius
    const centerX = 300;
    const centerY = 300;

    return (
        <div className="ecosystem-container">
            {/* Tab Navigation Pill */}
            <div className="pill-toggle-container">
                <div className="pill-toggle">
                    {["Apps", "Websites"].map((tab) => (
                        <button
                            key={tab}
                            className={ecosystemTab === tab ? "active" : ""}
                            onClick={() => {
                                setEcosystemTab(tab as any);
                                setDeepDiveProject(null);
                            }}
                        >
                            {tab.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

            <div className="orbit-stage-container">
                <div className="orbit-stage">
                    {/* SVG Connection Star-Paths */}
                    <svg className="svg-lines" viewBox="0 0 600 600">
                        {currentItems.map((item, i) => {
                            const angle = (i * 2 * Math.PI) / total - Math.PI / 2;
                            const x2 = centerX + Math.cos(angle) * radius;
                            const y2 = centerY + Math.sin(angle) * radius;
                            return (
                                <motion.line
                                    key={`line-${item}`}
                                    x1={centerX} y1={centerY}
                                    x2={x2} y2={y2}
                                    className="conn-line"
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    animate={{ pathLength: 1, opacity: 0.2 }}
                                    transition={{ duration: 1.5, delay: i * 0.1 }}
                                />
                            );
                        })}
                    </svg>

                    {/* Concentric Decorative Rings */}
                    <div className="orbit-rings-container">
                        <div className="orbit-ring ring-1"></div>
                        <div className="orbit-ring ring-2"></div>
                        <div className="orbit-ring ring-3"></div>
                        <div className="orbit-ring ring-4"></div>
                    </div>

                    {/* Central Celestial Hub */}
                    <div className="core-hub-container">
                        <div className="hub-ripple ripple-1"></div>
                        <div className="hub-ripple ripple-2"></div>
                        <div className="hub-ripple ripple-3"></div>
                        <div className="core-glow-pulse"></div>
                        <div className="core-hub">
                            <div className="hub-gradient-overlay"></div>
                            <img src={skrmLogo} alt="SKRM Bliss" />
                        </div>
                    </div>

                    {/* Project Node Cards */}
                    {!isMobile && (
                        <div className="nodes-layer">
                            {currentItems.map((item, i) => {
                                const angle = (i * 2 * Math.PI) / total - Math.PI / 2;
                                const x = centerX + Math.cos(angle) * radius;
                                const y = centerY + Math.sin(angle) * radius;
                                const p = projects.find(proj => proj.name === item);
                                const isOwn = p?.projectType?.toLowerCase().includes("own");

                                return (
                                    <motion.div
                                        key={item}
                                        className={`project-node-wrapper ${isOwn ? 'is-own' : 'is-client'}`}
                                        style={{ left: `${(x / 600) * 100}%`, top: `${(y / 600) * 100}%` }}
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: i * 0.1 + 0.3 }}
                                    >
                                        <div className="project-card" onClick={() => setDeepDiveProject(item)}>
                                            <div className="card-glass-overlay"></div>
                                            {p?.logo ? <img src={p.logo} alt={item} /> : <span className="emoji">{p?.emoji}</span>}
                                            <div className={`status-dot ${isOwn ? 'gold' : 'lavender'}`}></div>
                                        </div>
                                        <span className="project-name">{item}</span>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Legend */}
            <div className="ecosystem-legend">
                <div className="legend-item">
                    <span className="dot gold"></span> OUR OWN PRODUCT
                </div>
                <div className="legend-item">
                    <span className="dot lavender"></span> FOR A CLIENT
                </div>
            </div>
        </div>
    );
};

export default EcosystemMap;