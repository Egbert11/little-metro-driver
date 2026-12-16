import { midiToFreq, noiseBurst, pianoTone, tone } from './synth';

/**
 * 通用音效（全部程序合成）。名字按"发生了什么"命名，游戏里按语义挑最接近的，
 * 都不合适再用 audio.custom 自己合成。
 */
export const SFX = {
  /** 界面按钮点击 */
  click: { volume: 0.3, describe: '轻脆的"嗒"' },
  /** 确认、开始游戏 */
  confirm: { volume: 0.4, describe: '清脆的两声上行' },
  /** 捡到东西、获得物品 */
  pickup: { volume: 0.32, describe: '清脆双音上行' },
  /** 获得金币、加分 */
  coin: { volume: 0.3, describe: '明亮的金属叮当' },
  /** 完成、升级、制作成功 */
  success: { volume: 0.4, describe: 'do-mi-so-高do 小琶音' },
  /** 胜利、大奖 */
  win: { volume: 0.5, describe: '上行琶音加高音悬留' },
  /** 失败、操作不可用 */
  fail: { volume: 0.35, describe: '两声下行的闷音' },
  /** 受伤 */
  hurt: { volume: 0.5, describe: '急坠低音加冲击' },
  /** 死亡、游戏结束 */
  death: { volume: 0.5, describe: '像皮球弹到静止的下行音' },
  /** 打中东西：砍、拳、木头 */
  hit: { volume: 0.5, describe: '短促低频闷击' },
  /** 敲到金属、石头 */
  clink: { volume: 0.45, describe: '金属感高频"叮"' },
  /** 拨开草丛、翻找 */
  rustle: { volume: 0.5, describe: '错落的沙沙声' },
  /** 挖沙土 */
  dig: { volume: 0.5, describe: '铲入沙土与沙粒滑落' },
  /** 敲打、制作中 */
  knock: { volume: 0.4, describe: '木质敲击' },
  /** 东西落地、放下 */
  drop: { volume: 0.5, describe: '中频"嗒"' },
  /** 落水、水花 */
  splash: { volume: 0.45, describe: '水花' },
  /** 挥动、甩出 */
  whoosh: { volume: 0.4, describe: '破空声' },
  /** 射击、放箭 */
  shoot: { volume: 0.45, describe: '弦响加破空' },
  /** 吃东西 */
  eat: { volume: 0.5, describe: '两口咀嚼' },
  /** 计时滴答、转盘格线 */
  tick: { volume: 0.32, describe: '极短木质"嗒"' },
  /** 弹跳、碰撞弹开 */
  bump: { volume: 0.3, describe: '清脆的"啵"' },
  /** 起跳 */
  jump: { volume: 0.35, describe: '上扬的"咻"' },
  /** 落地 */
  land: { volume: 0.4, describe: '低沉的落地闷响' },
  /** 脚步（每步调用一次） */
  step: { volume: 0.18, describe: '软软的脚步' },
  /** 爆炸 */
  explosion: { volume: 0.6, describe: '低频轰响' },
  /** 出现、传送、魔法 */
  sparkle: { volume: 0.3, describe: '一串细碎高音' },
} as const;

export type SfxName = keyof typeof SFX;

const detune = (pitch: number) => pitch * (0.92 + Math.random() * 0.16);

/** 在 t 时刻往 dest 播放一个通用音效；v 为最终音量。 */
export function playSfx(ctx: BaseAudioContext, dest: AudioNode, name: SfxName, t: number, v: number): void {
  switch (name) {
    case 'click':
      tone(ctx, dest, detune(1800), t, { attack: 0.001, decay: 0.035, peak: v }, 'triangle', 1100);
      noiseBurst(ctx, dest, t, { attack: 0.001, decay: 0.015, peak: v * 0.3 }, 'highpass', 4500);
      break;
    case 'confirm':
      pianoTone(ctx, dest, 659.25, t, 0.25, v * 0.7);
      pianoTone(ctx, dest, 987.77, t + 0.07, 0.35, v);
      tone(ctx, dest, 1975.5, t + 0.07, { attack: 0.002, decay: 0.2, peak: v * 0.15 }, 'sine');
      break;
    case 'pickup':
      pianoTone(ctx, dest, midiToFreq(79), t, 0.35, v);
      pianoTone(ctx, dest, midiToFreq(86), t + 0.09, 0.5, v);
      break;
    case 'coin':
      tone(ctx, dest, midiToFreq(88), t, { attack: 0.002, decay: 0.08, peak: v }, 'square');
      tone(ctx, dest, midiToFreq(95), t + 0.07, { attack: 0.002, decay: 0.3, peak: v * 0.8 }, 'square');
      break;
    case 'success':
      [72, 76, 79, 84].forEach((m, i) => pianoTone(ctx, dest, midiToFreq(m), t + i * 0.09, 1, v));
      break;
    case 'win':
      [72, 76, 79, 84].forEach((m, i) => pianoTone(ctx, dest, midiToFreq(m), t + i * 0.08, 0.9, v));
      pianoTone(ctx, dest, midiToFreq(91), t + 0.34, 1.6, v * 0.85);
      pianoTone(ctx, dest, midiToFreq(96), t + 0.34, 1.2, v * 0.45);
      tone(ctx, dest, 130, t, { attack: 0.01, decay: 0.7, peak: v * 0.5 }, 'sine', 65);
      break;
    case 'fail':
      tone(ctx, dest, 330, t, { attack: 0.005, decay: 0.14, peak: v }, 'triangle', 300);
      tone(ctx, dest, 233, t + 0.13, { attack: 0.005, decay: 0.26, peak: v }, 'triangle', 200);
      break;
    case 'hurt':
      tone(ctx, dest, detune(300), t, { attack: 0.003, decay: 0.18, peak: v }, 'sine', 90);
      noiseBurst(ctx, dest, t, { attack: 0.002, decay: 0.08, peak: v * 0.45 }, 'bandpass', 1200, 600);
      break;
    case 'death':
      [76, 72, 68, 64, 60].forEach((m, i) => pianoTone(ctx, dest, midiToFreq(m), t + [0, 0.28, 0.5, 0.66, 0.78][i], 0.6, v));
      tone(ctx, dest, 90, t + 0.85, { attack: 0.005, decay: 0.5, peak: v * 0.7 }, 'sine', 45);
      break;
    case 'hit':
      tone(ctx, dest, detune(130), t, { attack: 0.003, decay: 0.1, peak: v }, 'sine', 65);
      tone(ctx, dest, detune(200), t, { attack: 0.003, decay: 0.08, peak: v * 0.8 }, 'triangle', 110);
      noiseBurst(ctx, dest, t, { attack: 0.002, decay: 0.05, peak: v * 0.4 }, 'lowpass', 700, 300);
      break;
    case 'clink':
      tone(ctx, dest, detune(2500), t, { attack: 0.001, decay: 0.11, peak: v * 0.5 }, 'triangle');
      tone(ctx, dest, detune(4000), t, { attack: 0.001, decay: 0.07, peak: v * 0.35 }, 'triangle');
      noiseBurst(ctx, dest, t, { attack: 0.001, decay: 0.035, peak: v * 0.7 }, 'highpass', 4200);
      break;
    case 'rustle':
      noiseBurst(ctx, dest, t, { attack: 0.04, decay: 0.14, peak: v * 0.5 }, 'bandpass', detune(1500), 800, 0.8);
      noiseBurst(ctx, dest, t + 0.07, { attack: 0.05, decay: 0.18, peak: v * 0.45 }, 'bandpass', detune(2200), 1000, 0.8);
      noiseBurst(ctx, dest, t + 0.15, { attack: 0.04, decay: 0.12, peak: v * 0.3 }, 'bandpass', detune(1100), 600, 0.8);
      break;
    case 'dig':
      noiseBurst(ctx, dest, t, { attack: 0.025, decay: 0.12, peak: v }, 'lowpass', 1100, 500);
      noiseBurst(ctx, dest, t + 0.09, { attack: 0.035, decay: 0.22, peak: v * 0.5 }, 'bandpass', 2400, 900, 0.6);
      break;
    case 'knock':
      tone(ctx, dest, detune(220), t, { attack: 0.003, decay: 0.1, peak: v }, 'triangle', 90);
      noiseBurst(ctx, dest, t, { attack: 0.002, decay: 0.05, peak: v * 0.5 }, 'bandpass', 2600, 1200);
      break;
    case 'drop':
      tone(ctx, dest, detune(420), t, { attack: 0.004, decay: 0.12, peak: v }, 'sine', 200);
      noiseBurst(ctx, dest, t, { attack: 0.002, decay: 0.04, peak: v * 0.5 }, 'bandpass', 2000, 900);
      break;
    case 'splash':
      noiseBurst(ctx, dest, t, { attack: 0.004, decay: 0.28, peak: v }, 'lowpass', 3200, 400);
      tone(ctx, dest, detune(500), t, { attack: 0.004, decay: 0.12, peak: v * 0.5 }, 'sine', 180);
      break;
    case 'whoosh':
      noiseBurst(ctx, dest, t, { attack: 0.05, decay: 0.25, peak: v }, 'bandpass', 600, 2400);
      break;
    case 'shoot':
      tone(ctx, dest, detune(320), t, { attack: 0.002, decay: 0.09, peak: v * 0.8 }, 'triangle', 140);
      noiseBurst(ctx, dest, t + 0.02, { attack: 0.02, decay: 0.18, peak: v * 0.7 }, 'bandpass', 1800, 3000);
      break;
    case 'eat':
      for (let i = 0; i < 2; i++) {
        const bt = t + i * (0.22 + Math.random() * 0.05);
        noiseBurst(ctx, dest, bt, { attack: 0.02, decay: 0.1, peak: v * 0.5 }, 'bandpass', detune(750), 350, 1.4);
        noiseBurst(ctx, dest, bt + 0.02, { attack: 0.02, decay: 0.08, peak: v * 0.35 }, 'bandpass', detune(1300), 600);
      }
      break;
    case 'tick':
      tone(ctx, dest, detune(1150), t, { attack: 0.001, decay: 0.028, peak: v }, 'triangle');
      noiseBurst(ctx, dest, t, { attack: 0.001, decay: 0.014, peak: v * 0.5 }, 'highpass', 4600);
      break;
    case 'bump':
      tone(ctx, dest, detune(620), t, { attack: 0.002, decay: 0.09, peak: v }, 'triangle', 1240);
      tone(ctx, dest, detune(1860), t, { attack: 0.001, decay: 0.05, peak: v * 0.35 }, 'sine');
      break;
    case 'jump':
      tone(ctx, dest, detune(280), t, { attack: 0.005, decay: 0.16, peak: v }, 'sine', 720);
      noiseBurst(ctx, dest, t, { attack: 0.01, decay: 0.08, peak: v * 0.25 }, 'bandpass', 1400, 2400);
      break;
    case 'land':
      tone(ctx, dest, detune(150), t, { attack: 0.003, decay: 0.14, peak: v }, 'sine', 60);
      noiseBurst(ctx, dest, t, { attack: 0.002, decay: 0.07, peak: v * 0.5 }, 'lowpass', 900, 250);
      break;
    case 'step':
      noiseBurst(ctx, dest, t, { attack: 0.006, decay: 0.06, peak: v }, 'lowpass', detune(900), 300, 0.8);
      tone(ctx, dest, detune(110), t, { attack: 0.003, decay: 0.05, peak: v * 0.5 }, 'sine', 70);
      break;
    case 'explosion':
      noiseBurst(ctx, dest, t, { attack: 0.004, decay: 0.9, peak: v }, 'lowpass', 1600, 70);
      tone(ctx, dest, 85, t, { attack: 0.005, decay: 0.7, peak: v * 0.9 }, 'sine', 28);
      noiseBurst(ctx, dest, t + 0.05, { attack: 0.01, decay: 0.4, peak: v * 0.3 }, 'bandpass', 2400, 400);
      break;
    case 'sparkle':
      [88, 91, 95, 100, 96].forEach((m, i) => tone(ctx, dest, midiToFreq(m), t + i * 0.045, { attack: 0.002, decay: 0.18, peak: v * (1 - i * 0.12) }, 'sine'));
      break;
  }
}
