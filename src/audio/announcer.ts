import type { GameAudio } from '@kit/engine/audio/GameAudio';
import { pianoTone, tone } from '@kit/engine/audio/synth';
import type { Announcement } from './clips';

export type Lang = 'm' | 'c' | 'e';
export type AnnounceKind = 'arrive' | 'next' | 'welcome';
type State = { lang: Lang | null; serial: number; kind: AnnounceKind | null };
const state: State = { lang: null, serial: 0, kind: null };
const listeners = new Set<() => void>();
const notify = () => { for (const listener of listeners) listener(); };

// Subway announcements are deliberately slower and flatter than conversational TTS.
const SPEECH_STYLE: Record<Lang, { rate: number; pitch: number; gapMs: number }> = {
  m: { rate: 0.9, pitch: 1, gapMs: 360 },
  c: { rate: 0.88, pitch: 1, gapMs: 360 },
  e: { rate: 0.8, pitch: 0.95, gapMs: 520 },
};

/** 界面读取当前正在播报的语种（高亮字幕用） */
export const announcerState = () => state;
export function subscribeAnnouncer(listener: () => void): () => void { listeners.add(listener); return () => listeners.delete(listener); }

/** 到站“叮咚”提示音（两个下行的柔和音） */
export function chime(audio: GameAudio): void {
  audio.custom((ctx, out, t) => {
    pianoTone(ctx, out, 659.25, t, 0.9, 0.35);
    pianoTone(ctx, out, 523.25, t + 0.42, 1.2, 0.35);
  }, 'chime');
}

/** 列车鸣笛：两个和声的方波，带一点起伏 */
export function horn(audio: GameAudio): void {
  audio.custom((ctx, out, t) => {
    tone(ctx, out, 311, t, { attack: 0.03, decay: 0.7, peak: 0.12 }, 'square', 300);
    tone(ctx, out, 392, t, { attack: 0.03, decay: 0.7, peak: 0.1 }, 'square', 380);
  }, 'horn');
}

/** 开门提示“叮咚叮咚” */
export function doorChime(audio: GameAudio): void {
  audio.custom((ctx, out, t) => {
    for (let i = 0; i < 2; i++) {
      pianoTone(ctx, out, 880, t + i * 0.7, 0.6, 0.3);
      pianoTone(ctx, out, 698.46, t + i * 0.7 + 0.32, 0.7, 0.3);
    }
  }, 'doorChime');
}

/** 对面列车驶过：由远及近的低沉呼啸 */
export function passBy(audio: GameAudio): void {
  audio.custom((ctx, out, t) => {
    tone(ctx, out, 70, t, { attack: 0.6, decay: 1.6, peak: 0.25 }, 'sawtooth', 55);
    tone(ctx, out, 140, t + 0.2, { attack: 0.5, decay: 1.2, peak: 0.08 }, 'triangle', 110);
  }, 'passBy');
}

/** 关门提示“嘀嘀嘀” */
export function doorBeep(audio: GameAudio): void {
  audio.custom((ctx, out, t) => {
    for (let i = 0; i < 4; i++) tone(ctx, out, 1200, t + i * 0.28, { attack: 0.01, decay: 0.16, peak: 0.12 }, 'triangle');
  }, 'doorBeep');
}

/**
 * 播报器：按 普通话 → 粤语 → 英语 的顺序依次播放三段录音；新的播报会打断旧的。
 * 单词朗读用独立的声道。音量跟随游戏的总音量和静音开关。
 */
export function createAnnouncer(audio: GameAudio) {
  const voice = new Audio(), word = new Audio();
  voice.preload = word.preload = 'auto';
  let queue: { lang: Lang; src: string }[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  const level = () => (audio.volumes.muted ? 0 : Math.min(1, audio.volumes.master * 1.2));
  const applyVolume = () => { voice.volume = level(); word.volume = level() * 0.9; };
  let generation = 0;
  let request: AbortController | undefined;
  let source: AudioBufferSourceNode | undefined;
  const interrupt = () => {
    generation++;
    clearTimeout(timer);
    request?.abort();
    request = undefined;
    source?.stop();
    source = undefined;
    voice.pause();
    voice.onended = voice.onerror = null;
    try { window.speechSynthesis?.cancel(); } catch { /* unavailable */ }
    queue = [];
    state.kind = null;
    setLang(null);
  };
  const stop = () => { interrupt(); word.pause(); };
  const unsubscribe = audio.subscribe(() => {
    applyVolume();
    if (!level()) stop();
  });
  applyVolume();

  const setLang = (lang: Lang | null) => { state.lang = lang; notify(); };
  const next = () => {
    if (disposed) return;
    const item = queue.shift();
    if (!item) { state.kind = null; setLang(null); return; }
    setLang(item.lang);
    voice.src = item.src;
    applyVolume();
    const id = generation;
    let advanced = false;
    const advance = () => {
      if (advanced || id !== generation) return;
      advanced = true;
      timer = setTimeout(next, 350);
    };
    voice.onended = voice.onerror = advance;
    voice.play().catch(advance);
  };

  const speak = (texts: Record<Lang, string>, delay: number, kind: AnnounceKind, mandarin?: string) => {
    interrupt();
    if (disposed || !level()) return;
    const id = generation;
    state.serial++;
    state.kind = kind;
    // Fetch during the door sounds. Failed or slow requests fall back to TTS.
    const controller = request = new AbortController();
    const prepared = mandarin ? audio.prepareVoice(mandarin, controller.signal).catch(() => null) : null;
    const candidates: { lang: Lang; code: string; text: string }[] = [
      { lang: 'm', code: 'zh-CN', text: texts.m },
      { lang: 'c', code: 'zh-HK', text: texts.c },
      { lang: 'e', code: 'en-US', text: texts.e },
    ];
    const langs = candidates.filter(item => item.text.trim().length > 0);
    setLang(null);
    timer = setTimeout(() => {
      const step = (index: number) => {
        if (id !== generation) return;
        if (index >= langs.length || typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
          state.kind = null;
          setLang(null);
          return;
        }
        const item = langs[index];
        const utterance = new SpeechSynthesisUtterance(item.text);
        utterance.lang = item.code;
        utterance.volume = level();
        const style = SPEECH_STYLE[item.lang];
        utterance.rate = style.rate;
        utterance.pitch = style.pitch;
        try {
          const voices = speechSynthesis.getVoices?.() ?? [];
          const match = voices.find(v => v.lang === item.code) ?? voices.find(v => v.lang?.startsWith(item.code.slice(0, 2)));
          if (match) utterance.voice = match;
        } catch { /* 没有语音列表时用默认声音 */ }
        let advanced = false;
        const go = () => {
          if (advanced || id !== generation) return;
          advanced = true;
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => step(index + 1), style.gapMs);
        };
        utterance.onend = go;
        utterance.onerror = go;
        setLang(item.lang);
        // 兜底：某些环境（无语音包、被静音）不会触发 onend，最多等 8 秒就念下一句
        timer = setTimeout(go, 8000);
        try { speechSynthesis.speak(utterance); } catch { go(); }
      };
      if (!prepared) { step(0); return; }
      timer = setTimeout(() => { controller.abort(); step(0); }, 1500);
      void prepared.then(node => {
        if (controller.signal.aborted || id !== generation) { node?.disconnect(); return; }
        clearTimeout(timer);
        if (!node) { step(0); return; }
        source = node;
        setLang('m');
        node.onended = () => {
          node.disconnect();
          if (id !== generation) return;
          source = undefined;
          timer = setTimeout(() => step(1), SPEECH_STYLE.m.gapMs);
        };
        node.start();
      });
    }, delay * 1000);
  };

  return {
    speak,
    announce(announcement: Announcement, delay = 1.3, kind: AnnounceKind = 'arrive', withChime = true) {
      interrupt();
      if (disposed || !level()) return;
      state.serial++; state.kind = kind;
      queue = [{ lang: 'm', src: announcement.m }, { lang: 'c', src: announcement.c }, { lang: 'e', src: announcement.e }];
      if (withChime) chime(audio);
      timer = setTimeout(next, delay * 1000);
    },
    /** 停止正在进行的播报（换线路、重开时用） */
    stop,
    say(src: string) {
      if (disposed || !level()) return;
      word.pause(); word.src = src; applyVolume();
      void word.play().catch(() => {});
    },
    dispose() {
      disposed = true; stop(); unsubscribe();
    },
  };
}
