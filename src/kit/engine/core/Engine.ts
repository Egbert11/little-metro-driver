import * as THREE from 'three';
import { GameAudio } from '../audio/GameAudio';
import { CameraRig, type CameraMode, type CameraOptions } from './CameraRig';
import { GameLoop } from './GameLoop';
import { QUALITY_PRESETS, type QualityLevel } from './quality';
import { StableSunShadow } from './StableSunShadow';

export type EngineOptions = {
  /** 初始镜头，默认 { mode: 'follow' }（斜上方 2.5D 俯视跟随）。运行中可用 engine.setCamera 切换。 */
  camera?: CameraOptions;
  /** 相机跟随的平滑速度，越大越紧。 */
  followResponse?: number;
  background?: THREE.ColorRepresentation;
  quality?: QualityLevel;
  /** 阴影覆盖半径（米）。 */
  shadowExtent?: number;
};

export type Engine = {
  readonly scene: THREE.Scene;
  /** 当前使用的相机（随镜头模式在正交/透视之间切换）。 */
  readonly camera: THREE.OrthographicCamera | THREE.PerspectiveCamera;
  readonly cameraMode: CameraMode;
  /** 相机水平方位角（弧度），相机看向 (-sin, -cos) 方向。 */
  readonly cameraYaw: number;
  readonly renderer: THREE.WebGLRenderer;
  readonly sun: THREE.DirectionalLight;
  readonly hemisphere: THREE.HemisphereLight;
  readonly loop: GameLoop;
  readonly canvas: HTMLCanvasElement;
  /** 音效、环境声、音乐。 */
  readonly audio: GameAudio;
  /** 切换镜头模式。 */
  setCamera(options: CameraOptions): void;
  /** 设置相机跟随目标；传 Object3D 时追尾镜头会读取它的 rotation.y 作为朝向。 */
  follow(target: THREE.Object3D | THREE.Vector3 | null): void;
  /** 输入的屏幕方向 → 世界方向（镜头转了以后，W 仍是"往画面里走"）。readIntent 里对 input.move() 用它。 */
  cameraRelative(move: { x: number; z: number }): { x: number; z: number };
  /** 屏幕坐标 → 地面（y = height 的水平面）上的世界坐标；射线与地面平行时返回 null。 */
  groundPoint(clientX: number, clientY: number, height?: number, out?: THREE.Vector3): THREE.Vector3 | null;
  /** 世界坐标 → 相对画布左上角的屏幕像素坐标，用于把界面元素挂在 3D 物体头顶。 */
  screenPoint(world: THREE.Vector3Like, out?: { x: number; y: number }): { x: number; y: number };
  setQuality(level: QualityLevel): void;
  /** 渲染一帧；startGame 会在每帧末尾调用。 */
  render(delta: number): void;
  dispose(): void;
};

/** 黏土场景：可切换镜头 + 半球光 + 跟随太阳阴影 + 声音。audioKey 用来隔开各游戏的音量设置。 */
export function createEngine(container: HTMLElement, options: EngineOptions = {}, audioKey = 'default'): Engine {
  const shadowExtent = options.shadowExtent ?? 30;
  let quality = QUALITY_PRESETS[options.quality ?? 'medium'];

  const renderer = new THREE.WebGLRenderer({ antialias: quality.antialias });
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(options.background ?? '#a8d8ea');
  const rig = new CameraRig(renderer.domElement, options.followResponse ?? 8);
  rig.set(options.camera ?? { mode: 'follow' });
  const hemisphere = new THREE.HemisphereLight('#e4f2ff', '#a89878', 1.5);
  scene.add(hemisphere);
  const sun = new THREE.DirectionalLight('#fff3d6', 2.2);
  sun.position.set(25, 35, 15);
  sun.shadow.radius = 2;
  sun.shadow.normalBias = 0.025;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 120;
  scene.add(sun, sun.target);
  const sunOffset = sun.position.clone();
  const sunShadow = new StableSunShadow(shadowExtent);
  const audio = new GameAudio(audioKey);

  const loop = new GameLoop();
  const desired = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const euler = new THREE.Euler();
  let target: THREE.Object3D | THREE.Vector3 | null = null;

  function applyQuality(): void {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.pixelRatioCap));
    const shadows = quality.shadowMapSize > 0;
    renderer.shadowMap.enabled = shadows;
    sun.castShadow = shadows;
    if (shadows && sun.shadow.mapSize.x !== quality.shadowMapSize) {
      sun.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    loop.setFrameRateLimit(quality.fps);
    resize();
  }

  function resize(): void {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    rig.resize(w, h);
  }

  function targetPosition(out: THREE.Vector3): THREE.Vector3 | null {
    if (!target) return null;
    if (target instanceof THREE.Vector3) return out.copy(target);
    return target.getWorldPosition(out);
  }

  function targetYaw(): number {
    if (!(target instanceof THREE.Object3D)) return 0;
    target.getWorldQuaternion(quaternion);
    return euler.setFromQuaternion(quaternion, 'YXZ').y;
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  applyQuality();

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const projected = new THREE.Vector3();

  return {
    scene, renderer, sun, hemisphere, loop, audio, canvas: renderer.domElement,
    get camera() { return rig.camera; },
    get cameraMode() { return rig.mode; },
    get cameraYaw() { return rig.yaw; },
    setCamera(next) { rig.set(next); },
    follow(next) { target = next; },
    cameraRelative(move) { return rig.relative(move); },
    groundPoint(clientX, clientY, height = 0, out = new THREE.Vector3()) {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, rig.camera);
      plane.constant = -height;
      return raycaster.ray.intersectPlane(plane, out);
    },
    screenPoint(world, out = { x: 0, y: 0 }) {
      projected.copy(world).project(rig.camera);
      const rect = renderer.domElement.getBoundingClientRect();
      out.x = (projected.x + 1) / 2 * rect.width;
      out.y = (1 - projected.y) / 2 * rect.height;
      return out;
    },
    setQuality(level) {
      quality = QUALITY_PRESETS[level];
      applyQuality();
    },
    render(delta) {
      rig.update(delta, targetPosition(desired), targetYaw());
      if (sun.castShadow) sunShadow.update(sun, rig.focus, sunOffset);
      renderer.render(scene, rig.camera);
    },
    dispose() {
      loop.stop();
      observer.disconnect();
      rig.dispose();
      audio.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
