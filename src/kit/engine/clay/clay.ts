import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** 黏土材质：flatShading + 粗糙度 1 的低面数手工质感。全场统一走这里。 */
export function clay(color: THREE.ColorRepresentation): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1 });
}

type Vec3 = readonly [number, number, number];

/** 把缩放烘焙进几何体的椭球块，最常用的黏土基本形。 */
export function oval(parent: THREE.Object3D, material: THREE.Material, position: Vec3, scale: Vec3,
  segments: [number, number] = [10, 8]): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, segments[0], segments[1]).scale(...scale), material);
  mesh.position.set(...position);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** 黏土方块；需要圆润感时优先用 oval 或低段数圆柱。 */
export function block(parent: THREE.Object3D, material: THREE.Material, position: Vec3, size: Vec3,
  rotation: Vec3 = [0, 0, 0]): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** 黏土圆柱/圆锥（radiusTop 为 0 即圆锥），默认 8 段保持低面数。 */
export function cylinder(parent: THREE.Object3D, material: THREE.Material, position: Vec3,
  radiusTop: number, radiusBottom: number, height: number, segments = 8): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
  mesh.position.set(...position);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * 把静态黏土部件按材质烘焙成一个网格：一个模型由几十块拼成时，
 * 合并后每种材质只占一次 drawcall。只用于不需要单独动画的部件。
 */
export class ClayParts {
  private batches = new Map<THREE.Material, THREE.BufferGeometry[]>();

  add(geometry: THREE.BufferGeometry, material: THREE.Material, position: Vec3 = [0, 0, 0], rotation: Vec3 = [0, 0, 0]): void {
    const matrix = new THREE.Matrix4().compose(new THREE.Vector3(...position),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), new THREE.Vector3(1, 1, 1));
    const baked = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    baked.applyMatrix4(matrix);
    baked.deleteAttribute('uv');
    geometry.dispose();
    const batch = this.batches.get(material) ?? [];
    batch.push(baked);
    this.batches.set(material, batch);
  }

  oval(material: THREE.Material, position: Vec3, scale: Vec3, rotation?: Vec3): void {
    this.add(new THREE.SphereGeometry(1, 16, 10).scale(scale[0], scale[1], scale[2]), material, position, rotation);
  }

  finish(parent: THREE.Object3D): void {
    for (const [material, geometries] of this.batches) {
      const geometry = mergeGeometries(geometries);
      if (!geometry) throw new Error('黏土模型几何合并失败');
      geometry.computeBoundingSphere();
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      geometries.forEach(part => part.dispose());
    }
    this.batches.clear();
  }
}

/** 释放模型独占的几何体与材质；与其他存活模型共用的资源不要传进来。 */
export function disposeOwned(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
}
