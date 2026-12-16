import { useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { VoiceService } from '../../../../services/voiceService';
import { playGuide, stopGuide } from '../../../../lib/guideVoice';

// The spoken guide: says what is expected on a screen the first time a person
// sees it, and again whenever they ask. Turning it off stops the automatic
// speaking; "Hear this step" always works.

const OFF = 'mc-guide-off';
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string | null) => {
  try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* optional */ }
};

export function Guide({ id, text }: { id: string; text: string }) {
  const [speaking, setSpeaking] = useState(false);

  const speak = useCallback(() => {
    if (!VoiceService.isEnabled) VoiceService.setEnabled(true);
    setSpeaking(true);
    void playGuide(text, () => setSpeaking(false));
  }, [text]);

  useEffect(() => {
    const key = `mc:${id}`;
    // Someone who has switched voice off anywhere in the app is left in quiet.
    const quiet = get(OFF) === '1' || get('voice-guidance-enabled') === 'false' || get('mg-voice') === 'off';
    // A short pause lets the screen settle, and means a screen passed straight through stays silent.
    const t = quiet || VoiceService.hasHeardScreen(key) ? null : setTimeout(() => { VoiceService.markScreenHeard(key); speak(); }, 700);
    return () => { if (t) clearTimeout(t); stopGuide(); setSpeaking(false); };
  }, [id, speak]);

  return (
    <button
      type="button" className="mc-guide" aria-pressed={speaking}
      onClick={() => {
        if (speaking) { put(OFF, '1'); stopGuide(); setSpeaking(false); }
        else { put(OFF, null); speak(); }
      }}
    >
      {speaking ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
      {speaking ? 'Stop voice' : 'Hear this step'}
    </button>
  );
}
