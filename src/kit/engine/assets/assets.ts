import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { clay } from '../clay/clay';
import { cloneSourceMaterial, registerSourceMaterials, sourceMaterialState } from './sourceMaterial';

/**
 * 导入资源（kit res 放进 src/assets 的模型、图片、图集）的加载工具。
 * 加载是异步的：placeModel 立即返回一个空容器，模型到了自动挂上去；截图会等所有资源加载完。
 */

let pending = 0;
const waiters: (() => void)[] = [];

/** 还在加载的资源个数；为 0 时游戏才算就绪（window.__proto.ready）。 */
export function pendingAssets(): number {
  return pending;
}

function track<T>(promise: Promise<T>): Promise<T> {
  pending++;
  const done = () => {
    pending--;
    if (pending === 0) for (const resolve of waiters.splice(0)) resolve();
  };
  promise.then(done, done);
  return promise;
}

/** 等所有已开始的资源加载完。 */
export function assetsReady(): Promise<void> {
  return pending === 0 ? Promise.resolve() : new Promise(resolve => waiters.push(resolve));
}

/**
 * 模型风格：
 * - `original`：原贴图，受场景光照和阴影（默认）
 * - `unlit`：原贴图，不受光，和原游戏里看起来一样
 * - `clay`：黏土风，每个部件换成贴图平均色的 clay 材质，和工具包自己捏的模型风格统一
 */
export type ModelStyle = 'original' | 'unlit' | 'clay';

export type ModelOptions = {
  /** 不填时用策划在选资源网页里选的风格（写在模型文件里），再没有就是 original。 */
  style?: ModelStyle;
  /** 统一缩放到这个高度（米）。 */
  height?: number;
  /** 整体染色，和贴图颜色相乘。 */
  tint?: THREE.ColorRepresentation;
  /** 要隐藏的部件名（见 assets.json 的 info.parts）。 */
  hideParts?: string[];
  castShadow?: boolean;
  receiveShadow?: boolean;
};

const loader = registerSourceMaterials(new GLTFLoader());
const sources = new Map<string, Promise<THREE.Group>>();

function loadSource(url: string): Promise<THREE.Group> {
  let source = sources.get(url);
  if (!source) {
    source = track(loader.loadAsync(url).then(gltf => {
      gltf.scene.userData.kitStyle = (gltf.parser.json as { extras?: { kitStyle?: ModelStyle } }).extras?.kitStyle;
      gltf.scene.userData.quality = (gltf.parser.json as { extras?: { quality?: unknown } }).extras?.quality;
      // Clips are immutable shared data; SkeletonUtils gives each instance its own bones.
      gltf.scene.animations = gltf.animations;
      return gltf.scene;
    }));
    sources.set(url, source);
  }
  return source;
}

const averageColors = new WeakMap<THREE.Texture, THREE.Color>();

type TexturedMaterial = THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
function averageColor(material: TexturedMaterial): THREE.Color {
  const map = material.map;
  const image = map?.image as CanvasImageSource | undefined;
  if (!map || !image) return material.color.clone();
  const cached = averageColors.get(map);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 16;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, 16, 16);
  const data = context.getImageData(0, 0, 16, 16).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 128) { r += data[i]; g += data[i + 1]; b += data[i + 2]; n++; }
  const color = n ? new THREE.Color().setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace) : material.color.clone();
  averageColors.set(map, color);
  return color;
}

const styled = new Map<string, THREE.Material>();

/** 同一份材质 + 同一种风格只建一次，多个实例共用。 */
function styleMaterial(material: TexturedMaterial, style: ModelStyle, tint?: THREE.Color): THREE.Material {
  if (style === 'original' && !tint) return material;
  const key = `${material.uuid}|${style}|${tint?.getHexString() ?? ''}`;
  let result = styled.get(key);
  if (!result) {
    if (style === 'clay') {
      const color = averageColor(material).clone();
      if (tint) color.multiply(tint);
      result = clay(color);
      result.side = material.side;
    } else if (style === 'unlit') {
      result = new THREE.MeshBasicMaterial({ map: material.map, color: material.color.clone().multiply(tint ?? new THREE.Color(1, 1, 1)),
        alphaTest: material.alphaTest, side: material.side, transparent: material.transparent, opacity: material.opacity,
        depthWrite: material.depthWrite, toneMapped: sourceMaterialState(material) ? false : material.toneMapped });
    } else {
      const copy = cloneSourceMaterial(material);
      copy.color.multiply(tint!);
      result = copy;
    }
    styled.set(key, result);
  }
  return result;
}

/**
 * 加载模型，得到一份新的实例（几何体和材质与其他实例共用）。部件是子物体，名字同 assets.json 里的 parts；
 * 带骨骼的模型可以用 createRig(model) 转动骨骼做动作。
 */
export async function loadModel(url: string, options: ModelOptions = {}): Promise<THREE.Group> {
  const source = await loadSource(url);
  // 带骨骼的模型要用 SkeletonUtils 复制，否则多个实例会共用一副骨架
  const model = cloneSkinned(source) as THREE.Group;
  const style = options.style ?? source.userData.kitStyle ?? 'original';
  const tint = options.tint !== undefined ? new THREE.Color(options.tint) : undefined;
  const hidden = new Set(options.hideParts ?? []);
  model.traverse(object => {
    if (hidden.has(object.name)) object.visible = false;
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    // 骨骼动起来以后网格会超出初始包围盒，关掉视锥剔除，免得边缘时被误剔掉
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) mesh.frustumCulled = false;
    mesh.castShadow = options.castShadow ?? true;
    mesh.receiveShadow = options.receiveShadow ?? true;
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(value => styleMaterial(value as TexturedMaterial, style, tint))
      : styleMaterial(mesh.material as TexturedMaterial, style, tint);
  });
  if (options.height) {
    const box = new THREE.Box3().setFromObject(model);
    const height = box.max.y - box.min.y;
    if (height > 0) model.scale.multiplyScalar(options.height / height);
  }
  return model;
}

/**
 * 立即返回一个空容器挂到 parent 上，模型加载好后放进去。适合在同步的 createView 里用：
 * 外层容器照常摆位置、转朝向、做动画，模型到了就跟着动。
 */
export function placeModel(parent: THREE.Object3D, url: string, options: ModelOptions = {}, onLoad?: (model: THREE.Group) => void): THREE.Group {
  const holder = new THREE.Group();
  holder.name = 'model-holder';
  parent.add(holder);
  void track(loadModel(url, options).then(model => {
    holder.add(model);
    model.updateMatrixWorld(true);
    onLoad?.(model);
  }, error => { console.error(`模型加载失败：${url.slice(0, 80)}：${error}`); }));
  return holder;
}

// ── 骨骼 ──────────────────────────────────────────────────────────

export type ModelRig = {
  /** 模型里所有骨骼，按名字。 */
  bones: Map<string, THREE.Bone>;
  /** 找骨骼：先按完整名字，再按 Biped 简写（'l_thigh' → 'bip01_l_thigh'）。 */
  bone(name: string): THREE.Bone | undefined;
  /**
   * 相对初始姿势转动骨骼，角度按**角色自身的方向**理解（弧度，YXZ 顺序）：
   * x 前后（负值向前抬，例如抬腿、向前举手）、y 绕竖直方向扭转、z 左右侧摆。
   * 父骨骼转了，子骨骼的方向跟着转，所以「大腿向前抬、小腿向后弯」可以分别设置。每帧调用即可，会覆盖上一次的值。
   */
  set(name: string, x: number, y?: number, z?: number): void;
  /** 全部骨骼回到初始姿势。 */
  reset(): void;
};

/**
 * 给带骨骼的模型建一个操纵器，用程序做动作（不需要动作文件）。
 * 项目角色是 3ds Max Biped 骨架：pelvis 骨盆、spine/spine1/spine2 脊椎、neck、head、
 * l_/r_ + thigh 大腿、calf 小腿、foot 脚、clavicle 锁骨、upperarm 上臂、forearm 前臂、hand 手（l 是角色自己的左边）。
 * 完整名字见 assets.json 的 info.bones。必须在模型处于初始姿势时创建（加载后立刻建）。
 */
export function createRig(model: THREE.Object3D): ModelRig {
  model.updateMatrixWorld(true);
  const bones = new Map<string, THREE.Bone>();
  const rest = new Map<THREE.Bone, { local: THREE.Quaternion; frame: THREE.Quaternion }>();
  const rootInverse = model.matrixWorld.clone().invert();
  const matrix = new THREE.Matrix4(), position = new THREE.Vector3(), scale = new THREE.Vector3();
  model.traverse(object => {
    if (!(object as THREE.Bone).isBone) return;
    const bone = object as THREE.Bone;
    bones.set(bone.name, bone);
    const frame = new THREE.Quaternion();
    matrix.multiplyMatrices(rootInverse, bone.matrixWorld).decompose(position, frame, scale);
    rest.set(bone, { local: bone.quaternion.clone(), frame });
  });
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const turn = new THREE.Quaternion(), work = new THREE.Quaternion();
  const find = (name: string) => bones.get(name) ?? bones.get(`bip01_${name}`);
  return {
    bones,
    bone: find,
    set(name, x, y = 0, z = 0) {
      const bone = find(name);
      const info = bone && rest.get(bone);
      if (!bone || !info) return;
      // 角色方向上的旋转换到骨骼自己的坐标系：frame⁻¹ · turn · frame
      turn.setFromEuler(euler.set(x, y, z));
      work.copy(info.frame).invert().multiply(turn).multiply(info.frame);
      bone.quaternion.copy(info.local).multiply(work);
    },
    reset() {
      for (const [bone, info] of rest) bone.quaternion.copy(info.local);
    },
  };
}

/**
 * 把一个物体（剑、盾、帽子）挂到骨骼上，跟着骨骼一起动。
 * rotation/offset 按**初始姿势下、模型外层容器的方向**给：挂上去那一刻物体就是这个朝向，
 * offset 是相对骨骼位置的偏移（米）。物体保持自己的大小，不受模型缩放影响。
 */
export function attachToBone(model: THREE.Object3D, bone: THREE.Object3D, object: THREE.Object3D,
  options: { rotation?: [number, number, number]; offset?: [number, number, number] } = {}): THREE.Group {
  const parent = model.parent ?? model;
  model.updateMatrixWorld(true);
  const space = parent.matrixWorld.clone().invert();
  const boneInParent = new THREE.Matrix4().multiplyMatrices(space, bone.matrixWorld);
  const position = new THREE.Vector3().setFromMatrixPosition(boneInParent);
  if (options.offset) position.add(new THREE.Vector3(...options.offset));
  const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(options.rotation ?? [0, 0, 0]), 'YXZ'));
  const target = new THREE.Matrix4().compose(position, rotation, new THREE.Vector3(1, 1, 1));
  const socket = new THREE.Group();
  socket.name = `socket-${bone.name}`;
  new THREE.Matrix4().copy(boneInParent).invert().multiply(target).decompose(socket.position, socket.quaternion, socket.scale);
  socket.add(object);
  bone.add(socket);
  return socket;
}

const textures = new Map<string, { texture: THREE.Texture; loaded: Promise<THREE.Texture> }>();

function textureEntry(url: string) {
  let entry = textures.get(url);
  if (!entry) {
    const texture = new THREE.Texture();
    texture.colorSpace = THREE.SRGBColorSpace;
    const loaded = track(new THREE.TextureLoader().loadAsync(url).then(result => {
      texture.image = result.image;
      texture.needsUpdate = true;
      return texture;
    }));
    entry = { texture, loaded };
    textures.set(url, entry);
  }
  return entry;
}

/** 加载贴图（同一张图共用一份），颜色空间已设为 sRGB。立即返回，图片到了自动显示。 */
export function loadTexture(url: string): THREE.Texture {
  return textureEntry(url).texture;
}

/**
 * 竖立的图片板（始终面向镜头，底边中点为原点），适合把图标、立绘、特效图放进 3D 场景。
 * height 是世界高度（米），宽度按图片比例自动算。
 */
export function imageSprite(url: string, height = 1): THREE.Sprite {
  const { texture, loaded } = textureEntry(url);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, alphaTest: 0.05 }));
  sprite.center.set(0.5, 0);
  sprite.scale.set(height, height, 1);
  void loaded.then(() => {
    const image = texture.image as { width: number; height: number };
    sprite.scale.set(height * image.width / image.height, height, 1);
  });
  return sprite;
}
