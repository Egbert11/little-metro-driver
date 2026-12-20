import * as THREE from 'three';
import { WORDS } from '../logic/lines';
import { LANE_X, type Item, type World } from '../logic/world';
import { wordCard } from './textures';
import type { Frame } from '../logic/path';
import { sceneState } from './sceneState';
import { placeOnPath } from './world3d';

function starShape(outer: number, inner: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner, a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r); else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  return shape;
}

type Spark = { mesh: THREE.Mesh; vel: THREE.Vector3; life: number };

/** 沿途的星星、单词卡，以及收集时的小星星特效 */
export function createItems(scene: THREE.Scene, world: World) {
  const root = new THREE.Group(); scene.add(root);
  const stars = world.items.filter(i => i.kind === 'star');
  const starGeo = new THREE.ExtrudeGeometry(starShape(0.55, 0.24), { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 });
  starGeo.center();
  const starMat = new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#a06a00', emissiveIntensity: 0.45, roughness: 0.5, flatShading: true });
  const starMesh = new THREE.InstancedMesh(starGeo, starMat, stars.length);
  starMesh.frustumCulled = false;
  root.add(starMesh);

  const cards = new Map<number, { group: THREE.Group; item: Item; takenAt: number }>();
  for (const item of world.items.filter(i => i.kind === 'word')) {
    const word = WORDS[item.word!];
    const group = new THREE.Group();
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.875), new THREE.MeshBasicMaterial({ map: wordCard(word.letter, word.en, word.zh, word.emoji), side: THREE.DoubleSide, transparent: true }));
    group.add(face);
    const glow = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.35, 32), new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
    glow.position.z = -0.02; group.add(glow);
    placeOnPath(group, item.z, LANE_X[item.lane], 2.3);
    group.userData.yaw = group.rotation.y + Math.PI; // 正面朝向驶来的列车
    group.rotation.y = group.userData.yaw;
    root.add(group);
    cards.set(item.id, { group, item, takenAt: -1 });
  }

  const sparkGeo = new THREE.OctahedronGeometry(0.12);
  const sparkMat = new THREE.MeshBasicMaterial({ color: '#fff2a8' });
  const sparks: Spark[] = Array.from({ length: 48 }, () => {
    const mesh = new THREE.Mesh(sparkGeo, sparkMat); mesh.visible = false; root.add(mesh);
    return { mesh, vel: new THREE.Vector3(), life: 0 };
  });
  let sparkIndex = 0;
  const burst = (x: number, y: number, z: number, count: number, spread = 3) => {
    for (let i = 0; i < count; i++) {
      const s = sparks[sparkIndex++ % sparks.length];
      s.mesh.position.set(x, y, z); s.mesh.visible = true; s.life = 0.7;
      const a = (i / count) * Math.PI * 2;
      s.vel.set(Math.cos(a) * spread, 2 + (i % 3) + 2, Math.sin(a) * spread);
    }
  };

  const matrix = new THREE.Matrix4(), quat = new THREE.Quaternion(), pos = new THREE.Vector3(), scale = new THREE.Vector3(), euler = new THREE.Euler();
  let now = 0;
  const f: Frame = { x: 0, z: 0, hx: 0, hz: 1 };
  return {
    onStar(trainX: number, trainZ: number) { const p = sceneState.path.point(trainZ + 0.6, trainX, f); burst(p.x, 2, p.z, 5, 2.2); },
    onWord(id: number, trainX: number, trainZ: number) { const c = cards.get(id); if (c) c.takenAt = now; const p = sceneState.path.point(trainZ + 0.8, trainX, f); burst(p.x, 2.6, p.z, 12, 3.5); },
    update(current: World, delta: number, elapsed: number) {
      now = elapsed;
      const near0 = current.z - 30, near1 = current.z + 220;
      stars.forEach((star, i) => {
        const visible = !star.taken && star.z > near0 && star.z < near1;
        if (!visible) { starMesh.setMatrixAt(i, matrix.makeScale(0, 0, 0)); return; }
        sceneState.path.point(star.z, LANE_X[star.lane], f);
        pos.set(f.x, 1.7 + Math.sin(elapsed * 3 + star.z) * 0.12, f.z);
        euler.set(0, elapsed * 2.5 + star.z * 0.3, 0); quat.setFromEuler(euler);
        scale.setScalar(visible ? 1 : 0);
        starMesh.setMatrixAt(i, matrix.compose(pos, quat, scale));
      });
      starMesh.instanceMatrix.needsUpdate = true;
      for (const card of cards.values()) {
        const g = card.group;
        g.visible = card.item.z > near0 && card.item.z < near1;
        if (!g.visible) continue;
        if (card.takenAt >= 0 || card.item.taken) {
          const t = card.takenAt >= 0 ? elapsed - card.takenAt : 9;
          g.scale.setScalar(Math.max(0, 1 + t * 2 - t * t * 5));
          g.position.y = 2.3 + t * 3;
          if (t > 0.6) g.visible = false;
        } else {
          g.position.y = 2.3 + Math.sin(elapsed * 2 + card.item.z) * 0.15;
          g.rotation.y = g.userData.yaw + Math.sin(elapsed * 1.4) * 0.25;
        }
      }
      for (const s of sparks) {
        if (!s.mesh.visible) continue;
        s.life -= delta;
        if (s.life <= 0) { s.mesh.visible = false; continue; }
        s.vel.y -= 9 * delta;
        s.mesh.position.addScaledVector(s.vel, delta);
        s.mesh.rotation.y += delta * 8;
        s.mesh.scale.setScalar(s.life / 0.7 + 0.3);
      }
    },
  };
}
