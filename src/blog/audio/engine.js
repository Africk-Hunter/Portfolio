// The audio converter's engine. Everything runs in the browser tab: nothing is uploaded.
//
// Mediabunny (https://mediabunny.dev) reads the input, decodes and re-encodes it with the browser's own WebCodecs
// encoders (hardware where there is one) and writes the output container. Where a browser has no encoder for a codec
// (MP3 everywhere, AAC in Firefox, FLAC in most), a WebAssembly build of LAME, libavcodec or libFLAC is registered in
// its place. All of it is loaded on first use, so the prerendered page carries none of it.
//
// Sources the browser's WebCodecs can't decode (older Safari, some Linux Firefox builds) go through the Web Audio
// decoder instead, which every browser has.

export const FORMATS = [
  { id: 'mp3', label: 'MP3', note: 'Plays anywhere', lossy: true },
  { id: 'm4a', label: 'M4A', note: 'AAC, for Apple', lossy: true },
  { id: 'wav', label: 'WAV', note: 'Uncompressed', lossy: false },
  { id: 'flac', label: 'FLAC', note: 'Lossless, half size', lossy: false },
  { id: 'ogg', label: 'OGG', note: 'Opus, smallest', lossy: true },
];

// Bitrates (kbps) for the three quality settings, per lossy format.
export const QUALITIES = ['small', 'standard', 'best'];
export const QUALITY_LABELS = { small: 'Small', standard: 'Standard', best: 'Best' };
export const KBPS = { mp3: [128, 192, 320], m4a: [128, 192, 256], ogg: [96, 128, 192] };

const CODEC = { mp3: 'mp3', m4a: 'aac', flac: 'flac', ogg: 'opus' };
const LOSSY_CODECS = ['aac', 'mp3', 'opus', 'vorbis', 'ac3', 'eac3', 'dts'];

let engine;
/** Loads mediabunny once. Safe to call early (on idle) to warm it up. */
export const loadEngine = () => (engine ??= import('mediabunny'));

const ready = {};
/**
 * Makes sure an encoder for the format exists, registering a WebAssembly one when the browser has none.
 * Resolves to false when the format can't be written in this browser at all (OGG/Opus without a native encoder).
 */
export const prepare = (id) => (ready[id] ??= (async () => {
  const mb = await loadEngine();
  if (id === 'wav') return true;
  if (await mb.canEncodeAudio(CODEC[id])) return true;
  if (id === 'mp3') (await import('@mediabunny/mp3-encoder')).registerMp3Encoder();
  else if (id === 'm4a') (await import('@mediabunny/aac-encoder')).registerAacEncoder();
  else if (id === 'flac') (await import('@mediabunny/flac-encoder')).registerFlacEncoder();
  else return false;
  return true;
})().catch((e) => { delete ready[id]; throw e; }));

const outputFormat = (mb, id) => ({
  mp3: () => new mb.Mp3OutputFormat(),
  m4a: () => new mb.Mp4OutputFormat({ fastStart: 'in-memory' }),
  wav: () => new mb.WavOutputFormat(),
  flac: () => new mb.FlacOutputFormat(),
  ogg: () => new mb.OggOutputFormat(),
})[id]();

const MIME = { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg' };

/** The file's type for display: its extension, or failing that the container mediabunny detected. */
export const extOf = (name) => (/\.([a-z0-9]{2,5})$/i.exec(name)?.[1] || '').toUpperCase();
export const outName = (name, id) => `${name.replace(/\.[a-z0-9]{2,5}$/i, '') || 'audio'}.${id}`;

// FLAC keeps its bit depth in the STREAMINFO block of the decoder description. Used so a 24-bit FLAC becomes a
// 24-bit WAV and a 16-bit one stays 16-bit.
async function flacBits(track) {
  try {
    const d = new Uint8Array((await track.getDecoderConfig())?.description ?? []);
    const off = d[0] === 0x66 && d[1] === 0x4c && d[2] === 0x61 && d[3] === 0x43 ? 8 : 4; // after "fLaC" + block header
    const bits = (((d[off + 12] & 1) << 4) | (d[off + 13] >> 4)) + 1;
    return [16, 24, 32].includes(bits) ? bits : 24;
  } catch { return 24; }
}

const quality = (mb, id, q) => (KBPS[id] ? new mb.Quality({ bitrate: KBPS[id][QUALITIES.indexOf(q)] * 1000 }) : undefined);

/**
 * Converts one file. Resolves to { blob, name, lossySource }. `onProgress` gets 0..1.
 * `signal` cancels it (the promise then rejects with an AbortError).
 */
export async function convert(file, id, q, { onProgress, signal } = {}) {
  const mb = await loadEngine();
  if (!(await prepare(id))) throw new Error(`This browser can’t write ${id.toUpperCase()}.`);
  if (signal?.aborted) throw new DOMException('Canceled', 'AbortError');

  const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
  try {
    let track;
    try { track = await input.getPrimaryAudioTrack(); } catch { throw new Error('This file isn’t a format I can read.'); }
    if (!track) throw new Error('There’s no audio in this file.');
    const lossySource = LOSSY_CODECS.includes(track.codec);
    const format = FORMATS.find((f) => f.id === id);

    const audio = { quality: quality(mb, id, q), forceTranscode: format.lossy };
    if (CODEC[id]) audio.codec = CODEC[id];
    // A lossy source made lossless only needs 16 bits; anything more is a bigger file holding the same sound.
    if (id === 'wav') audio.codec = lossySource ? 'pcm-s16' : track.codec === 'flac' ? `pcm-s${await flacBits(track)}` : undefined;
    if (id === 'flac' && lossySource) audio.sampleFormat = 's16';

    const target = new mb.BufferTarget();
    const output = new mb.Output({ format: outputFormat(mb, id), target });
    const conversion = await mb.Conversion.init({
      input, output, tracks: 'primary', video: { discard: true }, audio, showWarnings: false,
    });

    if (!conversion.isValid) {
      const why = conversion.discardedTracks.find((t) => t.track.type === 'audio')?.reason;
      if (why === 'undecodable_source_codec' || why === 'unknown_source_codec') {
        const blob = await viaWebAudio(mb, file, id, q, track, { onProgress, signal });
        return { blob, name: outName(file.name, id), lossySource };
      }
      throw new Error(why === 'no_encodable_target_codec' ? `This browser can’t write ${format.label} from this file.` : 'This file couldn’t be converted.');
    }

    const stop = () => conversion.cancel();
    signal?.addEventListener('abort', stop, { once: true });
    if (onProgress) conversion.onProgress = onProgress;
    try {
      await conversion.execute();
    } catch (e) {
      if (signal?.aborted) throw new DOMException('Canceled', 'AbortError');
      throw e;
    } finally {
      signal?.removeEventListener('abort', stop);
    }
    return { blob: new Blob([target.buffer], { type: MIME[id] }), name: outName(file.name, id), lossySource };
  } finally {
    input.dispose?.();
  }
}

// Fallback: let the browser's Web Audio decoder read the file, then encode the decoded PCM. Tags are not carried over.
async function viaWebAudio(mb, file, id, q, track, { onProgress, signal }) {
  const Ctx = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!Ctx) throw new Error('This browser can’t read this file.');
  const rate = track.sampleRate || 48000;
  const ctx = new Ctx(Math.max(1, Math.min(2, track.numberOfChannels || 2)), 1, rate);
  let buffer;
  try { buffer = await ctx.decodeAudioData(await file.arrayBuffer()); } catch { throw new Error('This browser can’t read this file.'); }
  if (signal?.aborted) throw new DOMException('Canceled', 'AbortError');
  onProgress?.(0.5);

  const target = new mb.BufferTarget();
  const output = new mb.Output({ format: outputFormat(mb, id), target });
  const source = new mb.AudioBufferSource({ codec: CODEC[id] ?? 'pcm-s16', quality: quality(mb, id, q) });
  output.addAudioTrack(source);
  await output.start();
  await source.add(buffer);
  source.close();
  await output.finalize();
  onProgress?.(1);
  return new Blob([target.buffer], { type: MIME[id] });
}

// ── ZIP (stored, no compression: audio doesn't compress) ─────────────────────────
let crcTable;
function crc32(u8) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let c = ~0;
  for (let i = 0; i < u8.length; i++) c = crcTable[(c ^ u8[i]) & 255] ^ (c >>> 8);
  return ~c >>> 0;
}

/** Packs { name, blob } files into one .zip Blob. Repeated names get " (2)", " (3)" and so on. */
export async function zip(files) {
  const enc = new TextEncoder();
  const now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const seen = new Map();
  const parts = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    let name = f.name;
    const n = (seen.get(name) || 0) + 1;
    seen.set(f.name, n);
    if (n > 1) name = name.replace(/(\.[^.]+)?$/, ` (${n})$1`);
    const bytes = new Uint8Array(await f.blob.arrayBuffer());
    const nm = enc.encode(name);
    const crc = crc32(bytes);

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // names are UTF-8
    local.setUint16(10, time, true);
    local.setUint16(12, date, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, bytes.length, true);
    local.setUint32(22, bytes.length, true);
    local.setUint16(26, nm.length, true);
    parts.push(local, nm, bytes);

    const dir = new DataView(new ArrayBuffer(46));
    dir.setUint32(0, 0x02014b50, true);
    dir.setUint16(4, 20, true);
    dir.setUint16(6, 20, true);
    dir.setUint16(8, 0x0800, true);
    dir.setUint16(12, time, true);
    dir.setUint16(14, date, true);
    dir.setUint32(16, crc, true);
    dir.setUint32(20, bytes.length, true);
    dir.setUint32(24, bytes.length, true);
    dir.setUint16(28, nm.length, true);
    dir.setUint32(42, offset, true);
    central.push(dir, nm);
    offset += 30 + nm.length + bytes.length;
  }
  const size = central.reduce((s, p) => s + p.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end], { type: 'application/zip' });
}

/** Saves a Blob as a download. */
export function save(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
