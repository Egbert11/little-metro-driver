import { createRandom, randomInt, type RandomState } from '@kit/engine/logic/random';
import { LAST_STATION, LINES, STATIONS, WORDS, type LineId } from './lines';
import { pathOf } from './path';
import { GAME_KINDS, type GameKind } from './minigames';

/**
 * 轨道的横向偏移（米，正数在前进方向左侧），按“画面上”的 0 左、1 中、2 右排列。
 */
export const LANE_X = [3.2, 0, -3.2] as const;
/** 对面方向（开往西塱）列车的轨道 */
export const OPPOSITE_X = 13;
export const LANE_SHIFT_SPEED = 9;
export const MAX_SPEED = 24;
export const ACCEL = 5;
export const BRAKE = 9;
export const COAST = 1.2;
/** 站台起点距停车位的距离；越过这里时速度要低于进站限速 */
export const PLATFORM_ENTRY = 60;
export const STATION_SPEED_LIMIT = 10;
/** 提前提示“前方到站，请减速”的距离 */
export const APPROACH_NOTICE = 190;
/** 到站后至少停多久才能再出发（秒）：开门、上下客、播报 */
export const DWELL_MIN = 7;
/** 关门到起步的时间（秒） */
export const CLOSE_TIME = 2.2;
/** 到达终点后多久显示成绩（秒） */
export const FINISH_DELAY = 11;
export const BUMP_SPEED = 4;
/** 可切换的镜头：追尾、司机室、侧面、高空 */
export const VIEW_COUNT = 4;

/** 第 index 站停车位沿线路的位置（米） */
/** 第 index 站停车位沿线路的位置（米）；不带线路参数时按一号线算 */
export const stationZ = (index: number, line: LineId = 'line1') => pathOf(line).STATION_S[index];
/** 这条线路的最后一站序号 */
export const lastStation = (line: LineId) => LINES[line].stations.length - 1;
/** 这条线路的最高速度 */
export const maxSpeed = (line: LineId) => MAX_SPEED * LINES[line].speedScale;

export type ItemKind = 'star' | 'word' | 'cone';
export type Item = { id: number; kind: ItemKind; lane: number; z: number; taken: boolean; word?: number };

export type Phase = 'dwell' | 'closing' | 'run' | 'docking' | 'done';

export type World = {
  started: boolean;
  phase: Phase;
  time: number;
  /** 车头沿线路走过的距离（米） */
  z: number;
  speed: number;
  lane: number;
  laneX: number;
  /** 最近停靠（或正停靠）的车站序号 */
  station: number;
  dwellTime: number;
  closeTime: number;
  /** 本区间是否已提示到站 */
  noticed: boolean;
  /** 本次进站是否超速 */
  tooFast: boolean;
  items: Item[];
  stars: number;
  words: number[];
  perfectStops: number;
  bumps: number;
  speeding: number;
  hornTime: number;
  /** 当前镜头编号（0 追尾、1 司机室、2 侧面、3 高空） */
  view: number;
  /** 这条线路 */
  line: LineId;
  /** 到站小游戏总开关（默认关） */
  minigameOn: boolean;
  /** 本站的到站任务是否已完成（开关关闭时视为完成） */
  stationDone: boolean;
  /** 本站要玩的小游戏种类；空字符串表示还没抽 */
  game: GameKind | '';
  rng: RandomState;
};

export type Intent = { forward: boolean; brake: boolean; left: boolean; right: boolean; horn: boolean; view?: boolean };
export const NO_INTENT: Intent = { forward: false, brake: false, left: false, right: false, horn: false, view: false };

export type GameEvent =
  | { type: 'welcome' }
  | { type: 'depart'; station: number; next: number }
  | { type: 'approach'; station: number }
  | { type: 'tooFast'; station: number }
  | { type: 'arrive'; station: number; perfect: boolean }
  | { type: 'star'; id: number }
  | { type: 'word'; word: number }
  | { type: 'bump'; id: number }
  | { type: 'lane'; lane: number }
  | { type: 'horn' }
  | { type: 'view'; view: number }
  | { type: 'taskDone'; station: number }
  | { type: 'finish'; medal: Medal };

export type Medal = 'gold' | 'silver' | 'bronze';

/** 在每个区间生成星星、单词卡和路障。区间越长星星越多；每个路障都避开前后两排星星的轨道。 */
function createItems(rng: RandomState, line: LineId): Item[] {
  const items: Item[] = [];
  let id = 0;
  const end0 = lastStation(line);
  for (let seg = 0; seg < end0; seg++) {
    const start = stationZ(seg, line) + 45, end = stationZ(seg + 1, line) - APPROACH_NOTICE + 30;
    const span = end - start;
    const rowCount = Math.max(4, Math.floor(span / 45));
    const gap = span / rowCount;
    const rows = Array.from({ length: rowCount }, () => randomInt(rng, 0, 2));
    rows.forEach((lane, row) => {
      const z0 = start + row * gap;
      for (let k = 0; k < 5; k++) items.push({ id: id++, kind: 'star', lane, z: z0 + k * 4, taken: false });
    });
    for (let c = 0; c < rowCount - 1; c++) {
      if (c % 2 === 1 && c !== rowCount - 2) continue; // 路障隔一排放一个，别太多
      const free = [0, 1, 2].filter(lane => lane !== rows[c] && lane !== rows[c + 1]);
      const lane = free[randomInt(rng, 0, free.length - 1)];
      items.push({ id: id++, kind: 'cone', lane, z: start + (c + 1) * gap - (gap - 16) / 2 + 2, taken: false });
    }
    // 单词卡放在区间中段，和星星排错开
    const mid = Math.floor(rowCount / 2);
    items.push({ id: id++, kind: 'word', lane: rows[mid], z: start + mid * gap + 16 + (gap - 16) / 2, taken: false, word: seg % WORDS.length });
  }
  return items;
}

export function createWorld(seed = 20261117, line: LineId = 'line1'): World {
  const rng = createRandom(seed);
  return {
    started: false, phase: 'dwell', time: 0, z: 0, speed: 0, lane: 1, laneX: LANE_X[1],
    station: 0, dwellTime: DWELL_MIN, closeTime: 0, noticed: false, tooFast: false,
    line, minigameOn: false, stationDone: true, game: '',
    items: createItems(rng, line), stars: 0, words: [], perfectStops: 0, bumps: 0, speeding: 0, hornTime: -10, view: 0, rng,
  };
}

export const STAR_TOTAL = (world: World) => world.items.filter(item => item.kind === 'star').length;

/** 积分：星星 1 分，单词 5 分，安全停车 3 分 */
export function score(world: World): { points: number; max: number; medal: Medal } {
  const stars = STAR_TOTAL(world);
  const max = stars + WORDS.length * 5 + lastStation(world.line) * 3;
  const points = world.stars + world.words.length * 5 + world.perfectStops * 3;
  const ratio = points / max;
  return { points, max, medal: ratio >= 0.7 ? 'gold' : ratio >= 0.4 ? 'silver' : 'bronze' };
}

export const canDepart = (world: World) => world.started && world.phase === 'dwell' && world.station < lastStation(world.line) && world.dwellTime >= DWELL_MIN && world.stationDone;

/** 到站后抽一个和上次不同的小游戏 */
function drawGame(world: World): void {
  const previous = world.game;
  world.game = '';
  if (!world.minigameOn) { world.stationDone = true; return; }
  world.stationDone = false;
  const options = GAME_KINDS.filter(kind => kind !== previous);
  world.game = options[randomInt(world.rng, 0, options.length - 1)];
}

/** 小朋友完成了本站的到站任务 */
export function stationDone(world: World, emit: (event: GameEvent) => void = () => {}): void {
  if (world.stationDone) return;
  world.stationDone = true;
  emit({ type: 'taskDone', station: world.station });
}

/** 开关到站小游戏；开着且正停在没完成任务的站，要补做 */
export function setMinigame(world: World, on: boolean): void {
  world.minigameOn = on;
  if (!on) world.stationDone = true;
  else if (world.phase === 'dwell' && world.station < lastStation(world.line)) drawGame(world);
}

/** 停靠的站台在哪一侧：在最左轨道停靠用左侧岛式站台，其余用右侧站台 */
export const platformSide = (world: World): 'left' | 'right' => (world.lane === 0 ? 'left' : 'right');

/** 换一条线路：整局重置成新线路，从起点重新开始 */
export function switchLine(world: World, line: LineId): void {
  const keepMinigame = world.minigameOn;
  Object.assign(world, createWorld(20261117, line));
  world.minigameOn = keepMinigame;
  world.stationDone = true;
}

/** 小朋友点“开始驾驶” */
export function startDriving(world: World, emit: (event: GameEvent) => void = () => {}): void {
  if (world.started) return;
  world.started = true;
  emit({ type: 'welcome' });
}

/** 切换镜头（界面按钮也调用这个） */
export function nextView(world: World, emit: (event: GameEvent) => void = () => {}): void {
  world.view = (world.view + 1) % VIEW_COUNT;
  emit({ type: 'view', view: world.view });
}

export function step(world: World, delta: number, intent: Intent, emit: (event: GameEvent) => void = () => {}): void {
  if (intent.view) nextView(world, emit);
  if (!world.started || world.phase === 'done') return;
  world.time += delta;
  if (intent.horn && world.time - world.hornTime > 0.8) { world.hornTime = world.time; emit({ type: 'horn' }); }

  if (world.phase === 'dwell') {
    world.dwellTime += delta;
    if (world.station === lastStation(world.line)) {
      if (world.dwellTime >= FINISH_DELAY) { world.phase = 'done'; emit({ type: 'finish', medal: score(world).medal }); }
      return;
    }
    if (intent.forward && canDepart(world)) {
      world.phase = 'closing'; world.closeTime = 0;
      emit({ type: 'depart', station: world.station, next: world.station + 1 });
    }
    return;
  }
  if (world.phase === 'closing') {
    world.closeTime += delta;
    if (world.closeTime >= CLOSE_TIME) { world.phase = 'run'; world.noticed = false; world.tooFast = false; }
    return;
  }

  // 变道：进站停车时不允许变道
  if (world.phase === 'run') {
    const next = world.lane + (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
    if (next !== world.lane && next >= 0 && next <= 2) { world.lane = next; emit({ type: 'lane', lane: next }); }
  }
  const targetX = LANE_X[world.lane];
  const dx = targetX - world.laneX, shift = LANE_SHIFT_SPEED * delta;
  world.laneX = Math.abs(dx) <= shift ? targetX : world.laneX + Math.sign(dx) * shift;

  const stopZ = stationZ(world.station + 1, world.line);
  const previousZ = world.z;

  if (world.phase === 'run') {
    if (intent.brake) world.speed = Math.max(0, world.speed - BRAKE * delta);
    else if (intent.forward) world.speed = Math.min(maxSpeed(world.line), world.speed + ACCEL * delta);
    else world.speed = Math.max(0, world.speed - COAST * delta);
    world.z += world.speed * delta;
    if (!world.noticed && world.z >= stopZ - APPROACH_NOTICE) { world.noticed = true; emit({ type: 'approach', station: world.station + 1 }); }
    if (world.z >= stopZ - PLATFORM_ENTRY) {
      if (world.speed > STATION_SPEED_LIMIT) { world.tooFast = true; world.speeding++; emit({ type: 'tooFast', station: world.station + 1 }); }
      world.phase = 'docking';
      world.speed = Math.max(world.speed, 3);
      // 中间轨道没有站台：自动并到右侧靠站台的轨道
      if (world.lane === 1) { world.lane = 2; emit({ type: 'lane', lane: 2 }); }
    }
  } else {
    // 自动进站：匀减速，正好停在停车位
    const remaining = Math.max(0, stopZ - world.z);
    const decel = remaining > 0.01 ? (world.speed * world.speed) / (2 * remaining) : BRAKE;
    world.speed = Math.max(0.6, world.speed - decel * delta);
    world.z = Math.min(stopZ, world.z + world.speed * delta);
    if (stopZ - world.z < 0.02) {
      world.z = stopZ; world.speed = 0; world.station++; world.phase = 'dwell'; world.dwellTime = 0;
      const perfect = !world.tooFast;
      if (perfect) world.perfectStops++;
      drawGame(world);
      emit({ type: 'arrive', station: world.station, perfect });
    }
  }

  // 拾取与碰撞：本帧车头扫过的范围内、同一条轨道上的物体
  for (const item of world.items) {
    if (item.taken || item.z < previousZ - 0.6 || item.z > world.z + 0.8) continue;
    if (Math.abs(LANE_X[item.lane] - world.laneX) > 1.4) continue;
    item.taken = true;
    if (item.kind === 'star') { world.stars++; emit({ type: 'star', id: item.id }); }
    else if (item.kind === 'word') { world.words.push(item.word!); emit({ type: 'word', word: item.word! }); }
    else { world.bumps++; world.speed = Math.min(world.speed, BUMP_SPEED); emit({ type: 'bump', id: item.id }); }
  }
}

/** 列车在整条线上的进度：0 = 西塱，LAST_STATION = 广州东站 */
export function lineProgress(world: World): number {
  const last = lastStation(world.line);
  const i = Math.min(world.station, last - 1);
  const a = stationZ(i, world.line), b = stationZ(i + 1, world.line);
  return Math.max(0, Math.min(last, i + (world.z - a) / (b - a)));
}

/** 距离下一站还有多少米（停站时为 0） */
export const distanceToNext = (world: World) => world.phase === 'run' || world.phase === 'docking' ? Math.max(0, stationZ(world.station + 1, world.line) - world.z) : 0;
export { STATIONS, WORDS, LAST_STATION, LINES };
