import { CITY_COUNTRY, type LineDef, type Station } from '../logic/lines';
import type { AnnounceKind } from './announcer';

export interface StationVoice {
  url: string;
  lang: 'm' | 'e';
  keys: string[];
  preferred: boolean;
}

// Each pack starts with a one-line UTF-8 index. Offsets refer to the MP3 payload after it.
export function extractSpeech(pack: ArrayBuffer, keys: string[]): ArrayBuffer[] {
  const end = new Uint8Array(pack).indexOf(10);
  if (end < 0) throw new Error('Missing voice index');
  const index: Record<string, [number, number]> = JSON.parse(new TextDecoder().decode(pack.slice(0, end)));
  return keys.map(key => {
    const [offset, size] = index[key];
    const start = end + 1 + offset;
    if (!(offset >= 0 && size > 0 && start + size <= pack.byteLength)) throw new Error('Bad voice index');
    return pack.slice(start, start + size);
  });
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
