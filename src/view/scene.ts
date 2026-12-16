import * as THREE from 'three';
import type { Engine } from '@kit/engine/core/Engine';
import type { GameView } from '@kit/app/game';

import type { Frame } from '../logic/path';
import { pathOf } from '../logic/path';
import { cityOf, LINES } from '../logic/lines';
import { CLOSE_TIME, LANE_X, OPPOSITE_X, type GameEvent, type World } from '../logic/world';
import { createAnnouncer, doorBeep, doorChime, horn } from '../audio/announcer';
import { arrivalsOf, nextStopsOf, WELCOME, WORD_CLIPS } from '../audio/clips';
import { arrivalText, nextText, welcomeText } from '../audio/stationText';
import { createTrain, CAR_LENGTH, CAR_GAP } from './train';
import { createLine, RIGHT_WALL } from './world3d';
import { sceneState } from './sceneState';
import { createStations } from './stations';
import { createItems } from './items';

const SKY = new THREE.Color('#a9dcf2'), TUNNEL = new THREE.Color('#2a303d');
const TRAIN_LEN = (cars: number) => cars * (CAR_LENGTH + CAR_GAP);
export const VIEW_NAMES = ['追尾视角', '司机视角', '侧面视角', '高空视角'];

/** 对面方向的列车：时不时从前方迎面开来，进站时也会停一停 */
function createOncoming(scene: THREE.Scene, line: typeof LINES[keyof typeof LINES], scheme: { lower: string; band: string; badge: string; cars: number }) {
  const train = createTrain(pathOf(line.id), scheme, `${line.name} ${line.stations[0].zh}`);
  const length = TRAIN_LEN(scheme.cars);
  scene.add(train.root);
  let s = -9999, speed = 0, cooldown = 6, active = false, passed = false;
  return {
    /** 返回 true 表示刚好与本车擦肩而过（播放呼啸声） */
    update(delta: number, w: World, elapsed: number): boolean {
      let whoosh = false;
      if (!active) {
        cooldown -= delta;
        train.root.visible = false;
        if (cooldown <= 0 && w.started && w.z + 420 < sceneState.path.END) { active = true; passed = false; s = w.z + 420; speed = 16 * line.speedScale; }
        return false;
      }
      s -= speed * delta;
      train.root.visible = true;
      train.place(s, OPPOSITE_X, -1);
      train.update(delta, speed, 0, 0, 0, elapsed);
      if (!passed && s < w.z + 6 && s + length > w.z - 20) { passed = true; whoosh = true; }
      if (s + length < w.z - 140 || s < sceneState.path.START + 10) { active = false; cooldown = 14 + (Math.sin(elapsed * 7.3) + 1) * 6; }
      return whoosh;
    },
  };
}

/** 画面层：根据世界数据摆放列车、线路、车站和沿途物品；只读 world。 */
export function createView(engine: Engine, world: World): GameView<World, GameEvent> {
  const { scene, audio } = engine;
  const background = SKY.clone();
  scene.background = background;
  const fog = new THREE.Fog(SKY.clone(), 70, 300);
  scene.fog = fog;
  engine.sun.castShadow = false; // 镜头自己控制，阴影不跟随；整条线靠环境光照亮
  engine.hemisphere.intensity *= 1.25;

  /**
   * 一条线路的全部场景内容都放在自己的 stage 里：
   * 换线路时直接把旧的移除、按新线路重建，不需要刷新页面。
   */
  type Bundle = {
    line: typeof LINES[keyof typeof LINES];
    path: ReturnType<typeof pathOf>;
    stage: THREE.Group;
    scenery: ReturnType<typeof createLine>;
    stations: ReturnType<typeof createStations>;
    items: ReturnType<typeof createItems>;
    train: ReturnType<typeof createTrain>;
    oncoming: ReturnType<typeof createOncoming>;
  };
  let built: Bundle | null = null;
  const build = (lineId: keyof typeof LINES): Bundle => {
    const line = LINES[lineId];
    const path = pathOf(lineId);
    const stage = new THREE.Group();
    scene.add(stage);
    const holder = stage as unknown as THREE.Scene;
    const scenery = createLine(holder, line, path);
    const stations = createStations(holder, line);
    const items = createItems(holder, world);
    const scheme = { lower: line.trainLower, band: line.trainBand, badge: line.badge, cars: line.cars };
    const train = createTrain(path, scheme, `${line.name} ${line.stations[line.stations.length - 1].zh}`);
    stage.add(train.root);
    const oncoming = createOncoming(holder, line, scheme);
    return { line, path, stage, scenery, stations, items, train, oncoming };
  };
  built = build(world.line);
  const bundle = () => built as Bundle;
  // 只从场景里移走：模型几何体是缓存共享的，不能在这里释放
  const drop = (target: Bundle) => { scene.remove(target.stage); };

  // 自定义镜头：用固定机位模式，每帧改它的位置与注视点
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  const wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3();
  const FOV = [58, 70, 55, 50];
  let view = -1, snap = true;
  const applyView = (v: number) => {
    view = v; snap = true;
    engine.setCamera({ mode: 'fixed', position: camPos, lookAt: camLook, projection: 'perspective', fov: FOV[v] });
    for (const c of bundle().scenery.ceiling) c.visible = v !== 3;
  };

  const announcer = createAnnouncer(audio);
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (seconds: number, fn: () => void) => { timers.push(setTimeout(fn, seconds * 1000)); };
  let shake = 0, tilt = 0, lastLane = world.laneX;
  const f: Frame = { x: 0, z: 0, hx: 0, hz: 1 }, g: Frame = { x: 0, z: 0, hx: 0, hz: 1 };

  return {
    update(current, delta, elapsed) {
      if (current.line !== bundle().line.id) {
        // 换线路：丢掉旧场景，按新线路重建
        announcer.stop();
        drop(bundle());
        built = build(current.line);
        lastLane = current.laneX;
        applyView(current.view);
      }
      if (current.view !== view) applyView(current.view);
      const { train, stations, scenery, items, oncoming, path } = bundle();
      train.place(current.z, current.laneX, 1);
      const lateral = (current.laneX - lastLane) / Math.max(delta, 1e-4);
      lastLane = current.laneX;
      tilt = THREE.MathUtils.clamp(-lateral / 9, -1, 1);
      const open = stations.doorAmount(current);
      const leftSide = Math.abs(current.laneX - LANE_X[0]) < 0.5;
      train.update(delta, current.speed, leftSide ? open : 0, leftSide ? 0 : open, tilt, elapsed);
      stations.update(current, elapsed);
      scenery.update(current.z, view === 3);
      items.update(current, delta, elapsed);
      oncoming.update(delta, current, elapsed);

      // 镜头
      const z = current.z, lx = current.laneX;
      if (view === 0) {
        path.point(z - 24, lx * 0.85, f); wantPos.set(f.x, 9, f.z);
        path.point(z + 16, lx * 0.6, g); wantLook.set(g.x, 1.6, g.z);
      } else if (view === 1) {
        path.point(z + 0.4, lx, f); wantPos.set(f.x, 2.7, f.z);
        path.point(z + 45, lx, g); wantLook.set(g.x, 2.2, g.z);
      } else if (view === 2) {
        path.point(z + 6, Math.max(RIGHT_WALL + 1.2, lx - 8.5), f); wantPos.set(f.x, 3.4, f.z);
        path.point(z - 12, lx, g); wantLook.set(g.x, 1.9, g.z);
      } else {
        path.point(z - 22, 2, f); wantPos.set(f.x, 40, f.z);
        path.point(z + 2, 1, g); wantLook.set(g.x, 0, g.z);
      }
      if (snap) { camPos.copy(wantPos); camLook.copy(wantLook); snap = false; }
      else {
        const k = view === 1 ? 1 : 1 - Math.exp(-6 * delta);
        camPos.lerp(wantPos, k); camLook.lerp(wantLook, view === 1 ? 1 : 1 - Math.exp(-8 * delta));
      }
      if (shake > 0) {
        shake = Math.max(0, shake - delta * 3);
        camPos.y += Math.sin(elapsed * 45) * shake * 0.25;
        camLook.x += Math.sin(elapsed * 60) * shake * 0.3;
      }

      // 隧道里换成暗色背景和雾；高空视角雾更远
      const inTunnel = THREE.MathUtils.clamp((current.z - (sceneState.portalS - 30)) / 40, 0, 1);
      background.copy(SKY).lerp(TUNNEL, view === 3 ? inTunnel * 0.6 : inTunnel);
      fog.color.copy(background);
      fog.near = view === 3 ? 90 : 70 - inTunnel * 20;
      fog.far = view === 3 ? 420 : 300 - inTunnel * 60;


    },
    onEvent(event, current) {
      switch (event.type) {
        case 'welcome': {
          // 一号线有录音的欢迎词；其他线路用本线的线路名和终点站现拼
          const l = bundle().line;
          if (l.id === 'line1') announcer.announce(WELCOME, 0.9, 'welcome');
          else announcer.speak(welcomeText(l.name, l.stations[l.stations.length - 1], cityOf(l.id)), 0.9);
          break;
        }
        case 'arrive': {
          // 停稳 → 开门“叮咚叮咚” → 三语到站播报
          later(0.5, () => doorChime(audio));
          const clip = arrivalsOf(current.line)[event.station];
          if (clip) announcer.announce(clip, 2.2, 'arrive', false);
          else {
            // 没有录音的线路：用浏览器语音合成念站名
            const stations = bundle().line.stations;
            const station = stations[event.station];
            if (station) announcer.speak(arrivalText(station, event.station === stations.length - 1), 2.2);
          }
          break;
        }
        case 'depart': {
          // 关门“嘀嘀嘀” → 起步后播报“下一站”
          doorBeep(audio);
          const clip = nextStopsOf(current.line)[event.next];
          if (clip) announcer.announce(clip, CLOSE_TIME + 1.2, 'next');
          else {
            const stations = bundle().line.stations;
            const station = stations[event.next];
            if (station) announcer.speak(nextText(station, event.next === stations.length - 1), CLOSE_TIME + 1.2);
          }
          break;
        }
        case 'horn': horn(audio); break;
        case 'word': announcer.say(WORD_CLIPS[event.word]); {
          const item = current.items.find(i => i.kind === 'word' && i.word === event.word);
          if (item) bundle().items.onWord(item.id, current.laneX, current.z);
        } break;
        case 'star': bundle().items.onStar(current.laneX, current.z); break;
        case 'bump': bundle().items.onBump(event.id, current.laneX); shake = 1; break;
        default: break;
      }
    },
    dispose() { announcer.dispose(); for (const t of timers) clearTimeout(t); },
  };
}


