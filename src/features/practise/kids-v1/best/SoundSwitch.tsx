import { useState } from 'react';
import { isMuted, setMuted } from '../../../../lib/sfx';
import { stopSpeaking } from '../kit/chirpyVoice';
import { stopAmbience } from '../kit/ambience';
import * as sound from '../kit/sound';

/**
 * The one sound on/off button. Muting stops everything at once: a child who
 * reaches for it is being talked at right now.
 */
export function SoundSwitch({ className, words = false, onChange }: {
  className: string;
  /** Say "Sound on / off" instead of showing a speaker. */
  words?: boolean;
  onChange?: (muted: boolean) => void;
}) {
  const [muted, setState] = useState(() => isMuted());
  const toggle = () => {
    const next = !muted;
    setMuted(next);
    setState(next);
    if (next) { stopSpeaking(); sound.stopMusic(); sound.stopAll(); stopAmbience(); }
    else sound.play('tap');
    onChange?.(next);
  };
  return (
    <button
      type="button"
      className={className}
      onClick={toggle}
      title={muted ? 'Turn sound on' : 'Turn sound off'}
      aria-pressed={!muted}
      aria-label={muted ? 'Sounds are off. Turn sounds on.' : 'Sounds are on. Turn sounds off.'}
    >
      {words ? (muted ? 'Sound off' : 'Sound on') : <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>}
    </button>
  );
}
