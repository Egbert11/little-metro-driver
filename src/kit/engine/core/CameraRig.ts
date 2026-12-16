import * as THREE from 'three';

const DEG = Math.PI / 180;

/**
 * 镜头模式：
 * - follow：斜上方 2.5D 俯视跟随（默认）
 * - orbit：鼠标拖动旋转、滚轮缩放，围着目标转着看
 * - chase：第三人称，跟在目标背后；mouseLook 时由鼠标转视角（点击画面锁定鼠标，Esc 释放）
 * - firstPerson：第一人称，鼠标转视角（点击画面锁定鼠标）
 * - top：正上方俯视
 * - side：横版侧视（从 +Z 看向 -Z，x 向右、y 向上）
 * - fixed：固定机位
 */
export type CameraOptions =
  | { mode: 'follow'; viewSize?: number; pitch?: number; yaw?: number; zoom?: boolean }
  | { mode: 'orbit'; projection?: 'orthographic' | 'perspective'; viewSize?: number; distance?: number; fov?: number;
    pitch?: number; yaw?: number; minPitch?: number; maxPitch?: number; minDistance?: number; maxDistance?: number;
    rotateWith?: 'right' | 'left' | 'middle'; zoom?: boolean; height?: number }
  | { mode: 'chase'; distance?: number; height?: number; pitch?: number; fov?: number; mouseLook?: boolean; zoom?: boolean;
    minDistance?: number; maxDistance?: number }
  | { mode: 'firstPerson'; eyeHeight?: number; fov?: number; pitch?: number; yaw?: number }
  | { mode: 'top'; viewSize?: number; zoom?: boolean }
  | { mode: 'side'; viewSize?: number; height?: number; zoom?: boolean }
  | { mode: 'fixed'; position: THREE.Vector3Like; lookAt: THREE.Vector3Like; projection?: 'orthographic' | 'perspective'; viewSize?: number; fov?: number };

export type CameraMode = CameraOptions['mode'];

const BUTTONS = { left: 0, middle: 1, right: 2 } as const;
const ORTHO_DISTANCE = 40;

/** 正交 + 透视两台相机，按模式切换；所有模式共用一套 yaw/pitch/距离状态，鼠标操作只改这些状态。 */
export class CameraRig {
  readonly ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 300);
  readonly perspective = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
  camera: THREE.OrthographicCamera | THREE.PerspectiveCamera = this.ortho;
  /** 相机相对目标的水平方位角：相机在目标的 (sin yaw, cos yaw) 方向，看向 (-sin yaw, -cos yaw)。 */
  yaw = 0;
  /** 俯角（弧度），正数为从上往下看。 */
  pitch = 40.3 * DEG;
  private options: CameraOptions = { mode: 'follow' };
  private distance = 8;
  private viewSize = 12;
  private width = 1;
  private height = 1;
  private readonly lookAt = new THREE.Vector3();
  private readonly offset = new THREE.Vector3();
  private initialized = false;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private readonly canvas: HTMLElement;
  private readonly cleanups: (() => void)[] = [];
  followResponse: number;

  constructor(canvas: HTMLElement, followResponse: number) {
    this.canvas = canvas;
    this.followResponse = followResponse;
    const listen = <E extends Event>(target: EventTarget, type: string, handler: (event: E) => void, options?: AddEventListenerOptions) => {
      target.addEventListener(type, handler as EventListener, options);
      this.cleanups.push(() => target.removeEventListener(type, handler as EventListener, options));
    };
    listen(canvas, 'wheel', (event: WheelEvent) => this.onWheel(event), { passive: false });
    listen(canvas, 'pointerdown', (event: PointerEvent) => this.onPointerDown(event));
    listen(window, 'pointermove', (event: PointerEvent) => this.onPointerMove(event));
    listen(window, 'pointerup', () => { this.dragging = false; });
    listen(window, 'blur', () => { this.dragging = false; });
  }

  get mode(): CameraMode { return this.options.mode; }

  set(options: CameraOptions): void {
    this.options = options;
    const o = options as Record<string, any>;
    if (document.pointerLockElement === this.canvas && !this.usesPointerLock()) document.exitPointerLock();
    switch (options.mode) {
      case 'follow': this.pitch = (o.pitch ?? 40.3) * DEG; this.yaw = (o.yaw ?? 0) * DEG; this.viewSize = o.viewSize ?? 12; break;
      case 'top': this.pitch = 89.5 * DEG; this.yaw = 0; this.viewSize = o.viewSize ?? 12; break;
      case 'side': this.pitch = 0; this.yaw = 0; this.viewSize = o.viewSize ?? 8; break;
      case 'orbit': this.pitch = (o.pitch ?? 40) * DEG; this.yaw = (o.yaw ?? 0) * DEG; this.distance = o.distance ?? 18; this.viewSize = o.viewSize ?? 12; break;
      case 'chase': this.pitch = (o.pitch ?? 18) * DEG; this.distance = o.distance ?? 7; break;
      case 'firstPerson': this.pitch = (o.pitch ?? 0) * DEG; this.yaw = (o.yaw ?? 0) * DEG; break;
      case 'fixed':
        if (options.viewSize !== undefined) this.viewSize = options.viewSize;
        this.lookAt.copy(options.lookAt);
        this.yaw = Math.atan2(options.position.x - options.lookAt.x, options.position.z - options.lookAt.z);
        break;
    }
    const perspective = options.mode === 'chase' || options.mode === 'firstPerson'
      || ((options.mode === 'orbit' || options.mode === 'fixed') && options.projection === 'perspective');
    this.camera = perspective ? this.perspective : this.ortho;
    this.perspective.fov = o.fov ?? (options.mode === 'firstPerson' ? 70 : 50);
    this.ortho.zoom = 1;
    this.initialized = false;
    this.resize(this.width, this.height);
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    // 正交相机以长边为基准，窗口变形时每米的屏幕像素保持一致。
    const pixelsPerUnit = Math.max(width, height) / (2 * this.viewSize);
    this.ortho.left = -width / (2 * pixelsPerUnit);
    this.ortho.right = width / (2 * pixelsPerUnit);
    this.ortho.top = height / (2 * pixelsPerUnit);
    this.ortho.bottom = -height / (2 * pixelsPerUnit);
    this.ortho.updateProjectionMatrix();
    this.perspective.aspect = width / height;
    this.perspective.updateProjectionMatrix();
  }

  /** 每帧调用：target 为跟随点（世界坐标），targetYaw 为目标朝向（rotation.y），用于追尾。 */
  update(delta: number, target: THREE.Vector3 | null, targetYaw: number): void {
    const o = this.options;
    const k = this.initialized ? 1 - Math.exp(-this.followResponse * delta) : 1;
    if (o.mode === 'fixed') {
      this.camera.position.copy(o.position);
      this.camera.up.set(0, 1, 0);
      this.camera.lookAt(o.lookAt.x, o.lookAt.y, o.lookAt.z);
      this.initialized = true;
      return;
    }
    if (target) {
      const lift = o.mode === 'chase' ? (o.height ?? 1.2) : o.mode === 'firstPerson' ? (o.eyeHeight ?? 1.6)
        : o.mode === 'side' ? (o.height ?? 1) : o.mode === 'orbit' ? (o.height ?? 0) : 0;
      const tx = target.x, ty = target.y + lift, tz = target.z;
      if (o.mode === 'firstPerson') this.lookAt.set(tx, ty, tz);
      else this.lookAt.set(this.lookAt.x + (tx - this.lookAt.x) * k, this.lookAt.y + (ty - this.lookAt.y) * k, this.lookAt.z + (tz - this.lookAt.z) * k);
    }
    if (o.mode === 'chase' && !o.mouseLook) {
      // 自动转到目标背后：目标朝 (sin h, cos h)，相机在反方向。
      const behind = targetYaw + Math.PI;
      let d = (behind - this.yaw) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * (this.initialized ? 1 - Math.exp(-3 * delta) : 1);
    }
    this.initialized = true;
    const cosPitch = Math.cos(this.pitch);
    this.offset.set(Math.sin(this.yaw) * cosPitch, Math.sin(this.pitch), Math.cos(this.yaw) * cosPitch);
    this.camera.up.set(0, 1, 0);
    if (o.mode === 'top') this.camera.up.set(0, 0, -1);
    if (o.mode === 'firstPerson') {
      this.camera.position.copy(this.lookAt);
      this.camera.lookAt(this.lookAt.x - this.offset.x, this.lookAt.y - this.offset.y, this.lookAt.z - this.offset.z);
      return;
    }
    const distance = this.camera === this.ortho ? ORTHO_DISTANCE : this.distance;
    this.camera.position.copy(this.lookAt).addScaledVector(this.offset, distance);
    this.camera.lookAt(this.lookAt);
  }

  /** 镜头正对的地面点（阴影跟随用）。 */
  get focus(): THREE.Vector3 {
    return this.lookAt;
  }

  /**
   * 把输入的屏幕方向（x 向右、z 向下 = 向镜头）换成世界方向：
   * 镜头转了之后，按 W 仍然是"往画面里面走"。
   */
  relative(move: { x: number; z: number }): { x: number; z: number } {
    if (this.options.mode === 'side') return { x: move.x, z: 0 };
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    return { x: move.x * c + move.z * s, z: -move.x * s + move.z * c };
  }

  dispose(): void {
    for (const cleanup of this.cleanups) cleanup();
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
  }

  private usesPointerLock(): boolean {
    const o = this.options;
    return o.mode === 'firstPerson' || (o.mode === 'chase' && !!o.mouseLook);
  }

  private onWheel(event: WheelEvent): void {
    const o = this.options as Record<string, any>;
    if (!o.zoom && !(this.options.mode === 'orbit' && o.zoom !== false)) return;
    event.preventDefault();
    const factor = Math.exp(event.deltaY * 0.001);
    if (this.camera === this.ortho) {
      this.ortho.zoom = THREE.MathUtils.clamp(this.ortho.zoom / factor, 0.4, 3);
      this.ortho.updateProjectionMatrix();
    } else {
      this.distance = THREE.MathUtils.clamp(this.distance * factor, o.minDistance ?? 3, o.maxDistance ?? 40);
    }
  }

  private onPointerDown(event: PointerEvent): void {
    const o = this.options;
    if (this.usesPointerLock()) {
      if (event.button === 0 && document.pointerLockElement !== this.canvas) this.canvas.requestPointerLock?.();
      return;
    }
    if (o.mode === 'orbit' && event.button === BUTTONS[o.rotateWith ?? 'right']) {
      this.dragging = true;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
    }
  }

  private onPointerMove(event: PointerEvent): void {
    const o = this.options as Record<string, any>;
    if (this.usesPointerLock()) {
      if (document.pointerLockElement !== this.canvas) return;
      const firstPerson = this.options.mode === 'firstPerson';
      this.turn(event.movementX, event.movementY, (firstPerson ? -80 : -10) * DEG, (firstPerson ? 80 : 70) * DEG);
      return;
    }
    if (!this.dragging) return;
    this.turn(event.clientX - this.lastX, event.clientY - this.lastY, (o.minPitch ?? 10) * DEG, (o.maxPitch ?? 85) * DEG);
    this.lastX = event.clientX;
    this.lastY = event.clientY;
  }

  private turn(dx: number, dy: number, minPitch: number, maxPitch: number): void {
    this.yaw -= dx * 0.005;
    this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.004, minPitch, maxPitch);
  }
}
