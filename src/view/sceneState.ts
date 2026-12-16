import type { PathData, Frame } from '../logic/path';

/**
 * 当前作品正在跑的线路（一个页面只跑一条线），
 * 画面里摆放站台、道具、海报时用这里的路径。
 */
export const sceneState: {
  path: PathData;
  /** 从地面进入隧道的 s；所有线路都是从起点往深处开 */
  portalS: number;
  /** 线路色（安全线、腰线） */
  color: string;
} = {
  path: null as unknown as PathData,
  portalS: 0,
  color: '#f3c623',
};

const tmp: Frame = { x: 0, z: 0, hx: 0, hz: 1 };

/** 把物体放在线路 s 处、横向 lateral（左正右负）、高度 y，并朝向前进方向 */
export function placeOnPath(object: { position: { set(x: number, y: number, z: number): void }; rotation: { set(x: number, y: number, z: number): void } }, s: number, lateral: number, y = 0): void {
  sceneState.path.point(s, lateral, tmp);
  object.position.set(tmp.x, y, tmp.z);
  object.rotation.set(0, Math.atan2(tmp.hx, tmp.hz), 0);
}
