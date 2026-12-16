import * as THREE from 'three';

/**
 * 让跟随角色的太阳阴影对齐光空间纹素网格，并在角色走出一段距离后才整体挪动，
 * 走动时阴影边缘不闪烁。
 */
export class StableSunShadow {
  private readonly backward = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly center = new THREE.Vector3();
  private readonly stableCenter = new THREE.Vector3();
  private readonly stableDelta = new THREE.Vector3();
  private stableInitialized = false;
  private readonly extent: number;
  private readonly hysteresis: number;

  constructor(extent: number, hysteresis = 12) {
    this.extent = extent;
    this.hysteresis = hysteresis;
  }

  update(sun: THREE.DirectionalLight, target: THREE.Vector3, offset: THREE.Vector3): void {
    const camera = sun.shadow.camera;
    this.backward.copy(offset).normalize();
    this.right.crossVectors(camera.up, this.backward).normalize();
    this.up.crossVectors(this.backward, this.right);
    if (camera.right !== this.extent || camera.top !== this.extent) {
      camera.left = -this.extent; camera.right = this.extent;
      camera.bottom = -this.extent; camera.top = this.extent;
      camera.updateProjectionMatrix();
      this.stableInitialized = false;
    }
    if (!this.stableInitialized) {
      this.stableCenter.copy(target);
      this.stableInitialized = true;
    } else {
      this.stableDelta.copy(target).sub(this.stableCenter);
      if (this.stableDelta.lengthSq() >= this.hysteresis ** 2) this.stableCenter.copy(target);
    }
    const texelX = (camera.right - camera.left) / sun.shadow.mapSize.x;
    const texelY = (camera.top - camera.bottom) / sun.shadow.mapSize.y;
    const x = this.stableCenter.dot(this.right);
    const y = this.stableCenter.dot(this.up);
    this.center.copy(this.stableCenter)
      .addScaledVector(this.right, Math.round(x / texelX) * texelX - x)
      .addScaledVector(this.up, Math.round(y / texelY) * texelY - y);
    // 光源与目标一起平移，吸附不会改变太阳方向。
    sun.position.copy(this.center).add(offset);
    sun.target.position.copy(this.center);
    sun.target.updateMatrixWorld();
  }
}
