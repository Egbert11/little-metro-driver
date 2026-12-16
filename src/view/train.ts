import * as THREE from 'three';
import { block, clay, oval } from '@kit/engine/clay/clay';
import { damp } from '@kit/engine/rig/rig';
import { placeModel } from '@kit/engine/assets/assets';
import { destinationBoard, lineBadge } from './textures';
import type { Frame, PathData } from '../logic/path';
const tramUrl = `${import.meta.env.BASE_URL}assets/polyfork/city-tram-0d092d.glb`;

export const CAR_LENGTH = 8;
export const CAR_GAP = 0.8;
const BODY_W = 2.4;
export const TRAIN_HALF_W = BODY_W / 2;
/** 每节车厢的车门（本地 z，车头为 0，往后为负） */
const CAR_DOORS = [-3.0, -4.2];

/** 列车停稳时每个车门相对车头的位置（站台屏蔽门按这个对齐） */
export const doorSlots = (cars: number): number[] =>
  Array.from({ length: cars }, (_, i) => CAR_DOORS.map(z => z - i * (CAR_LENGTH + CAR_GAP))).flat();

/** 一条线路的列车涂装 */
export type TrainScheme = {
  /** 车身下部的线路色 */
  lower: string;
  /** 车门与饰带的颜色 */
  band: string;
  /** 线路徽标（1 / 2 / 5 / APM） */
  badge: string;
  /** 编组数 */
  cars: number;
};

const M = {
  dark: clay('#2f3645'), door: clay('#f2efe6'), window: clay('#232c3a'),
  light: new THREE.MeshBasicMaterial({ color: '#fff6c8' }), tail: new THREE.MeshBasicMaterial({ color: '#ff5a4a' }),
};

const toRgb = (hex: string): number[] => {
  const value = parseInt(hex.replace('#', ''), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
};

/** 把模型的绿色车身刷成这条线路的颜色，奶油色调成更干净的白色 */
function recolour(root: THREE.Object3D, lowerHex: string): void {
  const lower = toRgb(lowerHex);
  const map: [number[], number[]][] = [
    [[0.03, 0.145, 0.08], lower], // 绿 → 线路色
    [[0.93, 0.915, 0.865], [0.96, 0.95, 0.91]], // 奶油 → 白
    [[0.84, 0.815, 0.76], [0.88, 0.86, 0.8]],
  ];
  root.traverse(obj => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const color = mesh.geometry.getAttribute('color') as THREE.BufferAttribute | undefined;
    if (!color) return;
    for (let i = 0; i < color.count; i++) {
      const r = color.getX(i), g = color.getY(i), b = color.getZ(i);
      for (const [from, to] of map) {
        if (Math.abs(r - from[0]) < 0.03 && Math.abs(g - from[1]) < 0.03 && Math.abs(b - from[2]) < 0.03) { color.setXYZ(i, to[0], to[1], to[2]); break; }
      }
    }
    color.needsUpdate = true;
  });
}

export type TrainModel = {
  root: THREE.Group;
  /** s：车头沿线路的位置；lateral：横向偏移；dir：1 前进方向，-1 反方向 */
  place(s: number, lateral: number, dir?: 1 | -1): void;
  update(delta: number, speed: number, doorLeft: number, doorRight: number, tilt: number, elapsed: number): void;
};

function createCar(scheme: TrainScheme, doors: THREE.Mesh[][], wheels: THREE.Object3D[], band: THREE.Material): { holder: THREE.Group; body: THREE.Group } {
  const holder = new THREE.Group(), body = new THREE.Group();
  holder.add(body);
  // 有轨电车模型：长 8 米、宽 2.4 米；本地 +z 朝后，把车头对齐到 z=0
  const tram = placeModel(body, tramUrl, { style: 'original' }, model => {
    // 模型几何体在缓存里是共享的：先克隆自己的副本，再按本线涂装上色，
    // 否则换线路时会把别的线路的颜色一起改掉（表现出来就是一直是第一条线的颜色）
    model.traverse(object => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry = mesh.geometry.clone();
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(m => m.clone()) : mesh.material.clone();
    });
    recolour(model, scheme.lower);
    model.traverse(obj => {
      if ((obj.name ?? '').startsWith('wheelset')) wheels.push(obj);
      if ((obj as THREE.Mesh).isMesh) (obj as THREE.Mesh).castShadow = false;
    });
  });
  tram.position.set(0, 1.0, -CAR_LENGTH / 2);
  tram.rotation.y = Math.PI;

  // 车门（覆盖在电车车门的位置，到站向两侧滑开）
  for (const side of [-1, 1]) for (const z of CAR_DOORS) {
    const pair: THREE.Mesh[] = [];
    for (const half of [-1, 1]) {
      const panel = block(body, M.door, [side * (BODY_W / 2 + 0.02), 1.95, z + half * 0.31], [0.05, 2.3, 0.6]);
      block(panel, M.window, [side * 0.01, 0.35, 0], [0.04, 0.9, 0.4]).castShadow = false;
      block(panel, band, [side * 0.02, -1.0, 0], [0.04, 0.1, 0.6]).castShadow = false;
      panel.userData.baseZ = z + half * 0.31; panel.userData.dir = half; panel.userData.side = side;
      pair.push(panel);
    }
    doors.push(pair);
  }
  return { holder, body };
}

/** 一条线路的列车：有轨电车车体刷成本线涂装，编组数按线路配置，车头有线路徽标和终点站显示。 */
export function createTrain(path: PathData, scheme: TrainScheme, destination: string): TrainModel {
  const root = new THREE.Group();
  const doors: THREE.Mesh[][] = [], wheels: THREE.Object3D[] = [];
  const band = clay(scheme.band);
  const cars = Array.from({ length: scheme.cars }, () => {
    const car = createCar(scheme, doors, wheels, band);
    root.add(car.holder);
    return car;
  });

  // 车头：线路徽标、橙色 LED 终点屏、头灯尾灯、车头饰带
  const nose = new THREE.Group();
  cars[0].body.add(nose);
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshBasicMaterial({ map: lineBadge(scheme.lower, scheme.badge) }));
  badge.position.set(0, 2.15, 0.09); nose.add(badge);
  const dest = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.38), new THREE.MeshBasicMaterial({ map: destinationBoard(destination) }));
  dest.position.set(0, 2.85, 0.09); nose.add(dest);
  for (const side of [-1, 1]) {
    oval(nose, M.light, [side * 0.85, 0.75, 0.06], [0.2, 0.15, 0.06]).castShadow = false;
    oval(nose, M.tail, [side * 1.05, 0.75, 0.06], [0.08, 0.08, 0.05]).castShadow = false;
  }
  block(nose, band, [0, 1.05, 0.06], [BODY_W, 0.34, 0.05]).castShadow = false;

  let wheelSpin = 0, openL = 0, openR = 0, tiltNow = 0;
  const front: Frame = { x: 0, z: 0, hx: 0, hz: 1 }, back: Frame = { x: 0, z: 0, hx: 0, hz: 1 };
  return {
    root,
    place(s, lateral, dir = 1) {
      cars.forEach(({ holder }, i) => {
        const fs = s - dir * i * (CAR_LENGTH + CAR_GAP), bs = fs - dir * CAR_LENGTH;
        path.frame(fs, front); path.frame(bs, back);
        const fx = front.x + front.hz * lateral, fz = front.z - front.hx * lateral;
        const bx = back.x + back.hz * lateral, bz = back.z - back.hx * lateral;
        holder.position.set(fx, 0, fz);
        holder.rotation.set(0, Math.atan2(fx - bx, fz - bz), 0);
      });
    },
    update(delta, speed, doorLeft, doorRight, tilt, elapsed) {
      wheelSpin += (speed / 0.45) * delta;
      for (const wheel of wheels) wheel.rotation.x = wheelSpin;
      openL = damp(openL, doorLeft, 8, delta); openR = damp(openR, doorRight, 8, delta);
      for (const pair of doors) for (const panel of pair) panel.position.z = panel.userData.baseZ + panel.userData.dir * (panel.userData.side > 0 ? openL : openR) * 0.62;
      tiltNow = damp(tiltNow, tilt, 6, delta);
      cars.forEach(({ body }, i) => {
        body.rotation.z = tiltNow * 0.06 + Math.sin(elapsed * 17 + i) * 0.004 * Math.min(1, speed / 10);
        body.position.y = Math.abs(Math.sin(elapsed * 23 + i * 1.7)) * 0.015 * Math.min(1, speed / 10);
      });
    },
  };
}
