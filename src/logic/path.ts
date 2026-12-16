/**
 * 线路走向：按每站大致经纬度缩小比例，车站处是直线站台，站与站之间用平滑曲线连接。
 * s 表示沿线路走过的距离（米），起点站停车位 s = 0。纯数学，不依赖画面。
 */
import { LINES, type LineId, type Station } from './lines';

/** 真实距离缩小到原来的 0.55 倍（一号线全长约 18.5 公里 → 游戏约 8 公里） */
export const MAP_SCALE = 0.55;
/** 车站直线段：停车位后方 95 米、前方 35 米 */
const BACK = 95, FRONT = 35, PRE = 220, POST = 160;

type P = { x: number; z: number };
const sub = (a: P, b: P): P => ({ x: a.x - b.x, z: a.z - b.z });
const add = (a: P, b: P, k = 1): P => ({ x: a.x + b.x * k, z: a.z + b.z * k });
const len = (a: P) => Math.hypot(a.x, a.z);
const norm = (a: P): P => { const l = len(a) || 1; return { x: a.x / l, z: a.z / l }; };

export type Frame = { x: number; z: number; hx: number; hz: number };

export type PathData = {
  STATION_S: number[];
  START: number;
  END: number;
  /** 线路上 s 处的位置与前进方向（超出两端时沿端点方向延长） */
  frame(s: number, out?: Frame): Frame;
  /** 线路上 s 处、横向偏移 lateral（正数在前进方向左侧）的点 */
  point(s: number, lateral: number, out?: Frame): Frame;
};

export function buildPath(stations: Station[]): PathData {
  const lat0 = stations[0].lat, lon0 = stations[0].lon;
  /** 平面坐标：x 向东，-z 向北 */
  const points: P[] = stations.map(s => ({ x: (s.lon - lon0) * 102400 * MAP_SCALE, z: -(s.lat - lat0) * 110570 * MAP_SCALE }));
  const last = points.length - 1;
  const headings: P[] = points.map((_, i) => norm(sub(points[Math.min(last, i + 1)], points[Math.max(0, i - 1)])));

  const xs: number[] = [], zs: number[] = [];
  const stationIndex: number[] = [];
  const push = (p: P) => { xs.push(p.x); zs.push(p.z); };
  const tail = () => ({ x: xs[xs.length - 1], z: zs[zs.length - 1] });
  function straight(a: P, b: P, step = 3) {
    const n = Math.max(1, Math.ceil(len(sub(b, a)) / step));
    for (let k = 1; k <= n; k++) push(add(a, sub(b, a), k / n));
  }
  push(add(points[0], headings[0], -PRE));
  for (let i = 0; i <= last; i++) {
    const h = headings[i];
    const a = add(points[i], h, i === 0 ? 0 : -BACK);
    if (i > 0) straight(tail(), a);
    straight(tail(), points[i]);
    stationIndex.push(xs.length - 1);
    const b = add(points[i], h, i === last ? POST : FRONT);
    straight(points[i], b);
    if (i < last) {
      // 三次贝塞尔：出站方向 → 进站方向
      const c = add(points[i + 1], headings[i + 1], -BACK);
      const d = len(sub(c, b)) / 3;
      const c1 = add(b, h, d), c2 = add(c, headings[i + 1], -d);
      const n = Math.ceil(len(sub(c, b)) / 3);
      for (let k = 1; k < n; k++) {
        const t = k / n, u = 1 - t;
        push({
          x: u * u * u * b.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * c.x,
          z: u * u * u * b.z + 3 * u * u * t * c1.z + 3 * u * t * t * c2.z + t * t * t * c.z,
        });
      }
    }
  }

  const cum: number[] = [0];
  for (let k = 1; k < xs.length; k++) cum.push(cum[k - 1] + Math.hypot(xs[k] - xs[k - 1], zs[k] - zs[k - 1]));
  const origin = cum[stationIndex[0]];
  for (let k = 0; k < cum.length; k++) cum[k] -= origin;
  const STATION_S = stationIndex.map(k => cum[k]);

  function locate(s: number): number {
    let lo = 0, hi = cum.length - 2;
    if (s <= cum[0]) return 0;
    if (s >= cum[hi]) return hi;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid - 1; }
    return lo;
  }

  function frame(s: number, out: Frame = { x: 0, z: 0, hx: 0, hz: 1 }): Frame {
    const k = locate(s);
    const seg = cum[k + 1] - cum[k] || 1;
    const t = (s - cum[k]) / seg;
    const hx = (xs[k + 1] - xs[k]) / seg, hz = (zs[k + 1] - zs[k]) / seg;
    // 方向在相邻两段之间平滑过渡，避免折角
    const j = Math.min(cum.length - 2, k + 1);
    const seg2 = cum[j + 1] - cum[j] || 1;
    const w = Math.max(0, Math.min(1, t)) * 0.5;
    const nx = hx * (1 - w) + ((xs[j + 1] - xs[j]) / seg2) * w, nz = hz * (1 - w) + ((zs[j + 1] - zs[j]) / seg2) * w;
    const l = Math.hypot(nx, nz) || 1;
    out.x = xs[k] + hx * seg * t; out.z = zs[k] + hz * seg * t; out.hx = nx / l; out.hz = nz / l;
    return out;
  }

  return {
    STATION_S,
    START: cum[0],
    END: cum[cum.length - 1],
    frame,
    point(s: number, lateral: number, out: Frame = { x: 0, z: 0, hx: 0, hz: 1 }): Frame {
      frame(s, out);
      out.x += out.hz * lateral; out.z -= out.hx * lateral;
      return out;
    },
  };
}

const cache = new Map<LineId, PathData>();
export function pathOf(line: LineId): PathData {
  let path = cache.get(line);
  if (!path) { path = buildPath(LINES[line].stations); cache.set(line, path); }
  return path;
}

/** 兼容旧代码：默认一号线 */
const DEFAULT = pathOf('line1');
export const STATION_S: readonly number[] = DEFAULT.STATION_S;
export const PATH_START = DEFAULT.START;
export const PATH_END = DEFAULT.END;
export const pathFrame = (s: number, out?: Frame) => DEFAULT.frame(s, out);
export const pathPoint = (s: number, lateral: number, out?: Frame) => DEFAULT.point(s, lateral, out);
