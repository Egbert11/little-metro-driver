import assert from 'node:assert/strict';
import { it } from 'vitest';

export { assert };

/**
 * 登记一条测试（适配 Vitest）。
 */
export function test(name: string, run: () => void | Promise<void>): void {
  it(name, run);
}

/**
 * 按固定步长（默认 1/60 秒）推进世界 seconds 秒，每步用 intent 函数给出的意图。
 * 传入 events 数组时，期间 emit 的玩法事件会依次放进去。
 */
export function simulate<W, I, E = { type: string }>(
  world: W,
  step: (world: W, delta: number, intent: I, emit: (event: E) => void) => void,
  seconds: number,
  intent: (world: W, time: number) => I,
  options: { events?: E[]; delta?: number } = {},
): W {
  const delta = options.delta ?? 1 / 60;
  const emit = (event: E) => { options.events?.push(event); };
  for (let time = 0; time < seconds - 1e-9; time += delta) step(world, delta, intent(world, time), emit);
  return world;
}

/** 收集单步里 emit 的事件。 */
export function collect<E>(events: E[]): (event: E) => void {
  return event => { events.push(event); };
}

/** 世界必须能原样存档：JSON 往返后内容不变（不能含函数、类实例、Map/Set、循环引用）。 */
export function assertSerializable(world: unknown): void {
  assert.deepEqual(JSON.parse(JSON.stringify(world)), world, '世界数据 JSON 往返后不一致：可能含 undefined、函数、类实例或 Map/Set');
}
