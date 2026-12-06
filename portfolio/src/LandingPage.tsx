import { useState, useEffect } from 'react';

const LandingPage = ({ onSelectShruti, onSelectSmriti, isDarkMode }: {
  onSelectShruti: () => void;
  onSelectSmriti: () => void;
  isDarkMode: boolean;
  onToggleTheme?: () => void;
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [animatingScale, setAnimatingScale] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        setIsFlipped((prev) => !prev);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const flipCoin = () => {
    setIsFlipped(!isFlipped);
  };

  const enterShruti = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAnimatingScale(true);
    setTimeout(() => {
      setAnimatingScale(false);
      onSelectShruti();
    }, 200);
  };

  const enterSmriti = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAnimatingScale(true);
    setTimeout(() => {
      setAnimatingScale(false);
      onSelectSmriti();
    }, 200);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Outfit:wght@300;400;500;600;700&display=swap');

        /* ── Reset & Tokens ── */
        .landing-wrapper {
          --gold:    #7A5F44;
          --gold2:   #A98A67;
          --gold3:   #C9AE8E;
          --ink:     #050508;
          --ink2:    #0D0D18;
          --ink3:    #13131F;
          --cream:   #F2EFE8;
          --fog:     #8A8070;
          --fog2:    #5C5648;
          --sage:    #8C7B8A;

          /* Contrast tokens — body copy and tile surfaces. Defined per theme so
             nothing relies on a hardcoded colour that vanishes when the
             background flips. */
          --body-text:         rgba(242,235,217,0.78);
          --tile-bg:           rgba(255,255,255,0.035);
          --tile-bg-hover:     rgba(122,95,68,0.06);
          --tile-border:       rgba(122,95,68,0.30);
          --tile-border-hover: rgba(122,95,68,0.55);
          --tile-shadow:       0 2px 14px rgba(0,0,0,0.28);

          background: var(--ink);
          color: var(--cream);
          font-family: 'Cormorant Garamond', Georgia, serif;
          width: 100vw;
          margin: 0;
          padding: 0;
        }

        /* ── Light theme — cream + lavender/purple, matching Shruti's and Sim's
           worlds. The coin itself stays a dark medallion (it's a physical
           object with portraits); everything around it goes light. ── */
        .landing-wrapper.landing-light{
          --ink:   #F4F1EA;
          --ink2:  #EAE6DC;
          --ink3:  #EFE8DC;
          --cream: #1E1E1E;
          --fog:   #5f5a66;
          --fog2:  #8a8590;
          --gold:  #8C7B8A;
          --gold2: #695E68;
          --gold3: #BFB0BD;
          --sage:  #7A5F44;

          /* Light-mode contrast: near-black body copy (was cream-on-cream =
             invisible), solid white tiles with a real lavender border. */
          --body-text:         rgba(38,34,44,0.86);
          --tile-bg:           #FFFFFF;
          --tile-bg-hover:     rgba(140,123,138,0.07);
          --tile-border:       rgba(140,123,138,0.34);
          --tile-border-hover: rgba(140,123,138,0.60);
          --tile-shadow:       0 2px 14px rgba(90,84,110,0.10);
        }
        .landing-wrapper.landing-light .bg-ambient{
          background:
            radial-gradient(ellipse 80% 60% at 50% 0%,  rgba(140,123,138,0.10) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 20% 80%, rgba(122,95,68,0.09) 0%, transparent 55%),
            radial-gradient(ellipse 50% 60% at 80% 85%, rgba(169,168,190,0.12) 0%, transparent 55%),
            radial-gradient(circle at 50% 50%, #F4F1EA 0%, #EAE6DC 100%);
        }
        .landing-wrapper.landing-light .orbit{ border-color: rgba(140,123,138,0.12); }
        .landing-wrapper.landing-light .orbit-2{ border-color: rgba(140,123,138,0.09); }
        .landing-wrapper.landing-light .orbit-3{ border-color: rgba(140,123,138,0.06); }
        .landing-wrapper.landing-light .bg-graphic{ opacity: 0.10; }
        .landing-wrapper.landing-light .dust-particles{ opacity: 0.10; }
        .landing-wrapper.landing-light .header-mission{ color: rgba(30,30,30,0.72); }

        /* Theme toggle */
        .landing-wrapper .theme-toggle-btn{
          position: fixed; top: 1.2rem; right: 1.2rem; z-index: 40;
          width: 38px; height: 38px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          background: transparent;
          border: 1px solid rgba(122,95,68,0.3);
          color: var(--gold);
          cursor: pointer;
          transition: transform 0.2s, border-color 0.3s, color 0.3s;
        }
        .landing-wrapper .theme-toggle-btn:hover{ transform: scale(1.08); border-color: var(--gold); }
        .landing-wrapper.landing-light .theme-toggle-btn{ border-color: rgba(140,123,138,0.35); }

        /* ── Hero screen — the original single-viewport gateway, now the first
           section of a scrollable page rather than the whole page ── */
        .landing-wrapper .hero-screen{
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          width: 100%;
        }

        /* ── Ambient background ── */
        .landing-wrapper .bg-ambient{
          position: absolute; inset: 0; pointer-events: none; z-index: 0;
          background:
            radial-gradient(ellipse 80% 60% at 50% 0%,   rgba(122,95,68,0.06) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 20% 80%,  rgba(140,123,138,0.05) 0%, transparent 55%),
            radial-gradient(ellipse 50% 60% at 80% 85%,  rgba(122,95,68,0.04) 0%, transparent 55%),
            radial-gradient(circle at 50% 50%, #0D0D18 0%, #050508 100%);
        }

        /* Grain overlay */
        .landing-wrapper .bg-ambient::after{
          content:'';
          position:absolute;inset:0;
          background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='280'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='280' height='280' filter='url(%23n)' opacity='.035'/%3E%3C/svg%3E");
          opacity:.6;
        }

        /* Slow-rotating radial sweep */
        .landing-wrapper .bg-sweep{
          position:absolute; inset:0; pointer-events:none; z-index:0;
          background: conic-gradient(from 0deg at 50% 50%,
            transparent 0deg,
            rgba(122,95,68,0.018) 40deg,
            transparent 80deg
          );
          animation: sweepRotate 30s linear infinite;
        }
        @keyframes sweepRotate{ to{ transform: rotate(360deg); } }

        /* ── Floating ring orbits ── */
        .landing-wrapper .orbit{
          position:absolute;
          border-radius:50%;
          border:1px solid rgba(122,95,68,0.05);
          pointer-events:none; z-index:0;
          top:50%; left:50%;
          animation: orbitPulse 10s ease-in-out infinite;
        }
        .landing-wrapper .orbit-1{ width:500px;height:500px;margin:-250px 0 0 -250px; animation-delay:0s; }
        .landing-wrapper .orbit-2{ width:780px;height:780px;margin:-390px 0 0 -390px; animation-delay:2s; border-color:rgba(122,95,68,0.032); }
        .landing-wrapper .orbit-3{ width:1100px;height:1100px;margin:-550px 0 0 -550px; animation-delay:4s; border-color:rgba(122,95,68,0.02); }
        @keyframes orbitPulse{
          0%,100%{opacity:0.4;transform:scale(0.97);}
          50%{opacity:1;transform:scale(1.03);}
        }

        /* ── Main layout ── */
        .landing-wrapper .container{
          position:relative; z-index:10;
          display:flex; flex-direction:column;
          align-items:center;
          gap:0;
          padding:1.5rem;
          max-width:640px;
          width:100%;
        }

        /* ── Header ── */
        .landing-wrapper .header{
          display: block !important;
          height: auto !important;
          text-align:center;
          margin-bottom:2rem;
          opacity:0;
          transform:translateY(-16px);
          animation: fadeUp 1s cubic-bezier(0.22,1,0.36,1) 0.2s forwards;
        }
        @keyframes fadeUp{
          to{ opacity:1; transform:none; }
        }

        .landing-wrapper .header-logo{
          font-family:'Cormorant Garamond', Georgia, serif;
          font-size:clamp(1.6rem, 4vw, 2.5rem);
          font-weight:500;
          letter-spacing:0.12em;
          color:var(--gold);
          line-height:1;
          margin-bottom:0.4rem;
        }
        .landing-wrapper .header-logo-dot{ color: var(--gold2); }

        .landing-wrapper .header-byline{
          font-family:'Outfit', system-ui, -apple-system, sans-serif;
          font-size:0.58rem;
          font-weight:300;
          letter-spacing:0.38em;
          text-transform:uppercase;
          color:var(--fog);
          margin-bottom:1.5rem;
          font-style:normal;
        }

        .landing-wrapper .header-rule{
          width:60px; height:1px;
          background:linear-gradient(90deg,transparent,var(--gold),transparent);
          margin:0 auto 1.2rem;
        }

        .landing-wrapper .header-mission{
          font-style:italic;
          font-size:clamp(0.9rem,1.8vw,1.05rem);
          color:var(--body-text);
          max-width:480px;
          margin:0 auto 1rem;
          line-height:1.75;
          font-weight:300;
        }

        .landing-wrapper .header-yt{
          display:inline-flex; align-items:center; gap:0.5rem;
          font-family:'Outfit', system-ui, -apple-system, sans-serif;
          font-size:0.68rem;
          letter-spacing:0.1em;
          color:var(--fog);
          text-decoration:none;
          transition:color 0.3s;
          padding:0.3rem 0.8rem;
          border:1px solid rgba(138,138,112,0.2);
          border-radius:999px;
        }
        .landing-wrapper .header-yt:hover{ color:var(--cream); border-color:rgba(122,95,68,0.3); }
        .landing-wrapper .header-yt svg{ fill:#ff3333; width:14px; height:14px; flex-shrink:0; }

        /* ── Coin hint ── */
        .landing-wrapper .coin-hint{
          font-family:'Outfit', system-ui, -apple-system, sans-serif;
          font-size:0.6rem;
          letter-spacing:0.25em;
          text-transform:uppercase;
          color:var(--fog2);
          margin-bottom:1.4rem;
          display:flex; align-items:center; gap:0.8rem;
          opacity:0;
          animation: fadeUp 0.8s ease 1s forwards;
        }
        .landing-wrapper .coin-hint-line{ width:30px; height:1px; background:var(--fog2); }

        /* ── Coin ── */
        .landing-wrapper .coin-scene{
          perspective: 1400px;
          width: 320px; height: 320px;
          cursor: pointer;
          opacity:0;
          animation: fadeUp 1s cubic-bezier(0.22,1,0.36,1) 0.6s forwards;
        }
        @media(max-height:700px){ .landing-wrapper .coin-scene{ width:260px;height:260px; } }

        .landing-wrapper .coin-body{
          width:100%; height:100%;
          position:relative;
          transform-style: preserve-3d;
          transition: transform 0.9s cubic-bezier(0.34,1.2,0.64,1);
        }
        .landing-wrapper .coin-body.flipped{ transform: rotateY(180deg); }
        .landing-wrapper .coin-body:not(.flipped):hover{ transform: rotateY(8deg) rotateX(4deg) scale(1.03); }
        .landing-wrapper .coin-body.flipped:hover{ transform: rotateY(188deg) rotateX(4deg) scale(1.03); }

        /* Active animation scale */
        .landing-wrapper .coin-body.animating-scale:not(.flipped) { transform: scale(0.93) }
        .landing-wrapper .coin-body.animating-scale.flipped { transform: rotateY(180deg) scale(0.93) }
        
        /* Subtle wobble when idle */
        @keyframes wobbleIdle {
          0% { transform: translateY(0) rotateY(0deg) rotateX(0deg); }
          25% { transform: translateY(-4px) rotateY(6deg) rotateX(2deg); }
          50% { transform: translateY(0) rotateY(0deg) rotateX(0deg); }
          75% { transform: translateY(4px) rotateY(-6deg) rotateX(-2deg); }
          100% { transform: translateY(0) rotateY(0deg) rotateX(0deg); }
        }
        .landing-wrapper .coin-body:not(.animating-scale):not(:hover) {
          animation: wobbleIdle 7s ease-in-out infinite;
        }

        /* ── Coin face base ── */
        .landing-wrapper .coin-face{
          position:absolute; inset:0;
          border-radius:50%;
          backface-visibility: hidden;
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          text-align:center;
          padding:2rem;
          user-select:none;
        }
        .landing-wrapper .coin-back{ transform: rotateY(180deg); }

        /* Shared face style */
        .landing-wrapper .coin-face::before{
          content:'';
          position:absolute; inset:0;
          border-radius:50%;
          background: radial-gradient(circle at 35% 30%,
            rgba(255,255,255,0.06) 0%,
            transparent 50%
          );
          pointer-events:none;
        }

        /* Gold coin rim */
        .landing-wrapper .coin-face-shruti{
          border: 6px solid transparent;
          background-clip: padding-box;
          box-shadow:
            0 0 0 6px var(--gold),
            0 0 0 8px rgba(122,95,68,0.2),
            inset 0 0 60px rgba(122,95,68,0.06),
            inset 0 0 20px rgba(0,0,0,0.5),
            0 20px 60px rgba(0,0,0,0.7),
            0 0 80px rgba(122,95,68,0.15);
        }
        .landing-wrapper .coin-face-smriti{
          border: 6px solid transparent;
          background-clip: padding-box;
          box-shadow:
            0 0 0 6px var(--gold),
            0 0 0 8px rgba(122,95,68,0.2),
            inset 0 0 60px rgba(122,95,68,0.06),
            inset 0 0 20px rgba(0,0,0,0.5),
            0 20px 60px rgba(0,0,0,0.7),
            0 0 80px rgba(122,95,68,0.12);
        }

        /* ── Bioluminescent Core ── */
        .landing-wrapper .bioluminescent-core {
          position: absolute;
          top: 50%; left: 50%;
          width: 130%; height: 130%;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          z-index: -1;
          pointer-events: none;
          opacity: 0.55;
          mix-blend-mode: screen;
          transition: opacity 0.8s ease;
        }
        
        .landing-wrapper .blob {
          position: absolute;
          filter: blur(50px);
          border-radius: 50%;
          opacity: 0.9;
          animation: floatBlob 8s ease-in-out infinite alternate;
          transition: background 0.8s ease;
        }
        .landing-wrapper .blob-1 {
          width: 70%; height: 70%;
          top: 0%; left: 0%;
        }
        .landing-wrapper .blob-2 {
          width: 60%; height: 60%;
          bottom: 0%; right: 0%;
          animation-duration: 11s;
          animation-direction: alternate-reverse;
        }
        
        .landing-wrapper .gold-glow .blob-1 { background: var(--gold); }
        .landing-wrapper .gold-glow .blob-2 { background: var(--gold2); }
        
        .landing-wrapper .sage-glow .blob-1 { background: var(--sage); }
        .landing-wrapper .sage-glow .blob-2 { background: rgba(122,95,68,0.6); }

        @keyframes floatBlob {
          0% { transform: translate(0, 0) scale(1.1); }
          100% { transform: translate(25%, 25%) scale(0.9); }
        }

        /* ── Portrait Photo Layer ── */
        .landing-wrapper .coin-portrait {
          position:absolute; inset:0;
          border-radius:50%; overflow:hidden;
          z-index:0; pointer-events:none;
        }
        .landing-wrapper .coin-portrait img {
          width:100%; height:100%;
          object-fit:cover;
          object-position:center 15%;
          display:block; border-radius:50%;
          filter:saturate(0.5) brightness(0.6) contrast(1.1) blur(1.5px);
          transition:filter 0.6s ease, transform 0.7s cubic-bezier(0.22,1,0.36,1);
          opacity: 0.65; /* Allows bioluminescence to powerfully shine through */
        }
        .landing-wrapper .coin-scene:hover .coin-portrait img {
          filter:saturate(0.7) brightness(0.7) contrast(1.1) blur(0.5px);
          transform:scale(1.03);
          opacity: 0.8;
        }

        .landing-wrapper .coin-vignette {
          position:absolute; inset:0; border-radius:50%;
          z-index:1; pointer-events:none;
          background:
            radial-gradient(circle at 50% 50%, transparent 36%, rgba(5,5,8,0.7) 100%),
            linear-gradient(to bottom, transparent 0%, rgba(5,5,8,0.1) 30%, rgba(5,5,8,0.6) 60%, rgba(5,5,8,0.95) 100%);
          backdrop-filter: blur(1.5px);
        }
        .landing-wrapper .coin-vignette-top {
          position:absolute; inset:0; border-radius:50%;
          z-index:1; pointer-events:none;
          background:radial-gradient(ellipse 80% 32% at 50% 0%, rgba(5,5,8,0.7) 0%, transparent 100%);
        }

        /* inner dashed ring */
        .landing-wrapper .coin-ring{
          position:absolute;
          border-radius:50%;
          border:1px dashed rgba(122,95,68,0.22);
          inset:14px;
          pointer-events:none;
          z-index: 5;
        }
        .landing-wrapper .coin-ring-2{
          inset:24px;
          border-color:rgba(122,95,68,0.1);
          border-style:solid;
          position:absolute;
          border-radius:50%;
          pointer-events:none;
          z-index: 5;
        }

        /* coin content */
        .landing-wrapper .coin-label{
          font-family:'Cormorant Garamond', Georgia, serif;
          font-size:clamp(1.6rem,4vw,2rem);
          font-weight:500;
          color:var(--gold);
          letter-spacing:0.18em;
          text-transform:uppercase;
          margin-bottom:0.4rem;
          position:relative; z-index:2;
        }
        .landing-wrapper .coin-rule{
          width:40px; height:1px;
          background:linear-gradient(90deg,transparent,var(--gold),transparent);
          margin:0 auto 1.2rem;
          position:relative; z-index:2;
        }
        .landing-wrapper .coin-desc{
          font-family:'Cormorant Garamond',serif;
          font-style:italic;
          font-size:clamp(0.8rem,1.5vw,0.95rem);
          color:rgba(242,235,217,0.75);
          line-height:1.85;
          margin-bottom:1.4rem;
          position:relative; z-index:2;
          font-weight:300;
        }
        .landing-wrapper .coin-btn{
          font-family:'Outfit', system-ui, -apple-system, sans-serif;
          font-size:0.6rem;
          font-weight:400;
          letter-spacing:0.22em;
          text-transform:uppercase;
          padding:0.6rem 1.5rem;
          border-radius:3px;
          cursor:pointer;
          transition:all 0.3s ease;
          position:relative; z-index:10;
        }
        .landing-wrapper .coin-btn-outline{
          background:transparent;
          border:1px solid var(--gold);
          color:var(--gold);
        }
        .landing-wrapper .coin-btn-outline:hover{
          background:var(--gold);
          color:var(--ink);
          box-shadow:0 0 24px rgba(122,95,68,0.3);
        }
        .landing-wrapper .coin-btn-filled{
          background:var(--gold);
          border:none;
          color:var(--ink);
          font-weight:500;
        }
        .landing-wrapper .coin-btn-filled:hover{
          background:var(--gold2);
          box-shadow:0 0 30px rgba(122,95,68,0.4);
        }

        /* coin edge shadow for depth */
        .landing-wrapper .coin-edge{
          position:absolute; inset:0;
          border-radius:50%;
          box-shadow: inset 0 -8px 20px rgba(0,0,0,0.5);
          pointer-events:none; z-index:5;
        }

        /* ── Coin state label below ── */
        .landing-wrapper .coin-state-container {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          margin-top: 1.8rem;
          color: var(--gold);
          opacity: 0;
          animation: fadeState 1s ease 1s forwards;
          pointer-events: none;
        }
        .landing-wrapper .coin-state {
          font-family: 'Outfit', system-ui, -apple-system, sans-serif;
          font-size: 0.55rem;
          letter-spacing: 0.3em;
          text-transform: uppercase;
        }
        .landing-wrapper .tap-icon {
          animation: bobIdle 1.5s ease-in-out infinite;
        }
        @keyframes bobIdle {
          0% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
          100% { transform: translateY(0); }
        }
        @keyframes fadeState{
          0%{ opacity:0; }
          100%{ opacity:0.8; }
        }

        /* ── Bottom divider (true page footer, not hero-relative) ── */
        .landing-wrapper .footer-strip{
          position:relative;
          display:flex; justify-content:center;
          padding:2rem 1rem;
          z-index:10;
        }
        .landing-wrapper .footer-strip p{
          font-family:'Outfit', system-ui, -apple-system, sans-serif;
          font-size:0.5rem;
          letter-spacing:0.2em;
          text-transform:uppercase;
          color:var(--fog2);
        }
        .landing-wrapper .footer-strip span{ color:var(--sage); margin:0 0.4rem; }

        /* ── About Us — surfaced directly on the main page, no click-through needed ── */
        .landing-wrapper .about-us{
          position:relative; z-index:10;
          padding:5rem 1.5rem 4rem;
          max-width:900px;
          margin:0 auto;
          text-align:center;
        }
        .landing-wrapper .about-us-eyebrow{
          font-family:'Outfit', system-ui, -apple-system, sans-serif;
          font-size:0.6rem;
          font-weight:500;
          letter-spacing:0.4em;
          text-transform:uppercase;
          color:var(--sage);
          margin-bottom:1rem;
        }
        .landing-wrapper .about-us-heading{
          font-family:'Cormorant Garamond', Georgia, serif;
          font-size:clamp(1.6rem,4vw,2.4rem);
          font-weight:500;
          color:var(--gold2);
          letter-spacing:0.02em;
          margin-bottom:1.5rem;
        }
        .landing-wrapper .about-us-body{
          font-style:italic;
          font-size:clamp(0.95rem,1.8vw,1.15rem);
          color:var(--body-text);
          max-width:620px;
          margin:0 auto 3rem;
          line-height:1.85;
          font-weight:300;
        }
        .landing-wrapper .about-us-body strong{ color:var(--cream); font-weight:600; font-style:normal; }
        .landing-wrapper .about-us-grid{
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:1.5rem;
          text-align:left;
        }
        @media(max-width:640px){ .landing-wrapper .about-us-grid{ grid-template-columns:1fr; } }
        .landing-wrapper .about-us-card{
          display:flex; align-items:flex-start; gap:1.2rem;
          padding:1.6rem;
          /* Tiles must read as tiles at REST, not only on hover — hence a real
             surface + a border with actual contrast against the page. */
          background:var(--tile-bg);
          border:1px solid var(--tile-border);
          border-radius:8px;
          cursor:pointer;
          transition:border-color 0.3s, transform 0.3s, background 0.3s, box-shadow 0.3s;
          text-align:left;
          font-family:inherit;
          color:inherit;
          box-shadow:var(--tile-shadow);
        }
        .landing-wrapper .about-us-card:hover{
          border-color:var(--tile-border-hover);
          transform:translateY(-4px);
          background:var(--tile-bg-hover);
        }
        .landing-wrapper .about-us-photo{
          width:64px; height:64px; border-radius:50%;
          overflow:hidden; flex-shrink:0;
          border:2px solid rgba(122,95,68,0.3);
        }
        .landing-wrapper .about-us-photo img{ width:100%; height:100%; object-fit:cover; }
        .landing-wrapper .about-us-name{
          font-family:'Cormorant Garamond', Georgia, serif;
          font-size:1.1rem;
          color:var(--gold2);
          letter-spacing:0.08em;
          margin-bottom:0.4rem;
        }
        .landing-wrapper .about-us-role{
          font-family:'Outfit', system-ui, -apple-system, sans-serif;
          font-size:0.72rem;
          color:var(--fog);
          line-height:1.7;
        }
        .landing-wrapper .about-us-cta{
          display:inline-block;
          margin-top:0.6rem;
          font-family:'Outfit', system-ui, -apple-system, sans-serif;
          font-size:0.62rem;
          letter-spacing:0.15em;
          text-transform:uppercase;
          color:var(--sage);
        }

        /* ── Background Graphics ── */
        @keyframes spinMandala {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        .landing-wrapper .bg-graphic {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 95vmin;
          height: 95vmin;
          transform: translate(-50%, -50%);
          opacity: 0.06;
          pointer-events: none;
          z-index: 1;
          animation: spinMandala 160s linear infinite;
        }
        .landing-wrapper .dust-particles {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 1;
          background-image: 
            radial-gradient(1px 1px at 20px 30px, var(--gold), transparent),
            radial-gradient(1px 1px at 40px 70px, var(--gold), transparent),
            radial-gradient(1.5px 1.5px at 70px 150px, var(--gold), transparent),
            radial-gradient(2px 2px at 90px 40px, var(--cream), transparent),
            radial-gradient(1.5px 1.5px at 140px 110px, var(--gold), transparent),
            radial-gradient(1px 1px at 180px 180px, var(--gold), transparent);
          background-size: 200px 200px;
          animation: floatDust 50s linear infinite;
          opacity: 0.15;
        }
        @keyframes floatDust {
          0% { background-position: 0px 0px; }
          100% { background-position: -200px -200px; }
        }
      `}</style>

      <div className={`landing-wrapper ${isDarkMode ? 'landing-dark' : 'landing-light'}`}>
      <section className="hero-screen">
        <div className="bg-ambient"></div>
        <div className="bg-sweep"></div>
        <div className="dust-particles"></div>

        {/* Sacred Geometry SVG Graphic Background */}
        <div className="bg-graphic">
          <svg viewBox="-50 -50 100 100" fill="none" stroke="var(--gold)" strokeWidth="0.15">
            {[...Array(12)].map((_, i) => (
              <circle key={i} cx={22 * Math.cos((i * Math.PI) / 6)} cy={22 * Math.sin((i * Math.PI) / 6)} r="22" />
            ))}
            <circle cx="0" cy="0" r="44" strokeWidth="0.15" strokeDasharray="1 1" />
            <circle cx="0" cy="0" r="47" strokeWidth="0.3" />
            {[...Array(24)].map((_, i) => (
              <line key={`line-${i}`} x1={44 * Math.cos((i * Math.PI) / 12)} y1={44 * Math.sin((i * Math.PI) / 12)} x2={47 * Math.cos((i * Math.PI) / 12)} y2={47 * Math.sin((i * Math.PI) / 12)} />
            ))}
          </svg>
        </div>

        <div className="orbit orbit-1"></div>
        <div className="orbit orbit-2"></div>
        <div className="orbit orbit-3"></div>

        <div className="container">
          <header className="header" style={{ marginBottom: '1.25rem' }}>
            <div style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              color: 'var(--gold2)',
              marginBottom: '0.5rem',
            }}>
              Twin Souls Portfolio
            </div>
            <p className="header-mission" style={{ margin: '0 auto 0.75rem', maxWidth: 540 }}>
              Bridging technology and spirituality — empowering individuals through digital innovation and inner awakening.
            </p>
            <a className="header-yt" href="https://www.youtube.com/@soulfulIntelligenceStudio" target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24">
                <path d="M21.582,6.186c-0.23-0.86-0.908-1.538-1.768-1.768C18.254,4,12,4,12,4S5.746,4,4.186,4.418 C3.326,4.648,2.648,5.326,2.418,6.186C2,7.746,2,12,2,12s0,4.254,0.418,5.814c0.23,0.86,0.908,1.538,1.768,1.768 C5.746,20,12,20,12,20s6.254,0,7.814-0.418c0.86-0.23,1.538-0.908,1.768-1.768C22,16.254,22,12,22,12S22,7.746,21.582,6.186z M9.999,15.5v-7l6.5,3.5L9.999,15.5z" />
              </svg>
              @soulfulIntelligenceStudio
            </a>
          </header>

          <p className="coin-hint">
            <span className="coin-hint-line"></span>
            Two sides of the same soul
            <span className="coin-hint-line"></span>
          </p>

          <div className="coin-scene" id="coinScene" onClick={flipCoin}>
            <div className={`bioluminescent-core ${isFlipped ? 'sage-glow' : 'gold-glow'}`}>
              <div className="blob blob-1"></div>
              <div className="blob blob-2"></div>
            </div>
            <div className={`coin-body ${isFlipped ? 'flipped' : ''} ${animatingScale ? 'animating-scale' : ''}`} id="coinBody">

              {/* ── FRONT: Shruti ── */}
              <div
                className="coin-face coin-face-shruti"
                style={{
                  pointerEvents: isFlipped ? 'none' : 'auto',
                  zIndex: isFlipped ? 1 : 2
                }}
              >
                <div className="coin-portrait">
                  <img src="https://res.cloudinary.com/dfopoyt9v/image/upload/v1768149380/ShrutiPhoto_lgj15k.jpg" alt="" aria-hidden="true" />
                </div>
                <div className="coin-vignette"></div>
                <div className="coin-vignette-top"></div>

                <div className="coin-ring"></div>
                <div className="coin-ring-2"></div>
                <div className="coin-edge"></div>

                <div className="coin-label" style={{ position: 'relative', zIndex: 6, textShadow: '0 2px 12px rgba(0,0,0,0.8), 0 0 30px rgba(122,95,68,0.3)' }}>Shruti</div>
                <div className="coin-rule" style={{ position: 'relative', zIndex: 6 }}></div>
                <p className="coin-desc" style={{ position: 'relative', zIndex: 6, textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}>
                  Product Builder<br />
                  Systems &amp; Automation<br />
                  App &amp; Web Engineering<br />
                  Creative Production
                </p>
                <button
                  className="coin-btn coin-btn-outline"
                  onClick={enterShruti}
                  style={{ position: 'relative', zIndex: 10, backdropFilter: 'blur(4px)', background: 'rgba(5,5,8,0.55)' }}
                >
                  Enter World
                </button>
              </div>

              {/* ── BACK: Smriti ── */}
              <div
                className="coin-face coin-face-smriti coin-back"
                style={{
                  pointerEvents: isFlipped ? 'auto' : 'none',
                  zIndex: isFlipped ? 2 : 1
                }}
              >
                <div className="coin-portrait">
                  <img src="https://firebasestorage.googleapis.com/v0/b/awakened-path-2026.firebasestorage.app/o/EmotionAndFeelingsCourse%2FSimWriting.png?alt=media" alt="" aria-hidden="true" />
                </div>
                <div className="coin-vignette"></div>
                <div className="coin-vignette-top"></div>

                <div className="coin-ring"></div>
                <div className="coin-ring-2"></div>
                <div className="coin-edge"></div>

                <div className="coin-label" style={{ position: 'relative', zIndex: 6, color: 'var(--sage)', textShadow: '0 2px 12px rgba(0,0,0,0.8), 0 0 30px rgba(122,95,68,0.3)' }}>Sim</div>
                <div className="coin-rule" style={{ position: 'relative', zIndex: 6, background: 'linear-gradient(90deg,transparent,var(--sage),transparent)' }}></div>
                <p className="coin-desc" style={{ position: 'relative', zIndex: 6, textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}>
                  Presence &amp; Awareness Guide<br />
                  Teacher &amp; Facilitator<br />
                  Inner Transformation<br />
                  Mind &amp; Consciousness
                </p>
                <button
                  className="coin-btn coin-btn-filled"
                  style={{ position: 'relative', zIndex: 10, background: 'rgba(122,95,68,0.85)', color: '#fff', backdropFilter: 'blur(4px)' }}
                  onClick={enterSmriti}
                  onMouseOver={(e) => (e.currentTarget.style.boxShadow = '0 0 28px rgba(122,95,68,0.5)')}
                  onMouseOut={(e) => (e.currentTarget.style.boxShadow = 'none')}
                >
                  Enter World
                </button>
              </div>
            </div>
          </div>

          <div className="coin-state-container">
            <svg className="tap-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 5a2 2 0 0 1 4 0v9" />
              <path d="m14 10 2-2a2 2 0 1 1 3 3l-6 8a4.5 4.5 0 0 1-6.4 0L4 16.5a2 2 0 1 1 3-3V5Z" />
            </svg>
            <p className="coin-state">TAP COIN TO FLIP</p>
          </div>
        </div>
      </section>

        {/* ── About Us — the studio story, right on the main page ── */}
        <section className="about-us">
          <span className="about-us-eyebrow">About Us</span>
          <h2 className="about-us-heading">Two souls, one studio</h2>
          <p className="about-us-body">
            <strong>Soulful Intelligence Studio</strong> is built by two souls — two sides of the same coin.
            One brings the systems and the craft; the other brings the presence and the stillness.
            Together, technology and inner awareness meet.
          </p>
          <div className="about-us-grid">
            <button type="button" className="about-us-card" onClick={enterShruti}>
              <div className="about-us-photo">
                <img src="https://res.cloudinary.com/dfopoyt9v/image/upload/v1768149380/ShrutiPhoto_lgj15k.jpg" alt="Shruti" />
              </div>
              <div>
                <div className="about-us-name">Shruti</div>
                <div className="about-us-role">Product Builder · Systems &amp; Automation<br />App &amp; Web Engineering · Creative Production</div>
                <span className="about-us-cta">Enter her world →</span>
              </div>
            </button>
            <button type="button" className="about-us-card" onClick={enterSmriti}>
              <div className="about-us-photo">
                <img src="https://firebasestorage.googleapis.com/v0/b/awakened-path-2026.firebasestorage.app/o/EmotionAndFeelingsCourse%2FSimWriting.png?alt=media" alt="Sim" />
              </div>
              <div>
                <div className="about-us-name">Sim</div>
                <div className="about-us-role">Presence &amp; Awareness Guide · Teacher &amp; Facilitator<br />Inner Transformation · Mind &amp; Consciousness</div>
                <span className="about-us-cta">Enter her world →</span>
              </div>
            </button>
          </div>
        </section>
      </div>
    </>
  );
};

export default LandingPage;
