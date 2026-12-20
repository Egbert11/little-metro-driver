import * as THREE from 'three';
import { block, clay, ClayParts, oval } from '@kit/engine/clay/clay';
import { createRandom, random, randomRange, randomInt } from '@kit/engine/logic/random';
import type { LineDef } from '../logic/lines';
import type { Frame, PathData } from '../logic/path';
import { LANE_X, OPPOSITE_X } from '../logic/world';
import { sceneState } from './sceneState';
import { poster, portalSign } from './textures';
import { postersForCity } from './posters';
import { CITY_NAMES } from '../logic/lines';

export const RIGHT_WALL = -11.4;
export const LEFT_WALL = 15.6;
export const TUNNEL_H = 10;
/** 所有轨道（3 条本方向 + 1 条对面方向） */
export const TRACKS = [...LANE_X, OPPOSITE_X];
const CHUNK = 250;

const M = {
  rail: clay('#9aa1a9'), sleeper: clay('#6d5a4a'), ballast: clay('#6b6a68'), concrete: clay('#7a7f88'), ceiling: clay('#5d626b'),
  cable: clay('#2c2f36'), grass: clay('#9cc77a'), road: clay('#8b8f95'), trunk: clay('#9a6b47'), leaf: clay('#6f9e5b'),
  leaf2: clay('#86b36a'), wire: clay('#3b3e44'), divider: clay('#8d929a'), frame: clay('#b9c0c8'),
  lamp: new THREE.MeshBasicMaterial({ color: '#fff3d0' }),
};
const BUILDING_COLORS = ['#e8dcc8', '#d9c7b0', '#c9d6df', '#e6cfc0', '#d3dcc5', '#f0e2c4'].map(c => clay(c));

/** 是否处在车站范围（车站另外建站台和墙面） */
export const nearStation = (s: number, margin = 0) => {
  for (const stationS of sceneState.path.STATION_S) if (s > stationS - 100 - margin && s < stationS + 40 + margin) return true;
  return false;
};

/** 把物体放在线路 s 处、横向 lateral（左正右负）、高度 y，并朝向前进方向 */
const tmp: Frame = { x: 0, z: 0, hx: 0, hz: 1 };
/** 把物体放在线路 s 处、横向 lateral（左正右负）、高度 y，并朝向前进方向 */
export function placeOnPath(object: THREE.Object3D, s: number, lateral: number, y = 0): void {
  sceneState.path.point(s, lateral, tmp);
  object.position.set(tmp.x, y, tmp.z);
  object.rotation.set(0, Math.atan2(tmp.hx, tmp.hz), 0);
}

type Batch = { positions: number[] };
class Sweeper {
  private chunks = new Map<number, Map<THREE.Material, Batch>>();
  /** 沿线路扫出一个截面（折线 [横向, 高度]），在 s0–s1 之间 */
  sweep(material: THREE.Material, profile: [number, number][], s0: number, s1: number, step = 4): void {
    const frames: Frame[] = [];
    const n = Math.max(1, Math.ceil((s1 - s0) / step));
    for (let k = 0; k <= n; k++) frames.push(sceneState.path.frame(s0 + ((s1 - s0) * k) / n, { x: 0, z: 0, hx: 0, hz: 1 }));
    for (let k = 0; k < n; k++) {
      const a = frames[k], b = frames[k + 1];
      const chunk = Math.floor((s0 + ((s1 - s0) * (k + 0.5)) / n) / CHUNK);
      const map = this.chunks.get(chunk) ?? new Map<THREE.Material, Batch>();
      this.chunks.set(chunk, map);
      const batch = map.get(material) ?? { positions: [] };
      map.set(material, batch);
      const P = batch.positions;
      for (let p = 0; p < profile.length - 1; p++) {
        const [l0, y0] = profile[p], [l1, y1] = profile[p + 1];
        const a0 = [a.x + a.hz * l0, y0, a.z - a.hx * l0], a1 = [a.x + a.hz * l1, y1, a.z - a.hx * l1];
        const b0 = [b.x + b.hz * l0, y0, b.z - b.hx * l0], b1 = [b.x + b.hz * l1, y1, b.z - b.hx * l1];
        P.push(...a0, ...b0, ...a1, ...a1, ...b0, ...b1);
      }
    }
  }
  finish(parent: THREE.Object3D, chunks: Map<number, THREE.Group>, ceiling: THREE.Object3D[], ceilingMaterials: Set<THREE.Material>): void {
    for (const [chunk, map] of this.chunks) {
      const group = chunks.get(chunk) ?? new THREE.Group();
      chunks.set(chunk, group); parent.add(group);
      for (const [material, batch] of map) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(batch.positions, 3));
        geometry.computeVertexNormals();
        geometry.computeBoundingSphere();
        const mesh = new THREE.Mesh(geometry, material);
        mesh.receiveShadow = true;
        group.add(mesh);
        if (ceilingMaterials.has(material)) ceiling.push(mesh);
      }
    }
  }
}

/** 轨道、地面城市、隧道、隧道海报和灯 */
export function createLine(scene: THREE.Scene, line: LineDef, path: PathData) {
  const CITY_TEXT = CITY_NAMES[line.city ?? 'gz'];
  sceneState.path = path;
  sceneState.color = line.color;
  const root = new THREE.Group();
  scene.add(root);
  const chunks = new Map<number, THREE.Group>();
  const chunkOf = (s: number) => { const c = Math.floor(s / CHUNK); let g = chunks.get(c); if (!g) { g = new THREE.Group(); chunks.set(c, g); root.add(g); } return g; };
  const ceiling: THREE.Object3D[] = [];
  const sw = new Sweeper();
  const s0 = path.START, s1 = path.END;
  // 地面段：第一条地下线之前都是地面（一号线、二号线、五号线都有地面站；APM 全在地下）
  const firstUnderground = line.stations.findIndex((st, i) => !st.ground && i > 0);
  const portalS = firstUnderground > 0 ? (path.STATION_S[firstUnderground - 1] + path.STATION_S[firstUnderground]) / 2 : s0 - 60;
  sceneState.portalS = portalS;

  // 道床、钢轨、接触网
  sw.sweep(M.ballast, [[RIGHT_WALL, 0], [LEFT_WALL, 0]], s0, s1, 6);
  for (const t of TRACKS) for (const r of [-0.72, 0.72]) {
    const l = t + r;
    sw.sweep(M.rail, [[l - 0.06, 0.12], [l - 0.06, 0.28], [l + 0.06, 0.28], [l + 0.06, 0.12]], s0, s1, 4);
  }
  for (const t of TRACKS) sw.sweep(M.wire, [[t - 0.03, 5.6], [t + 0.03, 5.6]], s0, s1, 6);
  // 地面段
  const groundEnd = portalS + 5;
  sw.sweep(M.grass, [[-120, -0.05], [RIGHT_WALL, -0.05]], s0 - 60, groundEnd, 8);
  sw.sweep(M.grass, [[LEFT_WALL, -0.05], [130, -0.05]], s0 - 60, groundEnd, 8);
  sw.sweep(M.road, [[-24, 0], [-16, 0]], s0 - 60, groundEnd, 8);
  sw.sweep(M.road, [[21, 0], [29, 0]], s0 - 60, groundEnd, 8);
  // 隧道：两面墙、顶、墙上的黄色腰线和电缆
  sw.sweep(M.concrete, [[RIGHT_WALL - 0.4, TUNNEL_H], [RIGHT_WALL, TUNNEL_H], [RIGHT_WALL, 0]], portalS, s1, 4);
  sw.sweep(M.concrete, [[LEFT_WALL, 0], [LEFT_WALL, TUNNEL_H], [LEFT_WALL + 0.4, TUNNEL_H]], portalS, s1, 4);
  sw.sweep(M.ceiling, [[LEFT_WALL + 0.4, TUNNEL_H + 0.01], [RIGHT_WALL - 0.4, TUNNEL_H + 0.01]], portalS, s1, 6);
  for (const y of [6.9, 7.2]) {
    sw.sweep(M.cable, [[RIGHT_WALL + 0.06, y], [RIGHT_WALL + 0.06, y + 0.1]], portalS, s1, 6);
    sw.sweep(M.cable, [[LEFT_WALL - 0.06, y + 0.1], [LEFT_WALL - 0.06, y]], portalS, s1, 6);
  }
  sw.finish(root, chunks, ceiling, new Set([M.ceiling]));

  // 隧道尽头
  const end = new THREE.Group(); placeOnPath(end, s1, 0); root.add(end);
  block(end, M.concrete, [(LEFT_WALL + RIGHT_WALL) / 2, TUNNEL_H / 2, 0], [LEFT_WALL - RIGHT_WALL, TUNNEL_H, 1]).castShadow = false;

  // 隧道口
  const portal = new THREE.Group(); placeOnPath(portal, portalS, 0); root.add(portal);
  block(portal, M.concrete, [RIGHT_WALL - 6, 6, 0], [12, 12, 3]);
  block(portal, M.concrete, [LEFT_WALL + 6, 6, 0], [12, 12, 3]);
  const lintel = block(portal, M.concrete, [(LEFT_WALL + RIGHT_WALL) / 2, TUNNEL_H + 1.2, 0], [LEFT_WALL - RIGHT_WALL + 1, 2.4, 3]);
  ceiling.push(lintel);
  const hill = oval(portal, M.grass, [(LEFT_WALL + RIGHT_WALL) / 2, 12, 22], [50, 4.5, 24]);
  ceiling.push(hill);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.9), new THREE.MeshBasicMaterial({ map: portalSign(line.color, line.name, CITY_TEXT) }));
  sign.position.set((LEFT_WALL + RIGHT_WALL) / 2, TUNNEL_H + 1.2, -1.55); sign.rotation.y = Math.PI; portal.add(sign);

  // 地面段的树和楼房
  const rng = createRandom(7);
  const trees = new ClayParts();
  for (let s = s0 - 40; s < groundEnd - 10; s += 7 + random(rng) * 6) {
    for (const side of [-1, 1]) {
      const lateral = side < 0 ? randomRange(rng, -14, -12.5) : randomRange(rng, 17, 19);
      const f = sceneState.path.point(s, lateral);
      trees.add(new THREE.CylinderGeometry(0.15, 0.2, 1.6, 6), M.trunk, [f.x, 0.8, f.z]);
      trees.oval(random(rng) > 0.5 ? M.leaf : M.leaf2, [f.x, 2.3, f.z], [1.1, 1.0, 1.1]);
    }
  }
  const treeGroup = new THREE.Group(); trees.finish(treeGroup); root.add(treeGroup);
  const ground = new THREE.Group(); root.add(ground); ground.add(treeGroup);
  for (let s = s0 - 40; s < groundEnd + 40; s += 16) for (const side of [-1, 1]) {
    const h = randomRange(rng, 10, 34), w = randomRange(rng, 9, 14), d = randomRange(rng, 9, 13);
    const lateral = side < 0 ? -(30 + w / 2 + random(rng) * 8) : 34 + w / 2 + random(rng) * 8;
    const b = new THREE.Group(); placeOnPath(b, s, lateral); ground.add(b);
    const mat = BUILDING_COLORS[randomInt(rng, 0, BUILDING_COLORS.length - 1)];
    block(b, mat, [0, h / 2, 0], [w, h, d]).castShadow = false;
    for (let y = 3; y < h - 1; y += 3) block(b, M.cable, [-side * (w / 2 + 0.02), y, 0], [0.05, 0.9, d * 0.8]).castShadow = false;
  }

  // 海报：隧道两侧墙上；地面段立在路边的广告牌
  const posterMats = postersForCity(line.city ?? 'gz').map(spec => new THREE.MeshBasicMaterial({ map: poster(spec) }));
  const posterGeo = new THREE.PlaneGeometry(4.5, 3);
  const frameGeo = new THREE.BoxGeometry(4.8, 3.3, 0.12);
  let posterIndex = 0;
  const addPoster = (s: number, lateral: number, y: number, facing: 1 | -1, standing = false) => {
    const g = new THREE.Group(); placeOnPath(g, s, lateral);
    const inner = new THREE.Group(); inner.position.y = y; inner.rotation.y = facing * Math.PI / 2; g.add(inner);
    const frame = new THREE.Mesh(frameGeo, M.frame); frame.position.z = -0.07; inner.add(frame);
    const face = new THREE.Mesh(posterGeo, posterMats[posterIndex++ % posterMats.length]); inner.add(face);
    if (standing) for (const x of [-1.6, 1.6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, y, 0.2), M.cable); leg.position.set(x, -y / 2, -0.1); inner.add(leg); }
    chunkOf(s).add(g);
  };
  for (let s = s0 + 30; s < s1 - 20; s += 26) {
    if (nearStation(s, 6)) continue;
    if (s < portalS - 10) { if (Math.round(s / 26) % 2 === 0) addPoster(s, -15, 4.2, 1, true); continue; }
    if (s < portalS + 10) continue;
    addPoster(s, RIGHT_WALL + 0.12, 3, 1);
    addPoster(s + 13, LEFT_WALL - 0.12, 3, -1);
  }
  // 两个方向之间的隔墙柱（只在区间里）
  const pillarGeo = new THREE.BoxGeometry(0.5, TUNNEL_H, 0.5);
  for (let s = portalS + 6; s < s1; s += 9) {
    if (nearStation(s)) continue;
    const p = new THREE.Mesh(pillarGeo, M.divider); placeOnPath(p, s, (LANE_X[0] + OPPOSITE_X) / 2 + 1.1, TUNNEL_H / 2);
    chunkOf(s).add(p);
  }

  // 枕木：只在列车附近摆一段，跟着列车循环
  const SLEEPER_STEP = 1.25, SLEEPER_COUNT = 240;
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(2.3, 0.14, 0.28), M.sleeper, SLEEPER_COUNT * TRACKS.length);
  sleepers.frustumCulled = false; root.add(sleepers);
  const LAMP_STEP = 14, LAMP_COUNT = 30;
  const lamps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.25, 1.4), M.lamp, LAMP_COUNT * 2);
  lamps.frustumCulled = false; root.add(lamps);

  const matrix = new THREE.Matrix4(), quat = new THREE.Quaternion(), pos = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), zero = new THREE.Vector3(0, 0, 0), up = new THREE.Vector3(0, 1, 0);
  const f: Frame = { x: 0, z: 0, hx: 0, hz: 1 };
  return {
    ceiling,
    update(trainS: number, wide: boolean) {
      const base = Math.floor((trainS - 90) / SLEEPER_STEP) * SLEEPER_STEP;
      let n = 0;
      for (let i = 0; i < SLEEPER_COUNT; i++) {
        const s = base + i * SLEEPER_STEP;
        sceneState.path.frame(s, f);
        quat.setFromAxisAngle(up, Math.atan2(f.hx, f.hz));
        for (const t of TRACKS) {
          pos.set(f.x + f.hz * t, 0.06, f.z - f.hx * t);
          sleepers.setMatrixAt(n++, matrix.compose(pos, quat, one));
        }
      }
      sleepers.instanceMatrix.needsUpdate = true;
      const lampBase = Math.floor((trainS - 120) / LAMP_STEP) * LAMP_STEP;
      let m = 0;
      for (let i = 0; i < LAMP_COUNT; i++) {
        const s = lampBase + i * LAMP_STEP;
        sceneState.path.frame(s, f);
        quat.setFromAxisAngle(up, Math.atan2(f.hx, f.hz));
        for (const t of [RIGHT_WALL + 0.1, LEFT_WALL - 0.1]) {
          pos.set(f.x + f.hz * t, 8.4, f.z - f.hx * t);
          lamps.setMatrixAt(m++, matrix.compose(pos, quat, s > portalS + 4 && !nearStation(s) ? one : zero));
        }
      }
      lamps.instanceMatrix.needsUpdate = true;
      const range = wide ? 2 : 1;
      const current = Math.floor(trainS / CHUNK);
      for (const [c, g] of chunks) g.visible = c >= current - range && c <= current + range + 1;
      ground.visible = trainS < portalS + 300 || wide;
    },
  };
}
