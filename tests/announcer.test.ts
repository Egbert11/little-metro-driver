import { statSync } from 'node:fs';
import { afterEach, expect, test, vi } from 'vitest';
import type { GameAudio } from '@kit/engine/audio/GameAudio';
import { createAnnouncer, announcerState } from '../src/audio/announcer';
import { mandarinClip } from '../src/audio/clips';
import { LINES } from '../src/logic/lines';

test('Shanghai 4 has local Mandarin for both events at every station', () => {
  const line = LINES['sh-line-3'];
  expect(line.stations).toHaveLength(26);
  expect(line.stations.slice(0, 3).map(s => s.zh)).toEqual(['宜山路', '虹桥路', '延安西路']);
  const paths = [mandarinClip(line, 'welcome'), ...line.stations.flatMap(s =>
    [mandarinClip(line, 'next', s.zh), mandarinClip(line, 'arrive', s.zh)])];
  expect(new Set(paths).size).toBe(53);
  for (const path of paths) expect(statSync('public' + decodeURI(path!)).size).toBeGreaterThan(8000);
  expect(mandarinClip(LINES.line4, 'welcome')).toBeUndefined();
  expect(mandarinClip(LINES['sh-line-2'], 'welcome')).toBeUndefined();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup() {
  vi.useFakeTimers();
  vi.stubGlobal('Audio', class { pause() {} });
  vi.stubGlobal('window', globalThis);
  const node = { start: vi.fn(), stop: vi.fn(), disconnect: vi.fn() };
  const prepareVoice = vi.fn().mockResolvedValue(node);
  const audio = { volumes: { muted: false, master: 1 }, subscribe: () => () => {}, prepareVoice };
  return { player: createAnnouncer(audio as unknown as GameAudio), node, audio };
}
const texts = { m: '下一站，虹桥路。', c: '下一站，虹橋路。', e: 'Next stop' };

test('plays without Web Speech, stops on switch and respects mute', async () => {
  const { player, node, audio } = setup();
  player.speak(texts, 1, 'next', 'local.mp3');
  await vi.advanceTimersByTimeAsync(1000);
  expect(node.start).toHaveBeenCalledOnce();
  expect(announcerState()).toMatchObject({ kind: 'next', lang: 'm' });
  player.stop();
  expect(node.stop).toHaveBeenCalledOnce();
  audio.volumes.muted = true;
  player.speak(texts, 0, 'arrive', 'local.mp3');
  await vi.advanceTimersByTimeAsync(1);
  expect(node.start).toHaveBeenCalledOnce();
  player.dispose();
});

test('late TTS cancellation cannot clear the next line timer, missing clip uses TTS', async () => {
  const { player, audio } = setup();
  const speak = vi.fn();
  vi.stubGlobal('speechSynthesis', { speak, cancel: vi.fn() });
  vi.stubGlobal('SpeechSynthesisUtterance', class {});
  player.speak(texts, 0, 'welcome');
  await vi.advanceTimersByTimeAsync(1);
  audio.prepareVoice.mockRejectedValueOnce(new Error('404'));
  player.speak(texts, 1, 'next', 'missing.mp3');
  speak.mock.calls[0][0].onerror();
  await vi.advanceTimersByTimeAsync(1000);
  expect(speak.mock.calls[1][0].lang).toBe('zh-CN');
  player.dispose();
});

test('a device voice that never starts falls back once and a late error does not replay', async () => {
  const { player, node } = setup();
  const synthesis = { getVoices: () => [{ lang: 'zh-CN' }], speak: vi.fn(), cancel: vi.fn() };
  vi.stubGlobal('speechSynthesis', synthesis);
  vi.stubGlobal('SpeechSynthesisUtterance', class {});
  player.speak(texts, 0, 'next', { url: 'pack.bin', keys: ['next', '@虹桥路'], lang: 'm', preferred: false });
  await vi.advanceTimersByTimeAsync(1801);
  expect(node.start).toHaveBeenCalledOnce();
  synthesis.speak.mock.calls[0][0].onerror();
  await vi.advanceTimersByTimeAsync(500);
  expect(synthesis.speak).toHaveBeenCalledOnce();
  player.dispose();
});

test('a pending voice pack cannot play after changing line', async () => {
  const { player, audio, node } = setup();
  let resolve!: (value: typeof node) => void;
  audio.prepareVoice.mockReturnValueOnce(new Promise(done => { resolve = done; }));
  player.speak(texts, 0, 'next', { url: 'pack.bin', keys: ['next', '@虹桥路'], lang: 'm', preferred: false });
  await vi.advanceTimersByTimeAsync(1);
  player.stop();
  resolve(node);
  await vi.advanceTimersByTimeAsync(2000);
  expect(node.start).not.toHaveBeenCalled();
  player.dispose();
});

test('slow local speech still plays when Web Speech is unavailable', async () => {
  const { player, audio, node } = setup();
  audio.prepareVoice.mockReturnValueOnce(new Promise(done => setTimeout(() => done(node), 5000)));
  player.speak(texts, 0, 'next', { url: 'pack.bin', keys: ['next', '@虹桥路'], lang: 'm', preferred: true });
  await vi.advanceTimersByTimeAsync(5001);
  expect(node.start).toHaveBeenCalledOnce();
  player.dispose();
});
