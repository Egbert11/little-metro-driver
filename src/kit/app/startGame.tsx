import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { pendingAssets } from '../engine/assets/assets';
import { createEngine, type Engine } from '../engine/core/Engine';
import { Input, DEFAULT_BINDINGS } from '../engine/input/Input';
import { SaveStore } from '../engine/save/SaveStore';
import type { SfxName } from '../engine/audio/sfx';
import { ErrorScreen } from '../ui/components';
import type { GameDefinition, GameEvent, GameHandle, GameView } from './game';
import '../ui/theme.css';

/** 无头截图和调试用的页面钩子：window.__proto。 */
export type DebugHook = {
  id: string;
  ready: boolean;
  error: string | null;
  frames: number;
  world: unknown;
  /** 最近 50 个玩法事件，调试用。 */
  events: GameEvent[];
  /** 跳过实时，按 1/60 秒步长同步推进 seconds 秒，再渲染一帧。intent 省略时用当前键鼠输入。 */
  advance(seconds: number, intent?: unknown): void;
  act(change: (world: any, emit: (event: GameEvent) => void) => void): void;
  /** 切换镜头，参数同 engine.setCamera。 */
  setCamera(options: Parameters<Engine['setCamera']>[0]): void;
  /** 声音（engine.audio），调试时可以直接 play。 */
  audio: Engine['audio'] | null;
};

declare global {
  interface Window { __proto?: DebugHook }
}

function describe(error: unknown): { message: string; detail?: string } {
  if (error instanceof Error) return { message: error.message, detail: error.stack };
  return { message: String(error) };
}

function Runtime<W, I, E extends GameEvent>({ definition }: { definition: GameDefinition<W, I, E> }) {
  const host = useRef<HTMLDivElement>(null);
  const [handle, setHandle] = useState<GameHandle<W, E> | null>(null);
  const [failure, setFailure] = useState<{ message: string; detail?: string } | null>(null);

  useEffect(() => {
    const container = host.current!;
    const listeners = new Set<() => void>();
    const eventListeners = new Set<(event: E) => void>();
    const store = definition.save ? new SaveStore<W>({
      gameId: definition.id, version: definition.save.version, migrate: definition.save.migrate,
    }) : null;
    let engine: Engine;
    let input: Input;
    let view: GameView<W, E>;
    let world: W;
    let paused = false;
    let resetting = false;
    let sinceSave = 0;
    const pending: E[] = [];
    const emit = (event: E) => { pending.push(event); };
    const hook: DebugHook = {
      id: definition.id, ready: false, error: null, frames: 0, world: null, events: [],
      advance: () => {}, act: () => {}, setCamera: () => {}, audio: null,
    };
    window.__proto = hook;

    const fail = (error: unknown) => {
      engine?.loop.stop();
      const info = describe(error);
      hook.error = info.message;
      console.error(error);
      setFailure(info);
    };
    const persist = () => { if (store && !resetting) store.save(world); };
    const onHidden = () => { if (document.visibilityState === 'hidden') persist(); };

    try {
      engine = createEngine(container, definition.engine, definition.id);
      input = new Input(engine.canvas, definition.bindings ?? DEFAULT_BINDINGS);
      world = store?.load() ?? definition.createWorld();
      view = definition.createView(engine, world);
      if (definition.audio?.music) engine.audio.playMusic(definition.audio.music);
      for (const [name, level] of Object.entries(definition.audio?.ambience ?? {})) engine.audio.setAmbience(name as never, level as number);
    } catch (error) {
      fail(error);
      return;
    }
    const sounds = (definition.audio?.sounds ?? {}) as Record<string, SfxName | undefined>;
    /** 把本帧收集到的事件分发给声音、画面和界面。 */
    const flush = () => {
      while (pending.length) {
        const event = pending.shift()!;
        hook.events.push(event);
        if (hook.events.length > 50) hook.events.shift();
        const sound = sounds[event.type];
        if (sound) engine.audio.play(sound);
        view.onEvent?.(event, world);
        for (const listener of eventListeners) listener(event);
      }
    };
    const notify = () => { for (const listener of listeners) listener(); };
    const act = (change: (world: W, emit: (event: E) => void) => void) => {
      try { change(world, emit); flush(); notify(); } catch (error) { fail(error); }
    };
    const handleValue: GameHandle<W, E> = {
      id: definition.id, title: definition.title, engine,
      get world() { return world; },
      get paused() { return paused; },
      act,
      subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
      onEvent(listener) { eventListeners.add(listener); return () => eventListeners.delete(listener); },
      resetSave() {
        resetting = true;
        store?.clear();
        location.reload();
      },
      setPaused(next) { paused = next; notify(); },
    };

    const frame = (delta: number, elapsed: number) => {
      if (!paused) definition.step(world, delta, definition.readIntent(input, { engine, world }), emit);
      input.endFrame();
      flush();
      view.update(world, delta, elapsed);
      engine.render(delta);
      hook.frames++;
      hook.world = world;
      // 导入的模型、贴图是异步加载的，全部到齐才算就绪（截图等的就是这个）
      if (!hook.ready && hook.frames >= 2 && pendingAssets() === 0) hook.ready = true;
      notify();
      if (store && definition.save) {
        sinceSave += delta;
        if (sinceSave >= (definition.save.intervalSeconds ?? 5)) { sinceSave = 0; persist(); }
      }
    };
    hook.act = act as DebugHook['act'];
    hook.setCamera = options => engine.setCamera(options);
    hook.audio = engine.audio;
    hook.advance = (seconds, intent) => {
      const step = 1 / 60;
      try {
        for (let t = 0; t < seconds; t += step) {
          if (!paused) definition.step(world, step, (intent ?? definition.readIntent(input, { engine, world })) as I, emit);
          flush();
          view.update(world, step, performance.now() / 1000);
          engine.render(step);
        }
        notify();
      } catch (error) { fail(error); }
    };
    engine.loop.add({ update: (delta, elapsed) => { try { frame(delta, elapsed); } catch (error) { fail(error); } } });
    engine.loop.start();
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', persist);
    setHandle(handleValue);
    return () => {
      persist();
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', persist);
      view.dispose?.();
      input.dispose();
      engine.dispose();
    };
  }, [definition]);

  const Hud = definition.Hud;
  // 界面按钮统一的点击声；不想要声音的按钮加 data-silent。
  const onPointerDown = (event: ReactPointerEvent) => {
    const button = (event.target as HTMLElement).closest('button');
    if (handle && button && !button.disabled && !button.hasAttribute('data-silent')) handle.engine.audio.play('click');
  };
  return (
    <div style={{ position: 'fixed', inset: 0 }} onPointerDownCapture={onPointerDown}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      {handle && Hud && <Hud game={handle} />}
      {failure && <ErrorScreen message={failure.message} detail={failure.detail} />}
    </div>
  );
}

/** 游戏入口：main.tsx 里调用 startGame(game) 即可。 */
export function startGame<W, I, E extends GameEvent>(definition: GameDefinition<W, I, E>): void {
  document.title = definition.title;
  const element = document.getElementById('root') ?? document.body.appendChild(document.createElement('div'));
  element.id = 'root';
  createRoot(element).render(<Runtime definition={definition} />);
}
