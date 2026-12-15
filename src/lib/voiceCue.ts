// Short, soft spoken cues at the start, turns and end of a practice. Uses the
// browser's own voice: free, nothing sent anywhere. Never counts aloud.
import { speakCalmly } from './calmVoice';

const KEY = 'mg-voice';

export function voiceOn(): boolean {
  try {
    const own = localStorage.getItem(KEY);
    if (own) return own === 'on';
    // Someone who had already switched the app's voice off stays in quiet.
    return localStorage.getItem('voice-guidance-enabled') !== 'false';
  } catch { return true; }
}

export function setVoiceOn(on: boolean): void {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
  if (!on) hush();
}

export function hush(): void {
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
}

export function say(text: string): void {
  if (typeof window === 'undefined' || !window.speechSynthesis || !voiceOn()) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-IN';
  speakCalmly(u, { rate: 0.8 });
  if (u.voice) u.lang = u.voice.lang;
  u.volume = 0.85;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}
