import { midiToFreq, pianoTone, tone } from './synth';

/** 配乐情绪。每种情绪生成一段 8 小节的柔和钢琴循环，同一种子每次一样。 */
export type MusicMood = 'calm' | 'bright' | 'playful' | 'night' | 'tense';

type MoodSpec = {
  bpm: number;
  /** 主音 MIDI */
  root: number;
  /** 旋律音阶（相对主音的半音） */
  scale: number[];
  /** 每小节和弦（相对主音的半音） */
  chords: number[][];
  /** 每个八分音符出旋律音的概率 */
  density: number;
  /** 旋律音长（拍） */
  noteBeats: number;
  /** 低音是否每拍都弹（紧张感） */
  pulse: boolean;
};

const MAJOR_PENTA = [0, 2, 4, 7, 9];
const MINOR_PENTA = [0, 3, 5, 7, 10];

const MOODS: Record<MusicMood, MoodSpec> = {
  calm: { bpm: 72, root: 60, scale: MAJOR_PENTA, chords: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], density: 0.45, noteBeats: 1.6, pulse: false },
  bright: { bpm: 96, root: 67, scale: MAJOR_PENTA, chords: [[0, 4, 7], [-7, -3, 0], [-3, 0, 4], [-5, -1, 2]], density: 0.6, noteBeats: 1.1, pulse: false },
  playful: { bpm: 120, root: 65, scale: MAJOR_PENTA, chords: [[0, 4, 7], [-5, -1, 2], [-3, 0, 4], [-7, -3, 0]], density: 0.65, noteBeats: 0.45, pulse: false },
  night: { bpm: 58, root: 57, scale: MINOR_PENTA, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], density: 0.3, noteBeats: 2.2, pulse: false },
  tense: { bpm: 112, root: 50, scale: MINOR_PENTA, chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [0, 3, 7]], density: 0.5, noteBeats: 0.6, pulse: true },
};

type Note = { beat: number; midi: number; beats: number; volume: number; bass?: boolean };

function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BARS = 8;

/** 生成一段循环乐谱：每小节和弦分解 + 五声音阶旋律，旋律多走级进、偶尔留白。 */
function compose(spec: MoodSpec, seed: number): Note[] {
  const rand = seeded(seed);
  const notes: Note[] = [];
  const melodyPool = [...spec.scale.map(s => s + 12), ...spec.scale.map(s => s + 24)];
  let index = Math.floor(melodyPool.length / 2);
  for (let bar = 0; bar < BARS; bar++) {
    const chord = spec.chords[bar % spec.chords.length];
    const start = bar * 4;
    notes.push({ beat: start, midi: spec.root + chord[0] - 12, beats: 3.5, volume: 0.22, bass: true });
    if (spec.pulse) for (let b = 1; b < 4; b++) notes.push({ beat: start + b, midi: spec.root + chord[0] - 12, beats: 0.5, volume: 0.12, bass: true });
    chord.forEach((interval, i) => notes.push({ beat: start + 1 + i, midi: spec.root + interval, beats: 1.4, volume: 0.1 }));
    // 每两小节最后半小节留白，乐句有呼吸。
    const last = bar % 2 === 1 ? 6 : 8;
    for (let eighth = 0; eighth < last; eighth++) {
      if (rand() > spec.density * (eighth % 2 === 0 ? 1.2 : 0.7)) continue;
      const stepSize = rand() < 0.75 ? (rand() < 0.5 ? -1 : 1) : (rand() < 0.5 ? -2 : 2);
      index = Math.max(0, Math.min(melodyPool.length - 1, index + stepSize));
      notes.push({ beat: start + eighth / 2, midi: spec.root + melodyPool[index], beats: spec.noteBeats, volume: 0.16 + rand() * 0.06 });
    }
  }
  return notes.sort((a, b) => a.beat - b.beat);
}

/** 程序生成的循环配乐，按音频时钟提前排程，切后台不断拍。 */
export class MusicPlayer {
  private readonly ctx: AudioContext;
  private readonly out: AudioNode;
  private gain: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private notes: Note[] = [];
  private beatSeconds = 1;
  private loopStart = 0;
  private cursor = 0;
  private loops = 0;
  current: { mood: MusicMood; seed: number } | null = null;

  constructor(ctx: AudioContext, out: AudioNode) {
    this.ctx = ctx;
    this.out = out;
  }

  play(mood: MusicMood, seed = 1): void {
    if (this.current?.mood === mood && this.current.seed === seed) return;
    this.stop(0.8);
    const spec = MOODS[mood];
    this.current = { mood, seed };
    this.notes = compose(spec, seed);
    this.beatSeconds = 60 / spec.bpm;
    this.gain = this.ctx.createGain();
    this.gain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.gain.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 1.2);
    this.gain.connect(this.out);
    this.loopStart = this.ctx.currentTime + 0.1;
    this.cursor = 0;
    this.loops = 0;
    this.schedule();
    this.timer = setInterval(() => this.schedule(), 250);
  }

  stop(fade = 0.8): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    const gain = this.gain;
    this.gain = null;
    this.current = null;
    if (!gain) return;
    const now = this.ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + fade);
    setTimeout(() => gain.disconnect(), (fade + 3) * 1000);
  }

  /** 排好未来 1.5 秒内的音符（后台定时器被限流到每秒一次也不断）。 */
  private schedule(): void {
    if (!this.gain) return;
    const horizon = this.ctx.currentTime + 1.5;
    const loopSeconds = BARS * 4 * this.beatSeconds;
    for (;;) {
      if (this.cursor >= this.notes.length) { this.cursor = 0; this.loops++; }
      const note = this.notes[this.cursor];
      const time = this.loopStart + this.loops * loopSeconds + note.beat * this.beatSeconds;
      if (time > horizon) break;
      if (time >= this.ctx.currentTime - 0.05) {
        const duration = note.beats * this.beatSeconds;
        if (note.bass) tone(this.ctx, this.gain, midiToFreq(note.midi), time, { attack: 0.02, decay: duration, peak: note.volume }, 'triangle');
        else pianoTone(this.ctx, this.gain, midiToFreq(note.midi), time, duration, note.volume);
      }
      this.cursor++;
    }
  }
}
