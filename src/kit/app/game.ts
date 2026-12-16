import type { ComponentType } from 'react';
import type { AmbienceName } from '../engine/audio/ambience';
import type { MusicMood } from '../engine/audio/music';
import type { SfxName } from '../engine/audio/sfx';
import type { Engine, EngineOptions } from '../engine/core/Engine';
import type { Input, KeyBindings } from '../engine/input/Input';

/** 表现事件：玩法逻辑在 step 里 emit，用来触发音效、特效、提示。不进存档。 */
export type GameEvent = { type: string };

/** 画面层：把世界数据画出来。只读世界，不改世界。 */
export type GameView<W, E extends GameEvent = GameEvent> = {
  update(world: W, delta: number, elapsed: number): void;
  /** 收到玩法事件（捡到东西、受伤……）时播放特效。 */
  onEvent?(event: E, world: W): void;
  dispose?(): void;
};

/** HUD 和弹窗拿到的游戏句柄。 */
export type GameHandle<W, E extends GameEvent = GameEvent> = {
  readonly id: string;
  readonly title: string;
  /** 当前世界数据（只读用途；要修改请用 act）。 */
  readonly world: W;
  /** 在两帧之间修改世界，例如界面按钮「购买」「重新开始本关」。emit 可以发出事件。 */
  act(change: (world: W, emit: (event: E) => void) => void): void;
  /** 每帧推送一次，用于界面刷新；返回取消订阅函数。 */
  subscribe(listener: () => void): () => void;
  /** 订阅玩法事件（界面弹提示用）；返回取消订阅函数。 */
  onEvent(listener: (event: E) => void): () => void;
  /** 删除存档并从头开始。 */
  resetSave(): void;
  /** 暂停/继续世界模拟（画面照常渲染）。打开菜单时常用。 */
  setPaused(paused: boolean): void;
  readonly paused: boolean;
  readonly engine: Engine;
};

export type GameDefinition<W, I, E extends GameEvent = GameEvent> = {
  /** 游戏 ID，与 games/ 下的目录名一致。 */
  id: string;
  title: string;
  /** 存档设置；不需要存档时写 false。世界数据必须能 JSON 序列化。 */
  save: false | {
    version: number;
    migrate?: (data: unknown, fromVersion: number) => W | null;
    /** 自动存档间隔（秒），默认 5。 */
    intervalSeconds?: number;
  };
  engine?: EngineOptions;
  bindings?: KeyBindings;
  /** 声音：事件 → 通用音效的对应表，以及开场的配乐和环境声。更复杂的声音在画面层用 engine.audio。 */
  audio?: {
    sounds?: Partial<Record<E['type'], SfxName>>;
    music?: MusicMood;
    ambience?: Partial<Record<AmbienceName, number>>;
  };
  /** 新开一局的世界数据（纯数据）。 */
  createWorld(): W;
  /** 把这一帧的键鼠输入翻译成「玩家想做什么」。镜头可旋转时用 engine.cameraRelative(input.move())。 */
  readIntent(input: Input, context: { engine: Engine; world: W }): I;
  /** 玩法逻辑：按意图推进世界 delta 秒，可 emit 表现事件。不得依赖 three、DOM 和 Math.random。 */
  step(world: W, delta: number, intent: I, emit: (event: E) => void): void;
  createView(engine: Engine, world: W): GameView<W, E>;
  Hud?: ComponentType<{ game: GameHandle<W, E> }>;
};

/** 只为类型推断，原样返回定义。 */
export function defineGame<W, I, E extends GameEvent = GameEvent>(definition: GameDefinition<W, I, E>): GameDefinition<W, I, E> {
  return definition;
}
