// The flagship Meditation Course, announced the same way wherever Adult Mind Gym
// is sold. It is not a separate product: any active Mind Gym membership (or All
// Access) opens it, which functions/meditation-course/handler.js enforces.
import { priceOf } from '../catalog/catalog';

const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Outfit', system-ui, -apple-system, sans-serif";

export default function FlagshipCourse() {
  return (
    <section aria-labelledby="flagship-h" style={{ padding: 'clamp(28px, 5vw, 56px) 16px' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', borderRadius: 28, padding: 'clamp(22px, 4vw, 40px)', color: '#EEEDF8',
        background: 'linear-gradient(160deg, #1B2350, #0A0F26)', border: '1px solid rgba(220,201,168,.4)', textAlign: 'left' }}>
        <span style={{ fontFamily: SANS, fontSize: 11, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#DCC9A8' }}>
          Flagship course · included in Adult Mind Gym
        </span>
        <h2 id="flagship-h" style={{ fontFamily: SERIF, fontSize: 'clamp(30px, 4.6vw, 48px)', fontWeight: 400, lineHeight: 1.1, margin: '10px 0 6px', color: '#FFFFFF' }}>
          The Meditation Course
        </h2>
        <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 22, margin: '0 0 12px', color: '#DCC9A8' }}>Train your mind like a muscle</p>
        <p style={{ fontFamily: SANS, fontSize: 16, lineHeight: 1.65, margin: '0 0 16px', maxWidth: 640, color: '#C9CBE6' }}>
          A step-by-step concentration and meditation programme inside the web app. Each exercise opens the next, one day of practice at a time.
        </p>
        <ul style={{ fontFamily: SANS, fontSize: 15, lineHeight: 1.9, margin: '0 0 22px', paddingLeft: 18, color: '#EEEDF8' }}>
          <li>Phase 1: ten core concentration exercises</li>
          <li>Phase 2: applied observation modules, opened when you finish Phase 1</li>
          <li>Today’s practice, streaks and progress kept for you</li>
        </ul>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <a href="/pricing?select=membership_monthly" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 50, padding: '0 26px', borderRadius: 999, background: '#DCC9A8', color: '#14102A', fontFamily: SANS, fontSize: 15, fontWeight: 800, textDecoration: 'none' }}>
            Get Adult Mind Gym · {priceOf('membership_monthly')}/month
          </a>
          <a href="/mindgym" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 50, padding: '0 22px', borderRadius: 999, border: '1.5px solid rgba(238,237,248,.45)', color: '#EEEDF8', fontFamily: SANS, fontSize: 15, fontWeight: 700, textDecoration: 'none' }}>
            Open web app
          </a>
        </div>
      </div>
    </section>
  );
}
