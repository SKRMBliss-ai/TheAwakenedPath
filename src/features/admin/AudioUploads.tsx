// Admin page → Audio: upload recordings for the music and mantra playlists, then
// play or delete them. Who may write is decided by storage.rules (isAudioAdmin),
// not by this screen. The file name is the title shown in the lists
// (docs/playlist-uploads.md). The browser first gets the file ready
// (convertToMp3.ts).

import { useCallback, useEffect, useState } from 'react';
import { getAuth } from 'firebase/auth';
import { deleteObject, getDownloadURL, getStorage, listAll, ref, uploadBytesResumable } from 'firebase/storage';
import { Loader2, Trash2, Upload } from 'lucide-react';

const KINDS = {
  music: { label: 'Meditation music', folder: 'mp3/Music', prefix: 'playlist - ', note: 'Plays for Music Pass holders and members.' },
  mantra: { label: 'Mantra', folder: 'Playlists/Mantras', prefix: '', note: 'Shows in the Mind Gym Mantras list. Like the other mantra recordings, the file itself is not private.' },
} as const;
type Kind = keyof typeof KINDS;

const MAX_BYTES = 30 * 1024 * 1024;
const clean = (s: string) => s.replace(/\.(mp3|m4a|wav|mp4|m4v|mov|webm)$/i, '').replace(/^playlist - /i, '').replace(/[\\/#?*[\]]/g, ' ').replace(/\s+/g, ' ').trim();

/** Says which of the three usual causes it was. */
function whyRefused(code: string) {
  const email = getAuth().currentUser?.email;
  if (!email) return 'You are not signed in here. Sign in with an admin account, then upload again.';
  if (code === 'storage/unauthorized') return `Storage refused ${email}. Either that is not an admin account, or the new Storage rules are not deployed yet (firebase deploy --only storage).`;
  return `The upload did not finish (${code}). Check your connection and try again.`;
}

export default function AudioUploads() {
  const [kind, setKind] = useState<Kind>('music');
  const [clip, setClip] = useState<{ blob: Blob; name: string; info: string } | null>(null);
  const [title, setTitle] = useState('');
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [over, setOver] = useState(false);
  const [converting, setConverting] = useState<number | null>(null);
  const [files, setFiles] = useState<{ path: string; name: string }[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const { folder, prefix, note } = KINDS[kind];

  const refresh = useCallback(async () => {
    try {
      const res = await listAll(ref(getStorage(), folder));
      setFiles(res.items.filter((i) => i.name.startsWith(prefix) && /\.(mp3|m4a)$/i.test(i.name)).map((i) => ({ path: i.fullPath, name: i.name })));
    } catch { setFiles([]); setMessage('Could not list the files. Sign in with an admin email and check that the Storage rules are deployed.'); }
  }, [folder, prefix]);
  useEffect(() => { setFiles([]); void refresh(); }, [refresh]);

  const pick = async (f: File | undefined) => {
    if (!f || converting !== null) return;
    setMessage(''); setClip(null); setConverting(0);
    try {
      const { convertToMp3 } = await import('./convertToMp3');
      const { blob, seconds, cut, converted } = await convertToMp3(f, (done) => setConverting(Math.round(done * 100)));
      if (blob.size > MAX_BYTES) { setMessage('The MP3 is over 30 MB, so it cannot be uploaded.'); return; }
      const length = `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
      setClip({ blob, name: f.name, info: `${length}, ${(blob.size / 1048576).toFixed(1)} MB${cut ? ', first 10 minutes with a fade-out' : converted ? ', converted to MP3' : ', ready as it is'}` });
      setTitle(clean(f.name));
    } catch {
      setMessage('No sound could be read from that file. Try an MP3, WAV, M4A or MP4, in Chrome or Edge.');
    } finally {
      setConverting(null);
    }
  };

  const upload = () => {
    const name = `${prefix}${clean(title)}.mp3`;
    if (!clip || !clean(title)) return;
    if (files.some((x) => x.name === name) && !window.confirm(`"${name}" already exists. Replace it?`)) return;
    setProgress(0); setMessage('');
    const task = uploadBytesResumable(ref(getStorage(), `${folder}/${name}`), clip.blob, { contentType: 'audio/mpeg' });
    task.on('state_changed',
      (s) => setProgress(Math.round((s.bytesTransferred / s.totalBytes) * 100)),
      (e) => { setProgress(null); setMessage(whyRefused(e.code)); },
      () => { setProgress(null); setClip(null); setTitle(''); setMessage(`Uploaded "${name}".`); void refresh(); });
  };

  const play = async (path: string) => {
    try {
      const url = await getDownloadURL(ref(getStorage(), path));
      setUrls((u) => ({ ...u, [path]: url }));
    } catch { setMessage('Could not open that file.'); }
  };

  const remove = async (path: string, name: string) => {
    if (!window.confirm(`Delete "${name}" from the playlists? This cannot be undone.`)) return;
    try { await deleteObject(ref(getStorage(), path)); setMessage(`Deleted "${name}".`); await refresh(); }
    catch { setMessage('Could not delete that file.'); }
  };

  const chip = (on: boolean) => `min-h-[44px] rounded-full border px-5 text-[13px] font-bold ${on ? 'border-transparent bg-[var(--accent-primary)] text-black' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'}`;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 text-[var(--text-primary)]">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Which list">
        {(Object.keys(KINDS) as Kind[]).map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setMessage(''); setUrls({}); }} className={chip(kind === k)}>{KINDS[k].label}</button>
        ))}
      </div>
      <p className="text-[13px] text-[var(--text-secondary)]">{note}</p>

      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void pick(e.dataTransfer.files[0]); }}
        className={`flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-4 text-center text-[14px] ${over ? 'border-[var(--accent-primary)]' : 'border-[var(--border-subtle)]'}`}>
        <Upload size={22} aria-hidden="true" />
        <span>{clip ? `${clip.name} (${clip.info})` : 'Drop a recording or video here, or click to choose. Up to 15 minutes stays whole.'}</span>
        <input type="file" accept="audio/*,video/*,.mp3,.wav,.m4a,.mp4,.mov,.webm" className="sr-only" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
      </label>

      {converting !== null && (
        <div className="flex items-center gap-3 text-[13px]">
          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          <span>Getting the file ready</span>
          <progress value={converting} max={100} className="flex-1" aria-label="Conversion progress" />
          <span>{converting}%</span>
        </div>
      )}

      {clip && (
        <div className="space-y-2">
          <label className="block text-[12px] font-bold text-[var(--text-secondary)]">Title shown in the list
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-3 text-[16px] text-[var(--text-primary)]" />
          </label>
          <button type="button" onClick={upload} disabled={progress !== null || !clean(title)} className={`${chip(true)} disabled:opacity-60`}>Upload audio</button>
        </div>
      )}

      {progress !== null && (
        <div className="flex items-center gap-3 text-[13px]">
          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          <progress value={progress} max={100} className="flex-1" aria-label="Upload progress" />
          <span>{progress}%</span>
        </div>
      )}
      <p role="status" aria-live="polite" className="text-[13px]">{message}</p>

      <ul className="space-y-2">
        {files.length === 0 && <li className="text-[13px] text-[var(--text-muted)]">No uploaded files in this list yet.</li>}
        {files.map((f) => (
          <li key={f.path} className="rounded-2xl border border-[var(--border-subtle)] p-3">
            <div className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{clean(f.name)}</span>
              {!urls[f.path] && <button type="button" onClick={() => void play(f.path)} className={chip(false)}>Play</button>}
              <button type="button" onClick={() => void remove(f.path, f.name)} aria-label={`Delete ${clean(f.name)}`} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--border-subtle)]"><Trash2 size={16} aria-hidden="true" /></button>
            </div>
            {urls[f.path] && <audio controls autoPlay src={urls[f.path]} className="mt-2 w-full" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
