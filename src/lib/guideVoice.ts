// The app's spoken guide (course, Today, breathing cues): the directed "breathy guide" voice the owner chose.
// The server records each line once and serves the saved recording after that.
import { VoiceService } from '../services/voiceService';

const VOICE = 'Enceladus';
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
const saved = new Map<string, Promise<string>>();
let player: HTMLAudioElement | null = null;
let turn = 0;
/** Set while the app's voice service is reading for us, so stopping never cuts off someone's music. */
let usingService = false;

const audio = () => (player ??= new Audio());

/** Phones only let sound start from a tap, so the player is opened on the first one. */
function prime() {
  const a = audio();
  if (!a.paused) return;
  a.src = SILENCE;
  void a.play().catch(() => {});
}
if (typeof document !== 'undefined') document.addEventListener('pointerdown', prime, { once: true, capture: true });

/** The server takes short lines only, so long guidance goes a few sentences at a time. */
function chunks(text: string): string[] {
  const out: string[] = [];
  for (const s of text.match(/[^.!?]+[.!?]*/g) ?? [text]) {
    const last = out[out.length - 1];
    if (last && last.length + s.length <= 300) out[out.length - 1] = last + s;
    else out.push(s.slice(0, 400));
  }
  return out.map((c) => c.trim()).filter(Boolean);
}

function fetchLine(text: string): Promise<string> {
  let url = saved.get(text);
  if (!url) {
    url = fetch('/api/chirpy-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice: VOICE, character: 'guide' }),
    }).then((r) => {
      if (!r.ok || !r.headers.get('content-type')?.startsWith('audio/')) throw new Error(`voice ${r.status}`);
      return r.blob();
    }).then((b) => URL.createObjectURL(b));
    url.catch(() => saved.delete(text));
    saved.set(text, url);
  }
  return url;
}

export function stopGuide() {
  turn += 1;
  player?.pause();
  if (usingService) VoiceService.stop();
  usingService = false;
}

/** `fallback` reads what is left if the recording cannot be fetched or played. */
export async function playGuide(text: string, onEnd?: () => void, fallback?: (rest: string) => void) {
  stopGuide();
  const mine = turn;
  const lines = chunks(text);
  let at = 0;
  try {
    for (; at < lines.length; at += 1) {
      const url = await fetchLine(lines[at]);
      if (mine !== turn) return;
      if (lines[at + 1]) void fetchLine(lines[at + 1]).catch(() => {});
      const a = audio();
      a.src = url;
      await a.play();
      await new Promise<void>((done) => { a.onended = () => done(); a.onpause = () => done(); });
      if (mine !== turn) return;
    }
    onEnd?.();
  } catch {
    // Offline or over the day's allowance: the same voice name, read plainly.
    if (mine !== turn) return;
    const rest = lines.slice(at).join(' ');
    if (fallback) { fallback(rest); return; }
    usingService = true;
    void VoiceService.speak(rest, { voice: `en-US-Chirp3-HD-${VOICE}`, onEnd });
  }
}
