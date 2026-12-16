import * as THREE from 'three';
import { block, clay, ClayParts, cylinder, oval } from '@kit/engine/clay/clay';
import { joint } from '@kit/engine/rig/rig';
import { createRandom, random, randomInt, randomRange } from '@kit/engine/logic/random';
import type { LineDef } from '../logic/lines';
import { LANE_X, OPPOSITE_X, type World } from '../logic/world';
import { placeOnPath, LEFT_WALL, RIGHT_WALL, TUNNEL_H } from './world3d';
import { stationSign, wallName } from './textures';
import { doorSlots, TRAIN_HALF_W } from './train';
import { sceneState } from './sceneState';
const EDGE = 5.25;
const ISLAND_FAR = OPPOSITE_X - 2.05;
const Z0 = -72, Z1 = 16;
const LEN = Z1 - Z0, ZC = (Z0 + Z1) / 2;
const M = {
  platform: clay('#d8d2c4'), edge: clay('#f3c623'), tile: clay('#efe9dc'), pillar: clay('#e6e0d2'), frame: clay('#9aa3ad'),
  roof: clay('#c9cfd6'), bench: clay('#8f6b4c'), stair: clay('#b9b3a6'),
  glass: new THREE.MeshStandardMaterial({ color: '#bfe3f2', roughness: 0.15, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide }),
  doorGlass: new THREE.MeshStandardMaterial({ color: '#cfeaf6', roughness: 0.15, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }),
  lamp: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
};
const SHIRTS = ['#d9776a', '#6f9fc9', '#f0cf6b', '#a58ac2', '#7bbf9a', '#e9a45b', '#f29bb5', '#8fd0d6'].map(c => clay(c));
const SKIN = clay('#f2c9a3'), HAIR = clay('#3a2a22'), PANTS = clay('#4b5568'), NAVY = clay('#26386b'), VEST = clay('#f3c623'), WHITE = clay('#fff7ea');

type Person = {
  root: THREE.Group; legs: THREE.Group[]; arm: THREE.Group;
  /** 车门在站台上的纵向位置（站内本地坐标 z） */
  doorZ: number; wait: THREE.Vector2; exit: THREE.Vector2; delay: number; boarding: boolean;
};
type Side = { sign: 1 | -1; edge: number; doors: THREE.Mesh[][]; people: Person[]; staff: { root: THREE.Group; arm: THREE.Group } };
type StationView = { group: THREE.Group; left: Side; right: Side };

/** 一个小人：身体、头、头发，两条腿和一只能挥的手 */
function makePerson(shirt: THREE.Material, child: boolean, staff = false): { root: THREE.Group; legs: THREE.Group[]; arm: THREE.Group } {
  const s = child ? 0.68 : 1;
  const root = new THREE.Group();
  const legs = [-1, 1].map(side => {
    const leg = joint(root, [side * 0.09 * s, 0.75 * s, 0]);
    cylinder(leg, PANTS, [0, -0.37 * s, 0], 0.07 * s, 0.08 * s, 0.75 * s, 6).castShadow = false;
    return leg;
  });
  oval(root, staff ? NAVY : shirt, [0, 1.05 * s, 0], [0.26 * s, 0.36 * s, 0.2 * s]).castShadow = false;
  if (staff) block(root, VEST, [0, 1.1 * s, 0.08], [0.42, 0.42, 0.12]).castShadow = false;
  oval(root, SKIN, [0, 1.6 * s, 0], [0.2 * s, 0.22 * s, 0.2 * s]).castShadow = false;
  oval(root, HAIR, [0, 1.7 * s, -0.04 * s], [0.21 * s, 0.15 * s, 0.2 * s]).castShadow = false;
  if (staff) { cylinder(root, NAVY, [0, 1.84, 0], 0.2, 0.22, 0.12, 10).castShadow = false; block(root, NAVY, [0, 1.79, 0.18], [0.3, 0.04, 0.16]).castShadow = false; }
  const arm = joint(root, [0.28 * s, 1.3 * s, 0]);
  oval(arm, staff ? NAVY : shirt, [0, -0.25 * s, 0], [0.07 * s, 0.28 * s, 0.07 * s]).castShadow = false;
  if (staff) { const flag = block(arm, WHITE, [0, -0.6, 0.02], [0.03, 0.3, 0.3]); flag.castShadow = false; }
  oval(root, staff ? NAVY : shirt, [-0.28 * s, 1.05 * s, 0], [0.07 * s, 0.28 * s, 0.07 * s]).castShadow = false;
  return { root, legs, arm };
}

let DOOR_SLOTS: number[] = [-3, -4.2];
let THEME: LineDef['theme'] = { platform: '#d8d2c4', tile: '#efe9dc', pillar: '#e6e0d2', pillarRound: false, edge: '#f3c623', lamp: '#ffffff', sign: '#1f2a3a' };
function buildSide(group: THREE.Group, parts: ClayParts, sign: 1 | -1, rng: ReturnType<typeof createRandom>, ground: boolean): Side {
  // sign = -1：右侧站台（服务右轨道）；sign = 1：左侧岛式站台（服务左轨道和对面方向）
  const edge = sign * EDGE;
  const far = sign < 0 ? RIGHT_WALL : ISLAND_FAR;
  const width = Math.abs(far - edge), mid = (edge + far) / 2;
  parts.add(new THREE.BoxGeometry(width, 1.1, LEN), M.platform, [mid, 0.55, ZC]);
  parts.add(new THREE.BoxGeometry(0.4, 0.03, LEN), M.edge, [edge + sign * 0.5, 1.115, ZC]);
  if (sign > 0) parts.add(new THREE.BoxGeometry(0.4, 0.03, LEN), M.edge, [ISLAND_FAR - 0.5, 1.115, ZC]);
  // 屏蔽门：顶梁 + 门与门之间的固定玻璃 + 每个车门对应的两扇滑门
  const edges = sign > 0 ? [edge + 0.08, ISLAND_FAR - 0.08] : [edge - 0.08];
  const doors: THREE.Mesh[][] = [];
  for (const e of edges) {
    parts.add(new THREE.BoxGeometry(0.22, 0.42, LEN - 4), M.frame, [e, 3.55, ZC]);
    parts.add(new THREE.BoxGeometry(0.24, 0.14, LEN - 4), M.edge, [e, 3.3, ZC]);
    const slots = [...DOOR_SLOTS].sort((a, b) => a - b);
    let prev = Z0 + 2;
    for (const z of [...slots, Z1 - 2 + 0.9]) {
      const a = prev, b = z - 0.9;
      if (b - a > 0.3) {
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 2.2), M.glass);
        glass.position.set(e, 2.2, (a + b) / 2); glass.rotation.y = Math.PI / 2; group.add(glass);
        parts.add(new THREE.BoxGeometry(0.12, 2.3, 0.12), M.frame, [e, 2.25, a]);
      }
      prev = z + 0.9;
    }
    // 只有朝本方向列车的那排屏蔽门会开
    if (e === edges[0]) for (const z of slots) {
      const pair: THREE.Mesh[] = [];
      for (const half of [-1, 1]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 0.9), M.doorGlass);
        panel.position.set(e, 2.2, z + half * 0.45); panel.userData.baseZ = z + half * 0.45; panel.userData.dir = half;
        group.add(panel); pair.push(panel);
      }
      doors.push(pair);
    } else for (const z of slots) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.2), M.glass); g.position.set(e, 2.2, z); g.rotation.y = Math.PI / 2; group.add(g);
    }
  }
  // 柱子、长椅、楼梯口
  const pillarX = sign < 0 ? -9.4 : (EDGE + ISLAND_FAR) / 2;
  for (let z = Z0 + 6; z < Z1; z += 12) {
    if (ground) parts.add(new THREE.CylinderGeometry(0.15, 0.15, 4.3, 8), M.frame, [pillarX, 3.25, z]);
    else if (THEME.pillarRound) parts.add(new THREE.CylinderGeometry(0.42, 0.42, TUNNEL_H - 1.1, 12), M.pillar, [pillarX, 1.1 + (TUNNEL_H - 1.1) / 2, z]);
    else parts.add(new THREE.BoxGeometry(0.6, TUNNEL_H - 1.1, 0.6), M.pillar, [pillarX, 1.1 + (TUNNEL_H - 1.1) / 2, z]);
    parts.add(new THREE.BoxGeometry(0.5, 0.45, 1.8), M.bench, [pillarX + sign * 0.9, 1.33, z + 4]);
  }
  parts.add(new THREE.BoxGeometry(2.2, 0.6, 7), M.stair, [pillarX, 1.4, -60]);
  if (ground) parts.add(new THREE.BoxGeometry(width + 1, 0.25, LEN), M.roof, [mid, 5.6, ZC]);
  else parts.add(new THREE.BoxGeometry(0.3, 0.12, LEN - 6), M.lamp, [mid, TUNNEL_H - 0.1, ZC]);

  // 候车乘客：排在每个车门两侧；另外有到站下车的乘客（开始藏在车里）
  const people: Person[] = [];
  const slots = DOOR_SLOTS;
  for (let i = 0; i < slots.length; i++) {
    const z = slots[i];
    const count = 1 + (i % 3 === 0 ? 1 : 0);
    for (let k = 0; k < count; k++) {
      const p = makePerson(SHIRTS[randomInt(rng, 0, SHIRTS.length - 1)], random(rng) > 0.55);
      group.add(p.root);
      const wx = edge + sign * randomRange(rng, 1.3, 2.2), wz = z + (k === 0 ? -1.4 : 1.4) + randomRange(rng, -0.2, 0.2);
      people.push({ ...p, doorZ: z, wait: new THREE.Vector2(wx, wz), exit: new THREE.Vector2(pillarX, -60), delay: randomRange(rng, 0, 0.8), boarding: true });
    }
    if (i % 2 === 0) {
      const p = makePerson(SHIRTS[randomInt(rng, 0, SHIRTS.length - 1)], random(rng) > 0.6);
      group.add(p.root);
      people.push({ ...p, doorZ: z, wait: new THREE.Vector2(edge + sign * randomRange(rng, 2.4, 3.6), z + randomRange(rng, -1, 1)), exit: new THREE.Vector2(pillarX + sign * 0.6, -58 + randomRange(rng, -2, 2)), delay: randomRange(rng, 0, 0.6), boarding: false });
    }
  }
  // 站务员：站在车头附近的站台上，列车进出站时挥旗
  const staffP = makePerson(NAVY, false, true);
  staffP.root.position.set(edge + sign * 1.4, 1.1, 8);
  staffP.root.rotation.y = sign < 0 ? Math.PI / 2 : -Math.PI / 2;
  group.add(staffP.root);
  return { sign, edge, doors, people, staff: { root: staffP.root, arm: staffP.arm } };
}

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** 16 个车站：站台、屏蔽门、站名、乘客与站务员 */
export function createStations(scene: THREE.Scene, line: LineDef) {
  // 按线路主题换掉站台材质与颜色：地面、瓷砖、柱子、安全线、顶灯
  M.platform = clay(line.theme.platform);
  M.tile = clay(line.theme.tile);
  M.pillar = clay(line.theme.pillar);
  M.edge = clay(line.theme.edge);
  M.lamp = new THREE.MeshBasicMaterial({ color: line.theme.lamp });
  DOOR_SLOTS = doorSlots(line.cars);
  THEME = line.theme;
  const rng = createRandom(11);
  const views: StationView[] = line.stations.map((station, index) => {
    const group = new THREE.Group();
    placeOnPath(group, sceneState.path.STATION_S[index], 0);
    scene.add(group);
    const parts = new ClayParts();
    const right = buildSide(group, parts, -1, rng, station.ground);
    const left = buildSide(group, parts, 1, rng, station.ground);
    if (!station.ground) {
      parts.add(new THREE.BoxGeometry(0.1, TUNNEL_H, LEN), M.tile, [RIGHT_WALL + 0.08, TUNNEL_H / 2, ZC]);
      parts.add(new THREE.BoxGeometry(0.12, 0.35, LEN), M.edge, [RIGHT_WALL + 0.14, 4.6, ZC]);
      parts.add(new THREE.BoxGeometry(0.1, TUNNEL_H, LEN), M.tile, [LEFT_WALL - 0.08, TUNNEL_H / 2, ZC]);
    }
    parts.finish(group);
    group.traverse(o => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = false; });
    // 站名牌：悬挂在屏蔽门上方，墙上大站名
    const signTex = stationSign(station.zh, station.en, line.color, line.badge, line.theme.sign);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    for (const [x, rot] of [[-EDGE - 1.6, Math.PI / 2], [EDGE + 1.6, -Math.PI / 2], [ISLAND_FAR - 1.6, Math.PI / 2]] as const) for (const z of [-50, -24, 2]) {
      const board = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), signMat);
      board.position.set(x, 5.2, z); board.rotation.y = rot; group.add(board);
    }
    if (!station.ground) {
      const wallMat = new THREE.MeshBasicMaterial({ map: wallName(station.zh, station.en, line.color, line.theme.tile) });
      for (const z of [-40, -12]) {
        const plate = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.6), wallMat);
        plate.position.set(RIGHT_WALL + 0.16, 2.9, z); plate.rotation.y = Math.PI / 2; group.add(plate);
        const plate2 = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.6), wallMat);
        plate2.position.set(LEFT_WALL - 0.16, 2.9, z); plate2.rotation.y = -Math.PI / 2; group.add(plate2);
      }
    }
    return { group, left, right };
  });

  /** 车门打开程度（0–1），由停站计时算出：到站 0.6 秒后开门，关门阶段关上 */
  const doorAmount = (w: World) => {
    if (!w.started) return w.station === 0 ? 1 : 0;
    if (w.phase === 'dwell' || w.phase === 'done') return ease((w.dwellTime - 0.6) / 1.0);
    if (w.phase === 'closing') return 1 - ease((w.closeTime - 0.5) / 1.0);
    return 0;
  };

  return {
    doorAmount,
    /** 按世界数据摆放车门与人物；全部由时间算出，倒放、读档都一致 */
    update(w: World, elapsed: number) {
      const open = doorAmount(w);
      const served: 'left' | 'right' = Math.abs(w.laneX - LANE_X[0]) < 0.5 ? 'left' : 'right';
      const atStation = w.phase === 'dwell' || w.phase === 'closing' || w.phase === 'done';
      views.forEach((view, index) => {
        const near = Math.abs(sceneState.path.STATION_S[index] - w.z) < 260;
        view.group.visible = near || index === w.station;
        if (!view.group.visible) return;
        const current = index === w.station && atStation;
        for (const side of [view.left, view.right]) {
          const active = current && (side.sign > 0 ? served === 'left' : served === 'right');
          const amount = active ? open : 0;
          for (const pair of side.doors) for (const panel of pair) panel.position.z = panel.userData.baseZ + panel.userData.dir * amount * 0.88;
          // 上下车：下车的人先出来走向出口，再轮到候车的人上车
          const t = !current ? (index < w.station ? 99 : -1) : w.phase === 'closing' ? 99 : w.dwellTime;
          const serving = index < w.station ? true : active;
          const trackX = side.sign < 0 ? LANE_X[2] : LANE_X[0];
          for (const p of side.people) {
            let x = p.wait.x, z = p.wait.y, visible = true, walking = 0, face = side.sign < 0 ? -Math.PI / 2 : Math.PI / 2;
            if (serving && p.boarding) {
              const k = ease((t - 3.6 - p.delay) / 2.2);
              if (t > 3.6 + p.delay) {
                const doorX = trackX + side.sign * (TRAIN_HALF_W - 0.4);
                const k1 = Math.min(1, k * 1.6);
                x = THREE.MathUtils.lerp(p.wait.x, side.edge, k1); z = THREE.MathUtils.lerp(p.wait.y, p.doorZ, k1);
                if (k > 0.6) x = THREE.MathUtils.lerp(side.edge, doorX, (k - 0.6) / 0.4);
                walking = k < 1 ? 1 : 0; face = Math.atan2(-side.sign, 0);
                visible = k < 1;
              }
            } else if (!p.boarding) {
              if (!serving || (index === w.station && !current)) { visible = index < w.station; x = p.exit.x; z = p.exit.y; }
              else {
                // 下车：从车门走出来，再走向楼梯口
                const k = (t - 1.6 - p.delay) / 1.4;
                if (k < 0) visible = false;
                else {
                  const doorX = trackX + side.sign * (TRAIN_HALF_W - 0.3);
                  const k1 = ease(Math.min(1, k));
                  x = THREE.MathUtils.lerp(doorX, p.wait.x, k1); z = p.doorZ;
                  face = Math.atan2(side.sign, 0);
                  if (k > 1) { const k2 = ease((k - 1) / 4); x = THREE.MathUtils.lerp(p.wait.x, p.exit.x, k2); z = THREE.MathUtils.lerp(p.doorZ, p.exit.y, k2); face = Math.atan2(p.exit.x - p.wait.x, p.exit.y - p.doorZ); }
                  walking = k < 5 ? 1 : 0;
                }
              }
            }
            p.root.visible = visible;
            if (!visible) continue;
            p.root.position.set(x, 1.1 + (walking ? Math.abs(Math.sin(elapsed * 9 + p.delay * 5)) * 0.06 : 0), z);
            p.root.rotation.y = face;
            const swing = walking ? Math.sin(elapsed * 9 + p.delay * 5) * 0.6 : 0;
            p.legs[0].rotation.x = swing; p.legs[1].rotation.x = -swing;
            p.arm.rotation.x = walking ? -swing : Math.sin(elapsed * 1.5 + p.delay * 3) * 0.1;
          }
          // 站务员：列车停靠或驶近时挥旗
          const approaching = Math.abs(sceneState.path.STATION_S[index] - w.z) < 120;
          side.staff.arm.rotation.z = approaching ? -2.2 + Math.sin(elapsed * 5) * 0.4 : 0;
        }
      });
    },
  };
}
