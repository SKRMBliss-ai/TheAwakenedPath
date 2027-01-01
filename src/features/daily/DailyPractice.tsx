import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { VoiceService } from '../../services/voiceService';
import { mountDailyPractice } from './dailyEngine';
import './daily.css';

/** Post to the daily-guide function. Returns null on any failure so the
 *  engine falls back to its built-in set. */
async function post(body: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  try {
    const ctl = new AbortController();
    const timer = window.setTimeout(() => ctl.abort(), 40000);
    const res = await fetch('/api/mind-guide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    window.clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * The adult Mind Gym daily session: share what is on your mind (typed or
 * spoken), get a guide that remembers recent sessions, work it through with
 * short exercises, and climb one step up the mountain path.
 * The engine lives in dailyEngine.ts; this component only mounts it and
 * connects it to the app's AI route, voice and navigation.
 */
export function DailyPractice({ onMore, onBack, quick, onSignUp, isMember, onMembership, board }: {
  onMore?: () => void;
  onBack?: () => void;
  /** The one-minute taster for visitors without an account. */
  quick?: boolean;
  onSignUp?: () => void;
  isMember?: boolean;
  onMembership?: () => void;
  /** Shown on the home screen, under the greeting. */
  board?: ReactNode;
}) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const moreRef = useRef(onMore);
  const backRef = useRef(onBack);
  const signUpRef = useRef(onSignUp);
  const memberRef = useRef(isMember);
  const membershipRef = useRef(onMembership);
  useEffect(() => {
    moreRef.current = onMore;
    backRef.current = onBack;
    signUpRef.current = onSignUp;
    memberRef.current = isMember;
    membershipRef.current = onMembership;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return mountDailyPractice(el, {
      guide: (input) => post({ mode: 'guide', ...input }),
      reply: async (input) => {
        const r = await post({ mode: 'reply', ...input });
        return r && typeof r.text === 'string' ? r.text : null;
      },
      speak: (text) => {
        void VoiceService.speak(text, { gender: 'FEMALE' });
      },
      onMore: () => moreRef.current?.(),
      onBack: onBack ? () => backRef.current?.() : undefined,
      hostControls: !!onBack,
      quick,
      isMember: () => !!memberRef.current,
      onMembership: onMembership ? () => membershipRef.current?.() : undefined,
      onSlot: quick ? undefined : setSlot,
      onSignUp: onSignUp ? () => signUpRef.current?.() : undefined,
    });
  }, []);

  return <><div ref={ref} className={quick ? 'md-daily md-quick' : 'md-daily'} />{slot && board && createPortal(board, slot)}</>;
}

export default DailyPractice;
