/**
 * 可存档、可复现的随机数：状态就是一个整数，放进世界数据里一起存档。
 * 玩法逻辑一律用它而不是 Math.random，测试才能复现同样的结果。
 */
export type RandomState = { seed: number };

export function createRandom(seed = 1): RandomState {
  return { seed: seed >>> 0 || 1 };
}

/** [0, 1) 均匀分布，推进状态。 */
export function random(state: RandomState): number {
  let t = (state.seed = (state.seed + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randomRange(state: RandomState, min: number, max: number): number {
  return min + random(state) * (max - min);
}

export function randomInt(state: RandomState, min: number, maxInclusive: number): number {
  return min + Math.floor(random(state) * (maxInclusive - min + 1));
}

export function pick<T>(state: RandomState, items: readonly T[]): T {
  return items[Math.floor(random(state) * items.length)];
}
