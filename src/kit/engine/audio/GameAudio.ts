import { Ambience, type AmbienceName } from './ambience';
import { MusicPlayer, type MusicMood } from './music';
import { playSfx, SFX, type SfxName } from './sfx';
import { createReverb } from './synth';

export type VolumeSettings = { master: number; music: number; sfx: number; muted: boolean };

const DEFAULT_VOLUMES: VolumeSettings = { master: 0.8, music: 0.45, sfx: 0.8, muted: false };

export type PlayOptions = {
  /** 音量倍数，默认 1。 */
  volume?: number;
  /** 延迟秒数。 */
  delay?: number;
};

/**
 * 声音总入口（engine.audio）：音效、环境声、配乐、音量与静音。
 * - 浏览器要求用户先操作页面才能出声：第一次点击或按键之前的 play 会被忽略，
 *   环境声和配乐会记住，解锁后自动开始。
 * - 音量与静音按游戏分别记在本机浏览器里。
 */
export class GameAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private ambienceBus: GainNode | null = null;
  private music: MusicPlayer | null = null;
  private ambience: Ambience | null = null;
  private wantedMusic: { mood: MusicMood; seed: number } | null = null;
  private readonly wantedAmbience = new Map<AmbienceName, number>();
  private readonly lastPlayed = new Map<string, number>();
  private readonly listeners = new Set<() => void>();
  private readonly storageKey: string;
  private disposed = false;
  volumes: VolumeSettings;

  constructor(gameId: string) {
    this.storageKey = `proto-audio:${gameId}`;
    this.volumes = { ...DEFAULT_VOLUMES, ...this.readVolumes() };
    if (typeof window === 'undefined') return;
    window.addEventListener('pointerdown', this.unlock, true);
    window.addEventListener('touchend', this.unlock, true);
    window.addEventListener('keydown', this.unlock, true);
    document.addEventListener('visibilitychange', this.resume);
  }

  /** Decode speech on the gesture-unlocked context, bypassing music and effects. */
  async prepareVoice(input: string | (() => Promise<ArrayBuffer[]>), signal: AbortSignal): Promise<AudioBufferSourceNode> {
    const ctx = this.ctx, master = this.master;
    if (!ctx || !master) throw new Error('Audio unavailable');
    let parts: ArrayBuffer[];
    if (typeof input === 'string') {
      const response = await fetch(input, { signal });
      if (!response.ok) throw new Error('Voice unavailable');
      parts = [await response.arrayBuffer()];
    } else parts = await input();
    const clips = await Promise.all(parts.map(part => ctx.decodeAudioData(part)));
    const buffer = clips.length === 1 ? clips[0] : ctx.createBuffer(1, clips.reduce((n, c) => n + c.length, 0), ctx.sampleRate);
    if (clips.length > 1) {
      let offset = 0;
      for (const clip of clips) {
        buffer.copyToChannel(clip.getChannelData(0), 0, offset);
        offset += clip.length;
      }
    }
    if (signal.aborted || ctx.state !== 'running') throw new Error('Audio suspended');
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(master);
    return source;
  }

  /** 是否已经能出声（用户已经操作过页面）。 */
  get ready(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  /** 播放一个通用音效。同一音效 40 毫秒内只响一次，避免叠成噪音。 */
  play(name: SfxName, options: PlayOptions = {}): void {
    if (!this.ctx || !this.sfxBus || !this.gate(name)) return;
    playSfx(this.ctx, this.sfxBus, name, this.ctx.currentTime + 0.01 + (options.delay ?? 0), SFX[name].volume * (options.volume ?? 1));
  }

  /**
   * 播放自己合成的音效：在回调里用 synth.ts 的 tone / pianoTone / noiseBurst 组合。
   *   audio.custom((ctx, out, t) => tone(ctx, out, 440, t, { attack: .01, decay: .3, peak: .3 }), 'myBeep');
   */
  custom(build: (ctx: AudioContext, out: AudioNode, time: number) => void, key = 'custom'): void {
    if (!this.ctx || !this.sfxBus || !this.gate(key)) return;
    build(this.ctx, this.sfxBus, this.ctx.currentTime + 0.01);
  }

  /** 环境声强度 0–1（0 关闭）；每帧调用也没关系，内部平滑过渡。 */
  setAmbience(name: AmbienceName, level: number): void {
    if (this.wantedAmbience.get(name) === level) return;
    this.wantedAmbience.set(name, level);
    this.ambience?.set(name, level);
  }

  /** 播放程序生成的配乐；同一 mood + seed 重复调用不会重新开始。 */
  playMusic(mood: MusicMood, seed = 1): void {
    this.wantedMusic = { mood, seed };
    this.music?.play(mood, seed);
  }

  stopMusic(): void {
    this.wantedMusic = null;
    this.music?.stop();
  }

  setVolume(kind: 'master' | 'music' | 'sfx', value: number): void {
    this.volumes = { ...this.volumes, [kind]: Math.max(0, Math.min(1, value)) };
    this.applyVolumes();
  }

  setMuted(muted: boolean): void {
    this.volumes = { ...this.volumes, muted };
    this.applyVolumes();
  }

  /** 界面订阅音量/静音变化。 */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  dispose(): void {
    this.disposed = true;
    window.removeEventListener('pointerdown', this.unlock, true);
    window.removeEventListener('touchend', this.unlock, true);
    window.removeEventListener('keydown', this.unlock, true);
    document.removeEventListener('visibilitychange', this.resume);
    this.music?.stop(0.1);
    this.ambience?.dispose();
    void this.ctx?.close().catch(() => {});
  }

  private gate(key: string): boolean {
    const now = performance.now();
    if (now - (this.lastPlayed.get(key) ?? -Infinity) < 40) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  private readonly unlock = () => {
    if (this.disposed) return;
    if (!this.ctx) {
      const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return;
      const ctx = new Context();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.connect(ctx.destination);
      const reverb = createReverb(ctx);
      reverb.output.connect(this.master);
      this.musicBus = ctx.createGain();
      this.musicBus.connect(reverb.input);
      this.sfxBus = ctx.createGain();
      this.sfxBus.connect(reverb.input);
      this.ambienceBus = ctx.createGain();
      this.ambienceBus.connect(this.master);
      this.music = new MusicPlayer(ctx, this.musicBus);
      this.ambience = new Ambience(ctx, this.ambienceBus);
      this.applyVolumes();
      for (const [name, level] of this.wantedAmbience) this.ambience.set(name, level);
      if (this.wantedMusic) this.music.play(this.wantedMusic.mood, this.wantedMusic.seed);
    }
    this.resume();
  };

  private readonly resume = () => {
    if (this.ctx?.state === 'suspended' && document.visibilityState === 'visible') void this.ctx.resume().catch(() => {});
  };

  private applyVolumes(): void {
    const { master, music, sfx, muted } = this.volumes;
    if (this.ctx && this.master && this.musicBus && this.sfxBus && this.ambienceBus) {
      const now = this.ctx.currentTime;
      this.master.gain.setTargetAtTime(muted ? 0 : master, now, 0.05);
      this.musicBus.gain.setTargetAtTime(music, now, 0.05);
      this.sfxBus.gain.setTargetAtTime(sfx, now, 0.05);
      this.ambienceBus.gain.setTargetAtTime(sfx, now, 0.05);
    }
    try { localStorage.setItem(this.storageKey, JSON.stringify(this.volumes)); } catch { /* 存不了就只在本次生效 */ }
    for (const listener of this.listeners) listener();
  }

  private readVolumes(): Partial<VolumeSettings> {
    try { return JSON.parse(localStorage.getItem(this.storageKey) ?? '{}'); } catch { return {}; }
  }
}
