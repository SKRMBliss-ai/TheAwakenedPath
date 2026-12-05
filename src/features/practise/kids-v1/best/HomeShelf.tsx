import { useRef } from 'react';
import * as sound from '../kit/sound';
import './HomeShelf.css';

/**
 * The ways in that the three big cards do not cover: Pause (always there),
 * My Stars, and a "More to do" shelf for the rest.
 */
export function HomeShelf({ onPause, onRewards, onStory, onHelpChirpy, onOneMinute }: {
  onPause: () => void;
  onRewards: () => void;
  onStory: () => void;
  onHelpChirpy: () => void;
  onOneMinute: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const go = (next: () => void) => () => { sound.play('roomCard'); next(); };
  const items = [
    { icon: '📖', title: 'Different Story', line: 'Look at one moment another way.', onClick: onStory },
    { icon: '🐦', title: 'Help Chirpy', line: 'Chirpy is stuck. Can you help?', onClick: onHelpChirpy },
    { icon: '⏱️', title: 'One Minute', line: 'Tired? Just one small thing.', onClick: onOneMinute },
  ];

  return (
    <nav className="hs-quick" aria-label="More places">
      <button type="button" onClick={go(onPause)}><span aria-hidden="true">🌙</span> Pause</button>
      <button type="button" onClick={go(onRewards)}><span aria-hidden="true">⭐</span> My Stars</button>
      <button type="button" aria-haspopup="dialog" onClick={() => { sound.play('tap'); dialog.current?.showModal(); }}>
        <span aria-hidden="true">✨</span> More to do
      </button>
      <dialog
        ref={dialog}
        className="hs-more"
        aria-labelledby="hs-more-title"
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      >
        <div className="hs-more-panel">
          <header>
            <h2 id="hs-more-title">More to do</h2>
            <button type="button" className="hs-more-close" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
          </header>
          {items.map((item) => (
            <button key={item.title} type="button" className="hs-more-item" onClick={() => { dialog.current?.close(); go(item.onClick)(); }}>
              <span aria-hidden="true">{item.icon}</span>
              <span><b>{item.title}</b><small>{item.line}</small></span>
            </button>
          ))}
        </div>
      </dialog>
    </nav>
  );
}
