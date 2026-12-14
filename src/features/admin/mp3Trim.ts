// Cuts an MP3 to its first ten minutes and fades the end, without re-encoding:
// whole frames are copied, and in the last seconds each frame's "global gain"
// field is lowered (1.5 dB a step). No library, no server, no quality loss. The
// output keeps the source bitrate. MPEG Layer III only.

const RATES_V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const RATES_V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const SAMPLE_RATES = [44100, 48000, 32000];

interface Frame { length: number; samples: number; rate: number; mpeg1: boolean; mono: boolean; side: number }

function frameAt(d: Uint8Array, i: number): Frame | null {
  if (i + 4 > d.length || d[i] !== 0xff || (d[i + 1] & 0xe0) !== 0xe0) return null;
  const version = (d[i + 1] >> 3) & 3; // 3 = MPEG1, 2 = MPEG2, 0 = MPEG2.5
  const layer = (d[i + 1] >> 1) & 3; // 1 = Layer III
  const bitrateIndex = d[i + 2] >> 4;
  const rateIndex = (d[i + 2] >> 2) & 3;
  if (version === 1 || layer !== 1 || bitrateIndex === 0 || bitrateIndex === 15 || rateIndex === 3) return null;
  const mpeg1 = version === 3;
  const rate = SAMPLE_RATES[rateIndex] / (mpeg1 ? 1 : version === 2 ? 2 : 4);
  const bitrate = (mpeg1 ? RATES_V1 : RATES_V2)[bitrateIndex] * 1000;
  return {
    length: Math.floor(((mpeg1 ? 144 : 72) * bitrate) / rate) + ((d[i + 2] >> 1) & 1),
    samples: mpeg1 ? 1152 : 576,
    rate,
    mpeg1,
    mono: d[i + 3] >> 6 === 3,
    side: 4 + (d[i + 1] & 1 ? 0 : 2), // a 2-byte CRC follows the header when the bit is 0
  };
}

function firstFrame(d: Uint8Array): number {
  let i = 0;
  while (d[i] === 0x49 && d[i + 1] === 0x44 && d[i + 2] === 0x33) { // ID3v2 tag(s)
    i += 10 + ((d[i + 6] << 21) | (d[i + 7] << 14) | (d[i + 8] << 7) | d[i + 9]) + (d[i + 5] & 0x10 ? 10 : 0);
  }
  // Two headers in a row, so stray 0xFF bytes are not taken for audio.
  for (; i < d.length; i++) {
    const f = frameAt(d, i);
    if (f && frameAt(d, i + f.length)) return i;
  }
  return -1;
}

/** The first frame of many MP3s holds only the total length; it would now be wrong. */
function isInfoFrame(d: Uint8Array, i: number, f: Frame): boolean {
  const sideBytes = f.mpeg1 ? (f.mono ? 17 : 32) : f.mono ? 9 : 17;
  return [f.side + sideBytes, 36].some((o) => ['Xing', 'Info', 'VBRI'].includes(String.fromCharCode(...d.subarray(i + o, i + o + 4))));
}

/** Lowers the 8-bit global gain that starts at this bit of the buffer. */
function lowerGain(d: Uint8Array, bit: number, steps: number) {
  const byte = bit >> 3;
  const shift = 8 - (bit & 7);
  const pair = (d[byte] << 8) | d[byte + 1];
  const gain = Math.max(0, ((pair >> shift) & 0xff) - steps);
  const next = (pair & ~(0xff << shift)) | (gain << shift);
  d[byte] = next >> 8;
  d[byte + 1] = next & 0xff;
}

export function trimMp3(source: Uint8Array, maxSeconds = 600, fadeSeconds = 8) {
  const start = firstFrame(source);
  if (start < 0) throw new Error('not an MP3');
  const frames: { at: number; time: number; f: Frame }[] = [];
  const first = frameAt(source, start)!;
  let at = start;
  let seconds = 0;
  let cut = false;
  while (at < source.length) {
    const f = frameAt(source, at);
    if (!f || f.rate !== first.rate || f.mpeg1 !== first.mpeg1) { at++; continue; }
    if (at + f.length > source.length) break;
    if (frames.length === 0 && at === start && isInfoFrame(source, at, f)) { at += f.length; continue; }
    if (seconds >= maxSeconds) { cut = true; break; }
    frames.push({ at, time: seconds, f });
    seconds += f.samples / f.rate;
    at += f.length;
  }
  const out = new Uint8Array(frames.reduce((n, x) => n + x.f.length, 0));
  let to = 0;
  for (const { at: from, time, f } of frames) {
    out.set(source.subarray(from, from + f.length), to);
    if (cut && time > seconds - fadeSeconds) {
      const channels = f.mono ? 1 : 2;
      const granules = f.mpeg1 ? 2 : 1;
      const sideBit = (to + f.side) * 8;
      const firstGain = sideBit + (f.mpeg1 ? 9 + (f.mono ? 5 : 3) + 4 * channels : 8 + (f.mono ? 1 : 2)) + 21;
      for (let g = 0; g < granules; g++) {
        const left = Math.max(0.001, (seconds - time - (g * 576) / f.rate) / fadeSeconds);
        const steps = Math.round((-20 * Math.log10(Math.min(1, left))) / 1.5);
        for (let c = 0; c < channels; c++) lowerGain(out, firstGain + (g * channels + c) * (f.mpeg1 ? 59 : 63), steps);
      }
    }
    to += f.length;
  }
  return { audio: out, seconds, cut };
}
