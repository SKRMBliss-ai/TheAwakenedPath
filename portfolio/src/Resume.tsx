import { useRef } from 'react';
import { Mail, MapPin, Linkedin, Link as LinkIcon, Download } from 'lucide-react';

const Resume = () => {
    const resumeRef = useRef<HTMLDivElement>(null);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="resume-container">
            {/* PAGE 1: HEADER & EXPERIENCE */}
            <div className="resume-paper page-1" ref={resumeRef}>
                <header className="resume-header">
                    <div className="header-left">
                        <div className="title-with-logo">
                            <img
                                src="https://res.cloudinary.com/dfopoyt9v/image/upload/v1767620542/SKRMBlissai_Logo_foioxu.png"
                                className="header-logo"
                                alt="SKRM Bliss AI Logo"
                            />
                            <div>
                                <h1 className="resume-name">Shruti</h1>
                                <h2 className="resume-title">Product Builder & Designer</h2>
                            </div>
                        </div>
                    </div>
                    <div className="header-right">
                        <div className="contact-item">
                            <Mail size={20} color="#000" strokeWidth={3} />
                            <span>connect@skmblissai.in</span>
                        </div>
                        <div className="contact-item">
                            <MapPin size={20} color="#000" strokeWidth={3} />
                            <span>Bangalore, India</span>
                        </div>
                        <a href="https://www.skrmblissai.in" target="_blank" rel="noopener noreferrer" className="contact-item">
                            <LinkIcon size={20} color="#000" strokeWidth={3} />
                            <span>www.skrmblissai.in</span>
                        </a>
                        <a href="https://linkedin.com/in/shruti" target="_blank" rel="noopener noreferrer" className="contact-item">
                            <Linkedin size={20} color="#000" strokeWidth={3} />
                            <span>linkedin.com/in/shruti</span>
                        </a>
                    </div>
                </header>

                <section className="resume-section">
                    <h3 className="section-title">Experience</h3>
                    <p className="resume-summary" style={{ marginBottom: '40px' }}>
                        Passionate product builder with 20+ years of experience blending enterprise logic with human-centric design.
                        Expert in creating efficient, scalable, and aesthetically pleasing digital solutions.
                        Founder of SKRMBliss.ai, bridging ancient wisdom with modern technology.
                    </p>
                    <div className="experience-item">
                        <div className="exp-header">
                            <h4>Founder & Lead Builder</h4>
                            <span className="exp-date">2024 - Present</span>
                        </div>
                        <div className="exp-company">SKRM Bliss AI</div>
                        <ul className="exp-details">
                            <li>Architecting a unified ecosystem of AI-driven wellness applications.</li>
                            <li>Leading design and development of "The School of Breath" and "Inner Balance".</li>
                            <li>Implementing complex gamification logic for "AI Laughter" and "Habit Tracker".</li>
                        </ul>
                    </div>

                    <div className="experience-item">
                        <div className="exp-header">
                            <h4>Global Tech Strategy</h4>
                            <span className="exp-date">Prior Experience</span>
                        </div>
                        <div className="exp-company">Walmart</div>
                        <ul className="exp-details">
                            <li>Drove global technology strategy and enterprise solutions.</li>
                            <li>Managed large-scale digital transformation initiatives across global markets.</li>
                        </ul>
                    </div>

                    <div className="experience-item">
                        <div className="exp-header">
                            <h4>Enterprise Strategy</h4>
                            <span className="exp-date">Prior Experience</span>
                        </div>
                        <div className="exp-company">Deloitte</div>
                        <ul className="exp-details">
                            <li>Consulted on high-level enterprise architecture and business logic for Fortune 100 clients.</li>
                        </ul>
                    </div>

                    <div className="experience-item" style={{ marginBottom: 0 }}>
                        <div className="exp-header">
                            <h4>Digital Transformation</h4>
                            <span className="exp-date">Prior Experience</span>
                        </div>
                        <div className="exp-company">Infosys</div>
                        <ul className="exp-details">
                            <li>Led digital transformation projects, bridging the gap between legacy systems and modern tech stacks.</li>
                        </ul>
                    </div>
                </section>

                <div className="resume-footer">
                    <div className="footer-item"><span>Message:</span> +91-8217581238</div>
                    <div className="footer-item"><span>Email:</span> connect@skmblissai.in</div>
                    <div className="footer-item"><span>Website:</span> www.skrmblissai.in</div>
                </div>
            </div>

            {/* PAGE 2: PROJECTS & SKILLS */}
            <div className="resume-paper page-2">
                <section className="resume-section">
                    <h3 className="section-title">Key Projects from SKRMBliss.ai</h3>
                    <div className="projects-list-full">
                        {[
                            {
                                name: "SKRM Bliss AI",
                                link: "https://www.skrmblissai.in",
                                label: "skrmblissai.in",
                                desc: "The foundational hub for a unified ecosystem of AI-driven wellness applications, blending ethereal aesthetics with robust backend logic."
                            },
                            {
                                name: "The School of Breath",
                                link: "https://apps.apple.com/us/app/the-school-of-breath/id6736984340",
                                label: "App Store",
                                desc: "A specialized mobile sanctuary for breathwork, featuring immersive audio-visual guidance and high-performance native-first engineering."
                            },
                            {
                                name: "AI Laughter",
                                link: "https://sumansuneja.com/app",
                                label: "Launch App",
                                desc: "A cutting-edge PWA leveraging AI to promote mental wellness through laughter detection algorithms and gamified user progression."
                            },
                            {
                                name: "Habit Tracker",
                                link: "https://habits-79544639754.us-west1.run.app",
                                label: "View Tracker",
                                desc: "High-precision performance architect designed for granular daily routine insights, synchronized across the entire Bliss ecosystem."
                            },
                            {
                                name: "Inner Balance",
                                link: "https://inner-balance-1032671267314.us-west1.run.app",
                                label: "Join Session",
                                desc: "A real-time global meditation platform that transforms individual practice into a visual collective experience through presence mapping."
                            },
                            {
                                name: "CBSE Study Tracker",
                                link: "https://exam-buddy-47747597006.us-west1.run.app/",
                                label: "Launch Tool",
                                desc: "AI-driven academic companion for grade 10 students, calibrating preparation velocity against syllabus depth with smart forecasting."
                            },
                            {
                                name: "Dharma Kitchen",
                                link: "https://dharmakitchen.web.app/",
                                label: "Visit Kitchen",
                                desc: "Premium vegan culinary platform marrying traditional flavors with mindful design and integrated booking ecosystems."
                            },
                            {
                                name: "SKRM Bliss Portal",
                                link: "https://www.skrmblissai.in",
                                label: "Visit Portal",
                                desc: "The central glassmorphic directory acting as the command center for navigating the extensive Bliss AI universe."
                            }
                        ].map((proj, i) => (
                            <div key={i} className="project-item-full">
                                <div className="project-header">
                                    <strong>{proj.name}</strong>
                                    <a href={proj.link} target="_blank" className="project-link">
                                        <LinkIcon size={12} color="#000" strokeWidth={3} /> {proj.label}
                                    </a>
                                </div>
                                <p>{proj.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="resume-section">
                    <h3 className="section-title">Skills</h3>
                    <div className="skills-list">
                        <span className="skill-pill">Product Strategy</span>
                        <span className="skill-pill">UI/UX Design</span>
                        <span className="skill-pill">React & TypeScript</span>
                        <span className="skill-pill">AI Integration</span>
                        <span className="skill-pill">Enterprise Architecture</span>
                        <span className="skill-pill">Digital Wellness</span>
                        <span className="skill-pill">Team Leadership</span>
                    </div>
                </section>

                <div className="resume-footer">
                    <div className="footer-item"><span>Message:</span> +91-8217581238</div>
                    <div className="footer-item"><span>Email:</span> connect@skmblissai.in</div>
                    <div className="footer-item"><span>Website:</span> www.skrmblissai.in</div>
                </div>
            </div>

            <button className="download-fab" onClick={handlePrint} title="Download/Print PDF">
                <Download size={24} />
            </button>

            <style>{`
        .resume-container {
            width: 100%;
            min-height: 100vh;
            background: #525659;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 60px 20px;
            gap: 40px; 
            font-family: 'Outfit', sans-serif;
            color: #000;
            overflow: visible !important;
            scrollbar-width: none; /* Firefox */
            -ms-overflow-style: none; /* IE 10+ */
        }

        .resume-container::-webkit-scrollbar {
            display: none; /* Chrome/Safari/Webkit */
        }

        .resume-paper {
            width: 210mm;
            min-height: 297mm;
            background: white !important;
            padding: 80px 70px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            position: relative;
            color: #000 !important;
            flex-shrink: 0;
            display: flex;
            flex-direction: column;
            overflow: visible !important;
            scrollbar-width: none;
            -ms-overflow-style: none;
        }

        .resume-paper::-webkit-scrollbar {
            display: none;
        }

        .resume-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 5px solid #000 !important;
            padding-bottom: 180px;
            margin-bottom: 50px;
            gap: 40px;
            width: 100%;
            overflow: visible !important;
        }

        .title-with-logo {
            display: flex;
            align-items: center;
            gap: 25px;
            margin-bottom: 5px;
        }

        .header-logo {
            width: 85px;
            height: 85px;
            border-radius: 50%;
            border: 3px solid #000;
            object-fit: cover;
            background: #fff;
        }

        .resume-name {
            font-family: 'Cormorant Garamond', Georgia, serif;
            font-size: 3.2rem;
            margin: 0;
            line-height: 1.1;
            color: #000 !important;
            font-weight: 900 !important;
            letter-spacing: -1px;
        }

        .resume-title {
            font-weight: 800 !important;
            color: #000 !important;
            margin: 0; 
            font-size: 1.4rem;
            text-transform: uppercase;
            letter-spacing: 4px;
            line-height: 1.4;
        }

        .resume-summary {
            font-size: 1.1rem;
            line-height: 1.6;
            color: #000 !important;
            font-weight: 600 !important;
            margin: 15px 0 0;
            max-width: 600px;
        }

        .header-right {
            display: flex;
            flex-direction: column;
            gap: 15px;
            align-items: flex-start; /* Straight vertical line alignment */
            padding-top: 10px;
            min-width: 280px;
        }

        .contact-item {
            display: flex;
            align-items: center;
            gap: 10px;
            color: #000 !important;
            text-decoration: none;
            font-weight: 700 !important;
            font-size: 1rem;
        }

        .section-title {
            font-family: 'Cormorant Garamond', Georgia, serif;
            font-size: 2rem; /* Larger */
            border-bottom: 3px solid #000 !important;
            padding-bottom: 12px;
            margin-bottom: 35px;
            text-transform: uppercase;
            letter-spacing: 3px;
            color: #000 !important;
            font-weight: 900 !important;
        }

        .resume-section {
            margin-bottom: 60px;
        }

        .experience-item {
            margin-bottom: 45px;
        }

        .exp-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            margin-bottom: 8px;
        }

        .exp-header h4 {
            font-size: 1.4rem;
            font-weight: 800;
            margin: 0;
            color: #000 !important;
        }

        .exp-date {
            font-size: 1rem;
            color: #000 !important;
            font-weight: 800;
        }

        .exp-company {
            font-weight: 800;
            color: #000 !important;
            margin-bottom: 12px;
            font-size: 1.25rem;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .exp-details {
            margin: 0;
            padding-left: 25px;
            font-size: 1.05rem;
            line-height: 1.6;
            color: #000 !important;
            font-weight: 600;
        }
        
        .exp-details li {
            margin-bottom: 8px;
        }

        .project-item-full {
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 1px solid #eee;
        }

        .project-item-full:last-child {
            border-bottom: none;
        }

        .project-header strong {
            display: inline-block;
            margin-right: 15px;
            color: #000 !important;
            font-weight: 900 !important;
            font-size: 1.4rem;
        }

        .project-link {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 0.85rem;
            color: #000 !important;
            text-decoration: none;
            background: #f0f0f0;
            padding: 5px 12px;
            border-radius: 8px;
            font-weight: 800 !important;
            border: 2px solid #000;
            transition: all 0.2s;
        }
        
        .project-item-full p {
            margin: 12px 0 0;
            font-size: 1.1rem;
            color: #000 !important;
            line-height: 1.5;
            font-weight: 600;
        }

        .skills-list {
            display: flex;
            flex-wrap: wrap;
            gap: 15px;
        }

        .skill-pill {
            background: #000 !important;
            padding: 10px 22px;
            border-radius: 30px;
            font-size: 1rem;
            color: #fff !important;
            font-weight: 800;
            border: 2px solid #000;
        }

        .resume-footer {
            margin-top: auto;
            display: flex;
            justify-content: space-between;
            border-top: 3px solid #000 !important;
            padding-top: 25px;
            width: 100%;
        }

        .footer-item {
            font-size: 1.1rem;
            color: #000 !important;
            font-weight: 800;
        }

        .footer-item span {
            font-weight: 950;
            margin-right: 8px;
        }

        @media print {
            .resume-container {
                padding: 0;
                background: white;
                gap: 0;
            }
            .resume-paper {
                box-shadow: none;
                padding: 20mm;
                width: 210mm;
                height: 297mm;
                page-break-after: always;
            }
            .resume-paper:last-child {
                page-break-after: avoid;
            }
            .download-fab {
                display: none;
            }
            /* Force background printing for skills */
            .skill-pill {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                background-color: #000 !important;
                color: #fff !important;
            }
            .project-link {
                background-color: #f0f0f0 !important;
                border: 2px solid #000 !important;
            }
        }
      `}</style>
        </div>
    );
};

export default Resume;
