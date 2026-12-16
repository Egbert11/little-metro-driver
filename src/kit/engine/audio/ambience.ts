import { noiseBurst, noiseLoop } from './synth';

/** 循环环境声：海浪、雨、风、溪流、篝火、洞穴回响。强度 0–1，平滑过渡。 */
export type AmbienceName = 'waves' | 'rain' | 'wind' | 'stream' | 'fire' | 'cave';

type Layer = { set(level: number): void; stop(): void };

function createLayer(ctx: AudioContext, out: AudioNode, name: AmbienceName): Layer {
  const now = () => ctx.currentTime;
  switch (name) {
    case 'waves': {
      // 低通白噪声 + 0.09Hz 正弦起伏，一阵阵拍岸。
      const base = noiseLoop(ctx, out, 'lowpass', 420);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.09;
      const depth = ctx.createGain();
      depth.gain.value = 0;
      lfo.connect(depth).connect(base.gain.gain);
      lfo.start();
      return {
        set(level) {
          base.gain.gain.setTargetAtTime(level * 0.07, now(), 1);
          depth.gain.setTargetAtTime(level * 0.05, now(), 1);
        },
        stop() { lfo.stop(); base.stop(); },
      };
    }
    case 'rain': {
      const base = noiseLoop(ctx, out, 'bandpass', 3200);
      return { set: level => base.gain.gain.setTargetAtTime(level * 0.08, now(), 1.2), stop: base.stop };
    }
    case 'wind': {
      // 风越大音量越大、音色越亮。
      const base = noiseLoop(ctx, out, 'bandpass', 850);
      return {
        set(level) {
          base.gain.gain.setTargetAtTime(level * 0.18, now(), 0.4);
          base.filter.frequency.setTargetAtTime(650 + level * 850, now(), 0.5);
        },
        stop: base.stop,
      };
    }
    case 'stream': {
      const base = noiseLoop(ctx, out, 'bandpass', 1800);
      base.filter.Q.value = 1.6;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 3.1;
      const depth = ctx.createGain();
      depth.gain.value = 260;
      lfo.connect(depth).connect(base.filter.frequency);
      lfo.start();
      return { set: level => base.gain.gain.setTargetAtTime(level * 0.06, now(), 0.8), stop() { lfo.stop(); base.stop(); } };
    }
    case 'fire': {
      // 低沉的燃烧底噪 + 随机噼啪。
      const base = noiseLoop(ctx, out, 'lowpass', 600);
      let crackle = 0;
      const timer = setInterval(() => {
        if (crackle > 0 && Math.random() < 0.35) {
          noiseBurst(ctx, out, now() + Math.random() * 0.1, { attack: 0.001, decay: 0.02 + Math.random() * 0.03, peak: crackle * 0.25 }, 'highpass', 2500 + Math.random() * 3000);
        }
      }, 120);
      return {
        set(level) { crackle = level; base.gain.gain.setTargetAtTime(level * 0.06, now(), 0.6); },
        stop() { clearInterval(timer); base.stop(); },
      };
    }
    case 'cave': {
      const base = noiseLoop(ctx, out, 'lowpass', 220);
      return { set: level => base.gain.gain.setTargetAtTime(level * 0.09, now(), 1.5), stop: base.stop };
    }
  }
}

export class Ambience {
  private readonly layers = new Map<AmbienceName, Layer>();
  private readonly ctx: AudioContext;
  private readonly out: AudioNode;

  constructor(ctx: AudioContext, out: AudioNode) {
    this.ctx = ctx;
    this.out = out;
  }

  set(name: AmbienceName, level: number): void {
    const clamped = Math.max(0, Math.min(1, level));
    let layer = this.layers.get(name);
    if (!layer) {
      if (clamped === 0) return;
      layer = createLayer(this.ctx, this.out, name);
      this.layers.set(name, layer);
    }
    layer.set(clamped);
  }

  dispose(): void {
    for (const layer of this.layers.values()) layer.stop();
    this.layers.clear();
  }
}
