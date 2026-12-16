import { useEffect, useRef, useState } from 'react';
import type { GameEvent, GameHandle } from './game';

function shallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a), keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every(key => Object.is((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
}

/**
 * 从世界里读一个值给界面用，值变了才重新渲染。
 * 选择器返回数字、字符串，或由它们组成的小对象/数组（浅比较）；不要返回整个世界。
 *   const shells = useGameValue(game, w => w.shells);
 */
export function useGameValue<W, T>(game: GameHandle<W, any>, select: (world: W) => T): T {
  const selectRef = useRef(select);
  selectRef.current = select;
  const [value, setValue] = useState(() => select(game.world));
  const latest = useRef(value);
  useEffect(() => game.subscribe(() => {
    const next = selectRef.current(game.world);
    if (!shallowEqual(next, latest.current)) {
      latest.current = next;
      setValue(next);
    }
  }), [game]);
  return value;
}

/**
 * 界面监听玩法事件，例如弹出提示：
 *   useGameEvent(game, event => { if (event.type === 'pickup') toast.show('捡到贝壳'); });
 */
export function useGameEvent<E extends GameEvent>(game: GameHandle<any, E>, listener: (event: E) => void): void {
  const listenerRef = useRef(listener);
  listenerRef.current = listener;
  useEffect(() => game.onEvent(event => listenerRef.current(event)), [game]);
}
