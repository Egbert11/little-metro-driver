import * as THREE from 'three';

/**
 * 关节工具：角色和生物的外观由每个游戏自己设计，这里只提供搭骨架和做程序动画的通用手段。
 * 做法：用 joint() 建出关节层级（肩 → 肘 → 手），把黏土块挂在关节下面，
 * 每帧算出各关节的目标角度，再用 dampRotation 平滑转过去。
 */

/** 在 parent 里建一个关节（旋转中心），位置相对 parent。 */
export function joint(parent: THREE.Object3D, position: readonly [number, number, number] = [0, 0, 0], name?: string): THREE.Group {
  const group = new THREE.Group();
  group.position.set(...position);
  if (name) group.name = name;
  parent.add(group);
  return group;
}

/** 指数平滑：response 越大越跟手（常用 10–25），与帧率无关。 */
export function damp(current: number, target: number, response: number, delta: number): number {
  return current + (target - current) * (1 - Math.exp(-response * delta));
}

/** 把关节的旋转平滑转向目标角度（弧度）。 */
export function dampRotation(node: THREE.Object3D, x: number, y: number, z: number, response: number, delta: number): void {
  node.rotation.x = damp(node.rotation.x, x, response, delta);
  node.rotation.y = damp(node.rotation.y, y, response, delta);
  node.rotation.z = damp(node.rotation.z, z, response, delta);
}

/**
 * 步伐相位：按移动速度推进，返回新相位。行走动画里用 Math.sin(phase) 驱动摆腿摆臂，
 * 左右肢差半个周期（phase + Math.PI）。strideLength 是一步的长度（米），决定步频。
 */
export function advanceGait(phase: number, speed: number, delta: number, strideLength: number): number {
  return (phase + speed * delta / strideLength * Math.PI) % (Math.PI * 2);
}
