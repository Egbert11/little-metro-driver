/**
 * Web Audio 程序化合成工具：音效、环境声和配乐共用。不加载任何音频文件。
 * 游戏要做专属音效时，用 audio.custom((ctx, out, t) => { tone(ctx, out, ...) }) 组合这些函数。
 */

export type Envelope = {
  /** 起音秒数 */
  attack: number;
  /** 衰减秒数 */
  decay: number;
  /** 峰值音量 */
  peak: number;
};

/** MIDI 音符号转频率（60 = 中央 C，69 = A4 = 440Hz）。 */
export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** 柔和的钢琴感拨弦：基频正弦 + 八度三角波，低通后指数衰减，带轻微失谐。 */
export function pianoTone(ctx: BaseAudioContext, dest: AudioNode, freq: number, time: number, duration: number, volume: number): void {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, time);
  env.gain.linearRampToValueAtTime(volume, time + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = Math.min(freq * 6, 5000);
  const osc1 = ctx.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.value = freq;
  osc1.detune.value = (Math.random() - 0.5) * 4;
  const osc2 = ctx.createOscillator();
  osc2.type = 'triangle';
  osc2.frequency.value = freq * 2;
  const overtone = ctx.createGain();
  overtone.gain.value = 0.28;
  osc1.connect(filter);
  osc2.connect(overtone).connect(filter);
  filter.connect(env).connect(dest);
  osc1.start(time);
  osc2.start(time);
  osc1.stop(time + duration + 0.05);
  osc2.stop(time + duration + 0.05);
}

/** 通用单音：指定波形，可选滑音到 endFreq，指数衰减。 */
export function tone(ctx: BaseAudioContext, dest: AudioNode, freq: number, time: number, env: Envelope,
  type: OscillatorType = 'sine', endFreq?: number): void {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(env.peak, time + env.attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + env.attack + env.decay);
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, time);
  if (endFreq !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), time + env.attack + env.decay);
  osc.connect(gain).connect(dest);
  osc.start(time);
  osc.stop(time + env.attack + env.decay + 0.05);
}

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

/** 共享的 2 秒白噪声缓冲。 */
function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buffer = noiseBuffers.get(ctx);
  if (buffer) return buffer;
  buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffers.set(ctx, buffer);
  return buffer;
}

/** 噪声爆发：经滤波的短噪声，用于击打、水花、风声、沙沙声；q 越大越共振。 */
export function noiseBurst(ctx: BaseAudioContext, dest: AudioNode, time: number, env: Envelope,
  filterType: BiquadFilterType, filterFreq: number, endFreq?: number, q = 1): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, time);
  if (endFreq !== undefined) filter.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), time + env.decay);
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(env.peak, time + env.attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + env.attack + env.decay);
  src.connect(filter).connect(gain).connect(dest);
  src.start(time);
  src.stop(time + env.attack + env.decay + 0.05);
}

/** 持续循环的滤波噪声（环境声底层），返回音量与滤波节点供外部调制。 */
export function noiseLoop(ctx: BaseAudioContext, dest: AudioNode, filterType: BiquadFilterType, filterFreq: number) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.7;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  src.connect(filter).connect(gain).connect(dest);
  src.start();
  return { gain, filter, stop: () => { src.stop(); src.disconnect(); } };
}

/** 轻量混响：三条带阻尼的反馈延迟线叠加，给声音一点空间感。 */
export function createReverb(ctx: BaseAudioContext): { input: AudioNode; output: AudioNode } {
  const input = ctx.createGain();
  const output = ctx.createGain();
  const wet = ctx.createGain();
  wet.gain.value = 0.25;
  input.connect(output);
  input.connect(wet);
  for (const [delaySec, feedback] of [[0.09, 0.32], [0.13, 0.26], [0.21, 0.2]] as const) {
    const delay = ctx.createDelay(1);
    delay.delayTime.value = delaySec;
    const fb = ctx.createGain();
    fb.gain.value = feedback;
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 2400;
    input.connect(delay);
    delay.connect(damp).connect(fb).connect(delay);
    delay.connect(wet);
  }
  wet.connect(output);
  return { input, output };
}
