import { CITY_COUNTRY, type LineDef, type Station } from '../logic/lines';
import type { AnnounceKind } from './announcer';

export interface StationVoice {
  url: string;
  lang: 'm' | 'e';
  keys: string[];
  preferred: boolean;
}

// Each pack starts with a one-line UTF-8 index. Offsets refer to the MP3 payload after it.
const HEADER_BYTES = 4096;

function readIndex(pack: ArrayBuffer) {
  const end = new Uint8Array(pack).indexOf(10);
  if (end < 0 || end >= HEADER_BYTES) throw new Error('Missing voice index');
  const index: Record<string, [number, number]> = JSON.parse(new TextDecoder().decode(pack.slice(0, end)));
  return (key: string) => {
    const [offset, size] = index[key];
    if (!(offset >= 0 && size > 0)) throw new Error('Bad voice index');
    return { start: end + 1 + offset, size };
  };
}

export function extractSpeech(pack: ArrayBuffer, keys: string[]): ArrayBuffer[] {
  const locate = readIndex(pack);
  return keys.map(key => {
    const { start, size } = locate(key);
    if (start + size > pack.byteLength) throw new Error('Truncated voice pack');
    return pack.slice(start, start + size);
  });
}

/** Keep just the selected line. Servers without byte ranges return a complete pack. */
export function createVoiceLoader() {
  let cached: { url: string; locate: ReturnType<typeof readIndex>; parts: Map<string, ArrayBuffer>; full?: ArrayBuffer } | undefined;
  return async ({ url, keys }: StationVoice, signal: AbortSignal) => {
    const read = async (start: number, size: number) => {
      const response = await fetch(url, { signal, headers: { Range: `bytes=${start}-${start + size - 1}` } });
      if (!response.ok) throw new Error('Voice unavailable');
      const data = await response.arrayBuffer();
      if (signal.aborted) throw new Error('Cancelled');
      return { data, full: response.status === 200 };
    };
    if (cached?.url !== url) {
      const { data, full } = await read(0, HEADER_BYTES);
      cached = { url, locate: readIndex(data), parts: new Map(), full: full ? data : undefined };
    }
    const pack = cached;
    if (pack.full) return extractSpeech(pack.full, keys);
    return Promise.all(keys.map(async key => {
      const { start, size } = pack.locate(key);
      let part = pack.parts.get(key);
      if (!part) {
        const { data, full } = await read(start, size);
        if (full) pack.full = data;
        part = full ? data.slice(start, start + size) : data;
        if (part.byteLength !== size) throw new Error('Truncated voice clip');
        pack.parts.set(key, part);
      }
      // decodeAudioData transfers its input buffer.
      return part.slice(0);
    }));
  };
}

export function stationVoice(line: LineDef, kind: AnnounceKind, station: Station): StationVoice {
  const city = line.city ?? 'gz';
  // Hong Kong and Taipei currently ship Latin-script station names.
  const chinese = CITY_COUNTRY[city] === 'cn' && city !== 'hkg' && city !== 'tpe';
  const name = '@' + (chinese ? station.zh : station.en);
  const full = city === 'sh' && line.name === '5号线';
  const keys = full ? [kind + name] : kind === 'arrive' && chinese ? [name, kind] : [kind, name];
  return {
    url: `${import.meta.env.BASE_URL}assets/voice/stops-v1/${line.id}.bin`,
    lang: chinese ? 'm' : 'e', keys, preferred: full,
  };
}
