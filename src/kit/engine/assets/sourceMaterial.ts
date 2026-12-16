import * as THREE from 'three';
import type { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

type Vec3 = [number, number, number];
type Vec4 = [number, number, number, number];
type SourceTexture = { source: string; index: number; sha256: string } | { source: string; missing: true };
type NeoxMaterialMetadata = {
  version: 1;
  profile: 'nolight_specular_matchcolor_hair' | 'unsupported';
  textures: Partial<Record<'main' | 'normalGloss' | 'mask' | 'grayMask' | 'newMask' | 'fade' | 'scan', SourceTexture>>;
  reason?: string;
  parameters?: {
    specularShininess: number;
    lightDir: Vec3;
    fresnelExponent: number;
    fresnelIntensity: number;
    fresnelColor: Vec4;
    dye: { hsl: Vec3; rgb: number[]; offset: Vec3 }[];
    tail: { dark: Vec4; mid: Vec4; highlight: Vec4 };
    gradient: { dark: Vec4; mid: Vec4; highlight: Vec4 };
    newMask: Vec4;
  };
  macros?: {
    matchColor: boolean;
    worldNormalView: boolean;
    specular: boolean;
    fresnel: boolean;
    postBlendColor: boolean;
    isNeoxChar: boolean;
    fade: boolean;
    scan: boolean;
  };
  runtimeContext?: { isNeoxChar: boolean };
};

export type SourceMaterialState = {
  status: 'source-formula' | 'unlit-fallback' | 'unsupported';
  profile: string; reason?: string; boundary: string;
  isNeoxCharacter?: boolean; contextSource?: string;
};
type TextureResolver = (index: number) => Promise<THREE.Texture | null>;
type Runtime = { metadata: NeoxMaterialMetadata; packed: THREE.Texture; light: THREE.Vector3 };
const runtimes = new WeakMap<THREE.Material, Runtime>();
const registered = new WeakSet<GLTFLoader>();
const boundary = 'Base + masked specular/Fresnel in source display RGB; reconstructed UV tangent frame. Source framebuffer/postprocessing equivalence is not claimed.';

/** Fixed character-light transform from the legacy effect, then NeoX Z -> glTF Z. */
export function sourceLightDirection(light: readonly number[], character: boolean): THREE.Vector3 {
  const [x, y, z] = light;
  return character ? new THREE.Vector3(-x, .8633571 * y - .5045934 * z, .5045934 * y + .8633572 * z)
    : new THREE.Vector3(x, y, -z);
}
export function sourceMaterialState(material: THREE.Material): SourceMaterialState | undefined { return material.userData.neoxRuntime; }
/** Includes owned packed-data copies hidden in uniforms, for an inspector's disposal traversal. */
export function sourceMaterialTextures(material: THREE.Material): readonly THREE.Texture[] {
  const runtime = runtimes.get(material); return runtime ? [runtime.packed] : [];
}

function unsupportedStage(metadata: NeoxMaterialMetadata): string | undefined {
  const p = metadata.parameters, m = metadata.macros;
  if (!p || !m) return 'Missing source parameters/macros';
  const finite = (v: unknown, count: number) => Array.isArray(v) && v.length === count && v.every(Number.isFinite);
  if (![p.specularShininess, p.fresnelExponent, p.fresnelIntensity].every(Number.isFinite)
    || p.specularShininess <= 0 || p.fresnelExponent < 0 || p.fresnelIntensity < 0
    || !finite(p.lightDir, 3) || !finite(p.fresnelColor, 4)) return 'Invalid source highlight parameters';
  if (m.fade || m.scan || m.postBlendColor) return 'Source fade/scan/postBlendColor requires an unimplemented runtime stage';
  if (m.matchColor) {
    const identity = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    if (!Array.isArray(p.dye) || p.dye.length !== 3 || p.dye.some(d => !finite(d.hsl, 3) || !finite(d.offset, 3)
      || !finite(d.rgb, 9) || d.hsl.some(v => Math.abs(v) > 1e-8) || d.offset.some(v => Math.abs(v) > 1e-8)
      || d.rgb.some((v, i) => Math.abs(v - identity[i]) > 1e-8))
      || !finite(p.newMask, 4) || p.newMask.some(v => Math.abs(v) > 1e-8)
      || [p.tail, p.gradient].some(colors => !colors || [colors.dark, colors.mid, colors.highlight].some(v => !finite(v, 4) || v.some(x => Math.abs(x) > 1e-8)))) {
      return 'Nonidentity source dye is not implemented; preserving the unlit base texture';
    }
  }
  return undefined;
}

const declarations = /* glsl */`
uniform sampler2D neoxPacked;
uniform vec3 neoxLight;
uniform vec4 neoxFresnelColor;
uniform vec4 neoxHighlight;
uniform vec2 neoxEnable;
varying vec3 vNeoxNormal;
varying vec3 vNeoxPosition;
varying vec2 vNeoxUv;
vec3 neoxToDisplay(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
vec3 neoxToLinear(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
mat3 neoxTangentFrame(vec3 n) {
  vec3 q0 = dFdx(vNeoxPosition), q1 = dFdy(vNeoxPosition);
  vec2 st0 = dFdx(vNeoxUv), st1 = dFdy(vNeoxUv);
  vec3 q1perp = cross(q1, n), q0perp = cross(n, q0);
  vec3 t = q1perp * st0.x + q0perp * st1.x;
  vec3 b = q1perp * st0.y + q0perp * st1.y;
  float determinant = max(dot(t, t), dot(b, b));
  float inverseScale = determinant > 1e-12 ? inversesqrt(determinant) : 0.0;
  return mat3(t * inverseScale, b * inverseScale, n);
}
`;
const formula = /* glsl */`
vec4 neoxData = texture2D(neoxPacked, vNeoxUv);
vec2 neoxXY = neoxData.rg * 2.0 - 1.0;
vec3 neoxMapNormal = vec3(neoxXY, sqrt(1.0 - clamp(dot(neoxXY, neoxXY), 0.0, 1.0)));
vec3 neoxViewNormal = normalize(vNeoxNormal);
#ifdef DOUBLE_SIDED
  neoxViewNormal *= gl_FrontFacing ? 1.0 : -1.0;
#endif
vec3 neoxPerturbed = neoxTangentFrame(neoxViewNormal) * neoxMapNormal;
// Degenerate UVs must not introduce NaN into the otherwise valid base appearance.
if (dot(neoxPerturbed, neoxPerturbed) > 1e-12) neoxViewNormal = normalize(neoxPerturbed);
vec3 neoxNormal = inverseTransformDirection(neoxViewNormal, viewMatrix);
// The source effect uses a constant camera back-axis, not per-pixel perspective V.
vec3 neoxView = inverseTransformDirection(vec3(0.0, 0.0, 1.0), viewMatrix);
vec3 neoxHalf = neoxView + neoxLight;
float neoxSpecular = 0.0;
if (dot(neoxHalf, neoxHalf) > 1e-12) {
  neoxSpecular = pow(max(dot(neoxNormal, normalize(neoxHalf)), 0.0), neoxHighlight.x * 128.0) * neoxData.b * neoxEnable.x;
}
float neoxFresnel = pow(1.0 - clamp(dot(neoxNormal, neoxView), 0.0, 1.0), neoxHighlight.y) * neoxHighlight.z * neoxData.b * neoxEnable.y;
// Preserve the main texture's sRGB sampling; perform only the source formula in encoded RGB.
vec3 neoxEncoded = neoxToDisplay(outgoingLight) + vec3(neoxSpecular) + neoxFresnel * neoxFresnelColor.rgb;
outgoingLight = neoxToLinear(clamp(neoxEncoded, 0.0, 1.0));
`;

function installFormula(material: THREE.MeshBasicMaterial, runtime: Runtime): void {
  runtimes.set(material, runtime);
  material.toneMapped = false;
  // BasicMaterial's native map/alpha/skinning/instancing path remains intact.
  material.onBeforeCompile = shader => {
    const p = runtime.metadata.parameters!, macros = runtime.metadata.macros!;
    runtime.packed.updateMatrix();
    Object.assign(shader.uniforms, {
      neoxPacked: { value: runtime.packed }, neoxPackedTransform: { value: runtime.packed.matrix }, neoxLight: { value: runtime.light },
      neoxFresnelColor: { value: new THREE.Vector4(...p.fresnelColor) },
      neoxHighlight: { value: new THREE.Vector4(p.specularShininess, p.fresnelExponent, p.fresnelIntensity, 0) },
      neoxEnable: { value: new THREE.Vector2(macros.worldNormalView && macros.specular ? 1 : 0, macros.worldNormalView && macros.fresnel ? 1 : 0) },
    });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nuniform mat3 neoxPackedTransform;\nvarying vec3 vNeoxNormal;\nvarying vec3 vNeoxPosition;\nvarying vec2 vNeoxUv;`)
      .replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )', '#if 1 // source formula also needs normals on static meshes')
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvNeoxNormal = transformedNormal;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvNeoxPosition = mvPosition.xyz;\nvNeoxUv = (neoxPackedTransform * vec3(uv, 1.0)).xy;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${declarations}`)
      .replace('#include <opaque_fragment>', `${formula}\n#include <opaque_fragment>`);
  };
  // All material-specific source values are uniforms, so programs remain shareable.
  material.customProgramCacheKey = () => 'neox-hair-source-rgb-v1';
  material.needsUpdate = true;
}

/** Preserve source shader hooks when explicit tint/style code clones a material. */
export function cloneSourceMaterial<T extends THREE.Material>(material: T): T {
  const copy = material.clone();
  const runtime = runtimes.get(material);
  if (runtime) installFormula(copy as unknown as THREE.MeshBasicMaterial, runtime);
  return copy;
}

/** Configure once per GLTF material; immutable textures may be shared by actor clones. */
export async function applySourceMaterial(material: THREE.Material, resolveTexture: TextureResolver): Promise<SourceMaterialState | undefined> {
  const previous = sourceMaterialState(material);
  // Material.clone copies userData but Three deliberately does not copy shader hooks.
  if (previous && (previous.status !== 'source-formula' || runtimes.has(material))) return previous;
  const metadata = material.userData.neox as NeoxMaterialMetadata | undefined;
  if (!metadata) return undefined;
  const status = (state: SourceMaterialState['status'], reason?: string): SourceMaterialState => material.userData.neoxRuntime = { status: state, profile: metadata.profile, ...(reason ? { reason } : {}), boundary };
  if (metadata.version !== 1 || metadata.profile !== 'nolight_specular_matchcolor_hair') return status('unsupported', metadata.reason ?? 'Unsupported source shader/profile; existing PBR material retained');
  const basic = material as THREE.MeshBasicMaterial;
  if (!basic.isMeshBasicMaterial || !basic.map) return status('unsupported', 'Expected KHR_materials_unlit with a base-color texture');
  basic.toneMapped = false;
  const reason = unsupportedStage(metadata);
  if (reason) return status('unlit-fallback', reason);
  const reference = metadata.textures?.normalGloss;
  if (!reference || !('index' in reference) || !Number.isSafeInteger(reference.index) || reference.index < 0) return status('unlit-fallback', 'Missing source NormalGloss texture');
  try {
    const original = await resolveTexture(reference.index);
    if (!original?.isTexture) return status('unlit-fallback', 'Source NormalGloss texture did not load');
    const packed = original.clone();
    packed.colorSpace = THREE.NoColorSpace; packed.needsUpdate = true;
    installFormula(basic, { metadata, packed, light: sourceLightDirection(metadata.parameters!.lightDir, metadata.runtimeContext?.isNeoxChar ?? metadata.macros!.isNeoxChar) });
    const result = status('source-formula');
    result.isNeoxCharacter = metadata.runtimeContext?.isNeoxChar ?? metadata.macros!.isNeoxChar;
    result.contextSource = metadata.runtimeContext ? 'explicit-material-context' : 'source-macro';
    return result;
  } catch (error) { return status('unlit-fallback', `NormalGloss resolution failed: ${error instanceof Error ? error.message : String(error)}`); }
}

/** Awaited by GLTFLoader before returning assets, including optional packed textures. */
export function registerSourceMaterials(loader: GLTFLoader): GLTFLoader {
  if (registered.has(loader)) return loader;
  registered.add(loader);
  loader.register(parser => ({ name: 'NEOX_source_material', afterRoot: async gltf => {
    const materials = new Set<THREE.Material>();
    for (const scene of gltf.scenes) scene.traverse(node => {
      if (!(node as THREE.Mesh).isMesh) return;
      const value = (node as THREE.Mesh).material;
      for (const material of Array.isArray(value) ? value : [value]) materials.add(material);
    });
    await Promise.all([...materials].map(material => applySourceMaterial(material, index => parser.getDependency('texture', index))));
  } }));
  return loader;
}
