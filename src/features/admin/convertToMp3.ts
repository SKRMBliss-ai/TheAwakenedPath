// Gets a recording (MP3, WAV, M4A, or the sound of an MP4/MOV/WebM video) ready
// to upload. An MP3 of up to 15 minutes is used as it is, with no processing.
// Anything else becomes a 128 kbps MP3; a recording over 15 minutes is cut to its
// first ten, with a fade-out. Runs entirely in the browser; the file is read as needed, so large videos work.
// Loaded on demand (the encoder is only for admins who upload).

import {
  ALL_FORMATS, AudioSample, BlobSource, BufferTarget, Conversion, Input, Mp3OutputFormat, Output, canEncodeAudio,
} from 'mediabunny';
import { registerMp3Encoder } from '@mediabunny/mp3-encoder';

let registered = false;

/** Lowers the last `fade` seconds before `end` to silence. */
function fadeOut(sample: AudioSample, end: number, fade: number): AudioSample {
  const from = end - fade;
  if (sample.timestamp + sample.duration <= from) return sample;
  const { numberOfChannels, numberOfFrames, sampleRate, timestamp } = sample;
  const data = new Float32Array(numberOfFrames * numberOfChannels); // one channel after another
  for (let c = 0; c < numberOfChannels; c++) {
    const channel = data.subarray(c * numberOfFrames, (c + 1) * numberOfFrames);
    sample.copyTo(channel, { planeIndex: c, format: 'f32-planar' });
    for (let i = 0; i < numberOfFrames; i++) {
      const t = timestamp + i / sampleRate;
      if (t > from) channel[i] *= Math.max(0, (end - t) / fade);
    }
  }
  return new AudioSample({ data, format: 'f32-planar', numberOfChannels, sampleRate, timestamp });
}

export async function convertToMp3(file: Blob, onProgress: (fraction: number) => void, { keepSeconds = 15.5 * 60, cutSeconds = 600, fadeSeconds = 8, maxBytes = 30 * 1024 * 1024 } = {}) {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  try {
    const duration = await input.computeDuration();
    const cut = duration > keepSeconds; // "about 15 minutes" is allowed through
    const seconds = cut ? cutSeconds : duration;
    if (!cut && file.size <= maxBytes && (await input.getMimeType()).startsWith('audio/mpeg')) {
      return { blob: file, seconds, cut, converted: false };
    }
    if (!registered && !(await canEncodeAudio('mp3'))) { registerMp3Encoder(); registered = true; }
    const target = new BufferTarget();
    const conversion = await Conversion.init({
      input,
      output: new Output({ format: new Mp3OutputFormat(), target }),
      tracks: 'primary',
      trim: { start: 0, end: seconds },
      video: { discard: true },
      audio: {
        codec: 'mp3', bitrate: 128_000, sampleRate: 44100, numberOfChannels: 2, forceTranscode: true,
        process: cut ? (sample) => fadeOut(sample, seconds, fadeSeconds) : undefined,
      },
    });
    if (!conversion.isValid || !conversion.utilizedTracks.length) throw new Error('No sound this browser can read');
    conversion.onProgress = onProgress;
    await conversion.execute();
    return { blob: new Blob([target.buffer!], { type: 'audio/mpeg' }), seconds, cut, converted: true };
  } finally {
    input.dispose();
  }
}
