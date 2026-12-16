import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { cue, setSoundOn, soundOn, unlockAudio } from '../cues';
import { setVoiceOn, voiceOn } from '../../../../lib/voiceCue';
import { playGuide, stopGuide } from '../../../../lib/guideVoice';

// Guided relaxation before a practice: the course's 5-5-5-5 breathing, then the
// white light sphere from the feet to the crown. A soft bell marks each change.

const CYCLES = 5;
const BREATH = [
  { word: 'Breathe in', hint: 'Bright white light fills you.' },
  { word: 'Hold', hint: 'Let the light bathe your whole body.' },
  { word: 'Breathe out', hint: 'Dark grey tension leaves you.' },
  { word: 'Rest', hint: 'Stay still.' },
];
const SCAN = [
  { word: 'Below your feet', hint: 'Picture a bright white sphere of light.', sec: 10 },
  { word: 'Feet and ankles', hint: 'The light surrounds them. Let them soften.', sec: 14 },
  { word: 'Calves', hint: 'Let the tension drain away.', sec: 12 },
  { word: 'Thighs', hint: 'The sphere grows as wide as it needs.', sec: 12 },
  { word: 'Hips, stomach, lower back', hint: 'Warm light, deep inside.', sec: 14 },
  { word: 'Chest, back, arms', hint: 'Every muscle lets go.', sec: 14 },
  { word: 'Neck', hint: 'Stay here longer. Let all of it release.', sec: 30 },
  { word: 'Face and head', hint: 'Jaw, forehead, skull: soft.', sec: 14 },
  { word: 'Crown', hint: 'The light rises from the top of your head and expands.', sec: 12 },
];
const STEPS = [
  ...Array.from({ length: CYCLES * 4 }, (_, i) => ({ ...BREATH[i % 4], sec: 5, label: `Breathing · round ${Math.floor(i / 4) + 1} of ${CYCLES}` })),
  ...SCAN.map((s) => ({ ...s, label: 'Body scan · feet to crown' })),
];
const SCAN_START = CYCLES * 4;

const guide = (line: string) => { if (voiceOn()) void playGuide(line); };

export function Relax({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [sound, setSound] = useState(soundOn);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);

  const [voice, setVoice] = useState(voiceOn);
  useEffect(() => {
    if (i === 0) guide('Sit comfortably. We will breathe together, gently.');
    else if (i === SCAN_START) guide('Now let the light move slowly up from your feet.');
  }, [i]);
  const finish = () => { guide('You are ready. Begin when you like.'); done.current(); };

  const step = STEPS[i];
  useEffect(() => {
    cue('step');
    const t = setTimeout(() => {
      if (i + 1 < STEPS.length) setI(i + 1);
      else { guide('You are ready. Stay just as you are.'); done.current(); }
    }, step.sec * 1000);
    return () => clearTimeout(t);
  }, [i, step]);

  const breathing = i < SCAN_START;
  return (
    <div className="mc-relax" role="region" aria-label="Guided relaxation">
      <p className="mc-kicker">{step.label}</p>
      <div className="mc-relax__orb" aria-hidden="true" data-size={breathing ? (i % 4 < 2 ? 'big' : 'small') : 'still'} />
      <p className="mc-relax__word" aria-live="polite">{step.word}</p>
      <p className="mc-practice__msg">{step.hint}</p>
      <div className="mc-practice__actions">
        {breathing && <button type="button" className="mc-btn mc-btn--ghost mc-btn--block" onClick={() => setI(SCAN_START)}>Skip to body scan</button>}
        <button type="button" className="mc-btn mc-btn--block" onClick={finish}>Start practice now <ArrowRight size={18} aria-hidden="true" /></button>
        <button type="button" className="mc-btn mc-btn--ghost mc-btn--block" onClick={() => { setVoiceOn(!voice); setVoice(!voice); if (voice) stopGuide(); else guide('Voice on.'); }} aria-pressed={voice}>
          {voice ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />} {voice ? 'Voice on' : 'Voice off'}
        </button>
        <button type="button" className="mc-btn mc-btn--ghost mc-btn--block" onClick={() => { unlockAudio(); setSoundOn(!sound); setSound(!sound); }} aria-pressed={sound}>
          {sound ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />} {sound ? 'Bell on' : 'Bell off'}
        </button>
      </div>
    </div>
  );
}
