import { useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { todayKey } from '../../practice-path/dailyRhythm';
import { newId, shrinkImage } from '../store';
import { Sparks } from '../Sparks';
import { WANT_SPARKS } from '../ideas';
import { Field, Screen, type GameProps } from '../kit';

const DAILY = 3;

export function CreationBox({ gym, safe, onFinish }: GameProps) {
  const [text, setText] = useState('');
  const [image, setImage] = useState<string | undefined>();
  const [nudge, setNudge] = useState<string | null>(null);
  const [drops, setDrops] = useState(0);
  const [looking, setLooking] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const today = gym.data.box.filter((c) => c.day === todayKey());
  const full = today.length >= DAILY;

  const choose = async (f?: File) => {
    if (!f) return;
    try { setImage(await shrinkImage(f)); setNudge(null); }
    catch { setNudge('That picture wouldn’t open. Try another, or describe it in words.'); }
  };
  const drop = () => {
    if (!text.trim() && !image) { setNudge('A few words or a picture. Anything that made you go “ooh”.'); return; }
    if (!safe(text)) return;
    const kept = gym.update((d) => ({ ...d, box: [...d.box, { id: newId(), day: todayKey(), text: text.trim(), image }] }));
    if (!kept) { setNudge('This device is out of room. Take an old card out of the box, or drop in words without a picture.'); return; }
    setText(''); setImage(undefined); setNudge(null); setDrops((n) => n + 1);
  };
  const remove = (id: string) => gym.update((d) => ({ ...d, box: d.box.filter((c) => c.id !== id) }));

  return (
    <Screen title={full ? 'Three in. The box is happy.' : 'What did you love the look of today?'}
      lead={full ? 'Come back tomorrow with more. Keep collecting as you go.' : 'A place, a thing, a moment between two people. Drop in one to three.'}>
      <div className="ag-crate">
        {drops > 0 && <span key={drops} className="ag-drop" aria-hidden="true" />}
        <p>Whatever is contained in this box—IS!</p>
      </div>
      <p className="ag-timer" role="status">{today.length} of {DAILY} dropped in today</p>
      {!full && <>
        <Sparks items={WANT_SPARKS} ask="want" use="Put this on a card" onUse={(s) => { setText(s.value); setNudge(null); }} />
        <Field label="Describe it" value={text} onChange={setText} placeholder="A kitchen full of morning light" nudge={nudge} onEnter={drop} />
        {image
          ? <div className="ag-photo"><img src={image} alt="The picture you chose" /><button type="button" aria-label="Remove picture" onClick={() => setImage(undefined)}><X size={20} /></button></div>
          : <button type="button" className="ag-soft" onClick={() => file.current?.click()}><ImagePlus size={20} aria-hidden="true" /> Add a picture</button>}
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = ''; }} />
      </>}
      <div className="ag-actions">
        {!full && <button type="button" className={today.length ? 'ag-soft' : 'ag-main'} onClick={drop}>Drop it in</button>}
        {today.length > 0 && <button type="button" className="ag-main" onClick={() => onFinish(`${today.length === 1 ? 'One card is' : `${today.length} cards are`} in the box. Whatever is contained in this box—IS!`)}>Close the lid</button>}
      </div>
      {gym.data.box.length > 0 && <button type="button" className="ag-link" aria-expanded={looking} onClick={() => setLooking((v) => !v)}>{looking ? 'Stop peeking' : `Look inside (${gym.data.box.length})`}</button>}
      {looking && <ul className="ag-cards">{[...gym.data.box].reverse().map((c) => (
        <li key={c.id}>{c.image && <img src={c.image} alt={c.text || 'A picture you dropped in'} />}{c.text && <p>{c.text}</p>}
          <button type="button" aria-label={`Take out ${c.text || 'this picture'}`} onClick={() => remove(c.id)}><X size={18} /></button></li>
      ))}</ul>}
    </Screen>
  );
}
