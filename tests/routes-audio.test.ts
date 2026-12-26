import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { LINE_IDS, LINES } from '../src/logic/lines';
import { createWorld, NO_INTENT, startDriving, step, type GameEvent } from '../src/logic/world';
import { arrivalsOf, nextStopsOf } from '../src/audio/clips';
import { extractSpeech, stationVoice } from '../src/audio/stationVoice';

test('all playable branches emit one ordered departure and arrival per segment with local speech', () => {
  const drive = { ...NO_INTENT, forward: true };
  for (const id of LINE_IDS) {
    const line = LINES[id];
    const world = createWorld(123, id);
    world.items = []; // Pickups do not affect station timing.
    const events: string[] = [];
    const collect = (event: GameEvent) => {
      if (event.type === 'depart') events.push('next' + event.next);
      if (event.type === 'arrive') events.push('arrive' + event.station);
      if (event.type === 'welcome') events.push('welcome');
    };
    startDriving(world, collect);
    const stations = line.stations;
    for (let i = 0; world.phase !== 'done' && i < stations.length * 3000; i++) step(world, 0.2, drive, collect);
    const expected = ['welcome'];
    const path = stationVoice(line, 'welcome', stations.at(-1)!).url;
    const pack = new Uint8Array(readFileSync('public' + path)).buffer;
    const check = (kind: 'next' | 'arrive' | 'welcome', index: number) => {
      const station = stations[index];
      if (!station.zh.trim() || !station.en.trim()) throw Error(id + ' empty station ' + index);
      const spec = stationVoice(line, kind, station);
      for (const part of extractSpeech(pack, spec.keys)) {
        if (part.byteLength < 300) throw Error(id + ' short audio ' + spec.keys);
      }
    };
    check('welcome', stations.length - 1);
    for (let i = 1; i < stations.length; i++) {
      expected.push('next' + i, 'arrive' + i);
      check('next', i);
      check('arrive', i);
      for (const clip of [arrivalsOf(id)[i], nextStopsOf(id)[i]]) {
        if (clip) for (const url of Object.values(clip)) expect(readFileSync('public' + url).length).toBeGreaterThan(300);
      }
    }
    expect(events, id).toEqual(expected);
  }
}, 30000);
