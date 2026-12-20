import { assert, assertSerializable, collect, simulate, test } from '@kit/testing';
import {
  createWorld, step, startDriving, score, canDepart, stationZ, NO_INTENT, LANE_X, LAST_STATION, DWELL_MIN, stationDone, setMinigame,
  STATION_SPEED_LIMIT, PLATFORM_ENTRY, MAX_SPEED, CLOSE_TIME, nextView, VIEW_COUNT, lineProgress, type GameEvent, type Intent, type World,
} from '../src/logic/world';
import { STATIONS, WORDS } from '../src/logic/lines';

const GO: Intent = { ...NO_INTENT, forward: true };

/** 一直按前进，进站前提前刹车，到站后再出发——模拟会开车的小朋友。 */
function goodDriver(world: World): Intent {
  if (world.phase === 'run') {
    const left = stationZ(world.station + 1) - PLATFORM_ENTRY - world.z;
    if (left < 40 && world.speed > STATION_SPEED_LIMIT - 2) return { ...NO_INTENT, brake: true };
  }
  return GO;
}

test('一号线共 16 站，从西塱开往广州东站，换乘站信息正确', () => {
  assert.equal(STATIONS.length, 16);
  assert.equal(STATIONS[0].zh, '西塱');
  assert.equal(STATIONS[LAST_STATION].zh, '广州东站');
  assert.deepEqual(STATIONS.find(s => s.zh === '公园前')!.transfer, [2]);
  assert.deepEqual(STATIONS.find(s => s.zh === '体育西路')!.transfer, [3]);
  assert.equal(WORDS.length, LAST_STATION);
});

test('没点开始驾驶时列车不会动；点了以后播放欢迎词', () => {
  const world = simulate(createWorld(), step, 2, () => GO);
  assert.equal(world.z, 0);
  const events: GameEvent[] = [];
  startDriving(world, collect(events));
  assert.deepEqual(events, [{ type: 'welcome' }]);
});

test('按住前进会加速，最快不超过限速；松开会慢慢减速', () => {
  const world = createWorld(); startDriving(world);
  simulate(world, step, CLOSE_TIME + 3, () => GO);
  assert.equal(world.phase, 'run');
  assert.ok(world.speed > 10 && world.speed <= MAX_SPEED);
  const fast = world.speed;
  simulate(world, step, 1, () => NO_INTENT);
  assert.ok(world.speed < fast);
});

test('左右键变换轨道，最左最右不会出界', () => {
  const world = createWorld(); startDriving(world);
  simulate(world, step, CLOSE_TIME + 1, () => GO);
  const events: GameEvent[] = [];
  step(world, 1 / 60, { ...GO, left: true }, collect(events));
  assert.equal(world.lane, 0);
  assert.deepEqual(events.filter(e => e.type === 'lane'), [{ type: 'lane', lane: 0 }]);
  step(world, 1 / 60, { ...GO, left: true });
  assert.equal(world.lane, 0);
  simulate(world, step, 1, () => GO);
  assert.equal(world.laneX, LANE_X[0]);
  for (let i = 0; i < 4; i++) step(world, 1 / 60, { ...GO, right: true });
  assert.equal(world.lane, 2);
});

test('慢慢进站会自动停在站台，算一次安全停车，并播报到站', () => {
  const world = createWorld(); startDriving(world);
  const events: GameEvent[] = [];
  simulate(world, step, 70, w => (w.phase === 'dwell' && w.station === 1 ? NO_INTENT : goodDriver(w)), { events });
  assert.equal(world.station, 1);
  assert.equal(world.phase, 'dwell');
  assert.equal(world.z, stationZ(1));
  assert.equal(world.perfectStops, 1);
  assert.equal(events.filter(e => e.type === 'arrive').length, 1);
  assert.equal(events.filter(e => e.type === 'approach').length, 1);
});

test('进站太快会被提醒，不算安全停车，但仍能安全停稳', () => {
  const world = createWorld(); startDriving(world);
  const events: GameEvent[] = [];
  simulate(world, step, 70, w => (w.phase === 'dwell' && w.station === 1 ? NO_INTENT : GO), { events });
  assert.equal(world.station, 1);
  assert.equal(world.perfectStops, 0);
  assert.equal(world.speeding, 1);
  assert.equal(events.filter(e => e.type === 'tooFast').length, 1);
});

test('到站后要停够几秒才能再出发', () => {
  const world = createWorld(); startDriving(world);
  simulate(world, step, 70, w => (w.phase === 'dwell' && w.station === 1 ? NO_INTENT : goodDriver(w)));
  world.dwellTime = 0;
  step(world, 1 / 60, GO);
  assert.equal(world.phase, 'dwell');
  simulate(world, step, DWELL_MIN, () => NO_INTENT);
  assert.ok(canDepart(world));
  step(world, 1 / 60, GO);
  assert.equal(world.phase, 'closing');
  simulate(world, step, CLOSE_TIME + 0.1, () => GO);
  assert.equal(world.phase, 'run');
});

test('开到星星上会收集星星，线路中没有障碍物', () => {
  const world = createWorld(); startDriving(world);
  const star = world.items.find(i => i.kind === 'star')!;
  world.lane = star.lane; world.laneX = LANE_X[star.lane];
  const events: GameEvent[] = [];
  simulate(world, step, 20, () => GO, { events });
  assert.ok(star.taken);
  assert.ok(world.stars >= 1);
  assert.ok(events.some(e => e.type === 'star' && e.id === star.id));

  assert.ok(world.items.every(item => item.kind === 'star' || item.kind === 'word'));
});

test('收集单词卡会记下学到的单词', () => {
  const world = createWorld(); startDriving(world);
  const card = world.items.find(i => i.kind === 'word')!;
  world.phase = 'run'; world.z = card.z - 2; world.speed = 10; world.lane = card.lane; world.laneX = LANE_X[card.lane];
  const events: GameEvent[] = [];
  simulate(world, step, 0.5, () => GO, { events });
  assert.deepEqual(world.words, [0]);
  assert.deepEqual(events.filter(e => e.type === 'word'), [{ type: 'word', word: 0 }]);
});

test('开完全程到广州东站，停一会儿后出成绩，只发一次', () => {
  const world = createWorld(); startDriving(world);
  const events: GameEvent[] = [];
  simulate(world, step, 900, goodDriver, { events });
  assert.equal(world.station, LAST_STATION);
  assert.equal(world.phase, 'done');
  assert.equal(world.perfectStops, LAST_STATION);
  assert.equal(events.filter(e => e.type === 'arrive').length, LAST_STATION);
  assert.equal(events.filter(e => e.type === 'finish').length, 1);
  assertSerializable(world);
});

test('收集越多奖牌越好：全收集是金牌，什么都不收是铜牌', () => {
  const world = createWorld();
  assert.equal(score(world).medal, 'bronze');
  world.stars = world.items.filter(i => i.kind === 'star').length;
  world.words = WORDS.map((_, i) => i);
  world.perfectStops = LAST_STATION;
  assert.equal(score(world).medal, 'gold');
  world.stars = Math.round(world.stars * 0.5); world.words = world.words.slice(0, 5); world.perfectStops = 5;
  assert.equal(score(world).medal, 'silver');
});

test('世界数据可以存档', () => {
  const world = createWorld(); startDriving(world);
  assertSerializable(simulate(world, step, 5, () => GO));
});

test('出发时先关门，关好门才起步，并通知播报下一站', () => {
  const world = createWorld(); startDriving(world);
  const events: GameEvent[] = [];
  step(world, 1 / 60, GO, collect(events));
  assert.equal(world.phase, 'closing');
  assert.deepEqual(events.filter(e => e.type === 'depart'), [{ type: 'depart', station: 0, next: 1 }]);
  simulate(world, step, CLOSE_TIME - 0.2, () => GO);
  assert.equal(world.z, 0);
  simulate(world, step, 1, () => GO);
  assert.ok(world.z > 0);
});

test('在中间轨道进站会自动并到靠站台的右轨道', () => {
  const world = createWorld(); startDriving(world);
  simulate(world, step, 70, w => (w.phase === 'dwell' && w.station === 1 ? NO_INTENT : goodDriver(w)));
  assert.equal(world.station, 1);
  assert.equal(world.lane, 2);
});

test('站间距按真实线路比例：每段 400 米以上，体育西路前后更长', () => {
  for (let i = 1; i <= LAST_STATION; i++) assert.ok(stationZ(i) - stationZ(i - 1) > 400, `segment ${i}`);
  assert.ok(stationZ(13) - stationZ(12) > stationZ(6) - stationZ(5));
});

test('按 C 可以在四个镜头之间循环切换', () => {
  const world = createWorld();
  const events: GameEvent[] = [];
  for (let i = 0; i < VIEW_COUNT; i++) nextView(world, collect(events));
  assert.equal(world.view, 0);
  assert.equal(events.length, VIEW_COUNT);
  step(world, 1 / 60, { ...NO_INTENT, view: true });
  assert.equal(world.view, 1);
});

test('线路进度随列车前进增加，到终点为最后一站', () => {
  const world = createWorld(); startDriving(world);
  assert.equal(lineProgress(world), 0);
  simulate(world, step, 900, goodDriver);
  assert.equal(lineProgress(world), LAST_STATION);
});

test('小游戏默认关闭，到站可以直接出发；打开后要完成任务才能出发', () => {
  const world = createWorld(); startDriving(world);
  simulate(world, step, 70, w => (w.phase === 'dwell' && w.station === 1 ? NO_INTENT : goodDriver(w)));
  assert.equal(world.stationDone, true);
  step(world, 1 / 60, GO);
  assert.equal(world.phase, 'closing');
});

test('打开小游戏后，到站要做任务；完成了才能关门出发', () => {
  const world = createWorld(); startDriving(world); setMinigame(world, true); stationDone(world);
  simulate(world, step, 70, w => (w.phase === 'dwell' && w.station === 1 ? NO_INTENT : goodDriver(w)));
  assert.equal(world.stationDone, false);
  assert.ok(world.game !== '');
  world.dwellTime = DWELL_MIN + 1;
  step(world, 1 / 60, GO);
  assert.equal(world.phase, 'dwell');
  stationDone(world);
  step(world, 1 / 60, GO);
  assert.equal(world.phase, 'closing');
});

test('连续两站抽到的小游戏不一样', () => {
  const world = createWorld(); startDriving(world); setMinigame(world, true); stationDone(world);
  simulate(world, step, 70, w => (w.phase === 'dwell' && w.station === 1 ? NO_INTENT : goodDriver(w)));
  const first = world.game;
  stationDone(world);
  simulate(world, step, 80, w => (w.phase === 'dwell' && w.station === 2 ? NO_INTENT : goodDriver(w)));
  assert.equal(world.station, 2);
  assert.notEqual(world.game, first);
});

test('在站内打开小游戏，要补做任务；关掉就放行', () => {
  const world = createWorld(); startDriving(world);
  simulate(world, step, 70, w => (w.phase === 'dwell' && w.station === 1 ? NO_INTENT : goodDriver(w)));
  world.dwellTime = DWELL_MIN + 1;
  setMinigame(world, true);
  assert.equal(world.stationDone, false);
  step(world, 1 / 60, GO);
  assert.equal(world.phase, 'dwell');
  setMinigame(world, false);
  assert.ok(canDepart(world));
});

test('各城市地铁线路均接入线路表，站序和城市分组正确', async () => {
  const { LINES, LINE_IDS, linesOfCity, cityOf, CITY_NAMES, CITY_COUNTRY, transferColor } = await import('../src/logic/lines');
  assert.equal(LINE_IDS.length, 472);
  assert.equal(linesOfCity('gz').length, 18);
  assert.equal(linesOfCity('sz').length, 17);
  assert.equal(linesOfCity('bj').length, 27);
  assert.equal(linesOfCity('sh').length, 24);
  assert.equal(linesOfCity('fs').length, 5);
  assert.equal(linesOfCity('cs').length, 7);
  assert.deepEqual(
    Object.fromEntries((['cd', 'hz', 'cq', 'wh', 'su', 'xa', 'nj', 'zz', 'tj', 'hf', 'qd', 'dg', 'nb'] as const).map(city => [city, linesOfCity(city).length])),
    { cd: 18, hz: 16, cq: 16, wh: 13, su: 9, xa: 12, nj: 15, zz: 13, tj: 14, hf: 9, qd: 8, dg: 2, nb: 9 },
  );
  for (const id of LINE_IDS.filter(id => !['line1', 'line2'].includes(id) && cityOf(id) !== 'gz' && cityOf(id) !== 'sz')) {
    assert.ok(LINES[id].stations.length >= 2, `${id} should include an ordered station route`);
    if (CITY_COUNTRY[cityOf(id)] === 'cn') assert.ok(LINES[id].intro.startsWith(CITY_NAMES[cityOf(id)]), `${id} intro should use its own city`);
  }

  const sz1 = LINES.sz1;
  assert.equal(cityOf('sz1'), 'sz');
  assert.equal(sz1.stations.length, 30);
  assert.equal(sz1.stations[0].zh, '罗湖');
  assert.equal(sz1.stations[29].zh, '机场东');
  assert.equal(sz1.recorded, false);

  const sz2 = LINES.sz2;
  assert.equal(sz2.stations.length, 32);
  assert.equal(sz2.stations[0].zh, '赤湾');
  assert.equal(sz2.stations[31].zh, '莲塘');

  // 深大站可换 13、20 号线；换乘徽标按城市取色
  assert.deepEqual(LINES.sz1.stations.find(s => s.zh === '深大')!.transfer, [13, 20]);
  assert.equal(transferColor('sz1', 2), '#e46c0a');
  assert.equal(transferColor('line1', 2), '#0b5aa8');
});

test('深圳线路的换乘编号都在已实现线路范围内，且能直接开局', async () => {
  const { LINES, linesOfCity } = await import('../src/logic/lines');
  const { switchLine } = await import('../src/logic/world');
  const allowed = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 20]);
  for (const id of linesOfCity('sz')) {
    for (const station of LINES[id].stations) {
      for (const n of station.transfer) assert.ok(allowed.has(n), `${id} ${station.zh} 换乘 ${n}`);
    }
  }
  const world = createWorld();
  switchLine(world, 'sz2');
  assert.equal(world.line, 'sz2');
  assert.equal(LINES[world.line].stations.length, 32);
  startDriving(world);
  step(world, 1 / 60, GO);
  assert.ok(world.speed > 0 || world.phase === 'closing');
});

test('所有城市线路的欢迎词按所属城市生成', async () => {
  const { welcomeText } = await import('../src/audio/stationText');
  const { LINES, CITY_IDS, CITY_NAMES, CITY_EN_NAMES, CITY_YUE_NAMES, CITY_COUNTRY, linesOfCity } = await import('../src/logic/lines');
  const sz = welcomeText(LINES.sz1.name, LINES.sz1.stations[LINES.sz1.stations.length - 1], 'sz');
  assert.ok(sz.m.includes('深圳地铁') && !sz.m.includes('广州'));
  assert.ok(!sz.c.includes('广州'));
  assert.ok(sz.e.includes('Shenzhen Metro'));
  const gz = welcomeText(LINES.line1.name, LINES.line1.stations[15], 'gz');
  assert.ok(gz.m.includes('广州地铁'));
  assert.ok(gz.e.includes('Guangzhou Metro'));

  for (const city of CITY_IDS) {
    for (const id of linesOfCity(city)) {
      const line = LINES[id];
      const welcome = welcomeText(line.name, line.stations.at(-1)!, city);
      if (CITY_COUNTRY[city] === 'cn') {
        assert.ok(welcome.m.startsWith(`欢迎乘坐${CITY_NAMES[city]}地铁`), `${id} Mandarin welcome`);
        assert.ok(welcome.c.startsWith(`歡迎乘搭${CITY_YUE_NAMES[city]}地鐵`), `${id} Cantonese welcome`);
      } else {
        assert.equal(welcome.m, '', `${id} should not have a Mandarin welcome`);
        assert.equal(welcome.c, '', `${id} should not have a Cantonese welcome`);
      }
      assert.ok(welcome.e.startsWith(`Welcome to ${CITY_EN_NAMES[city]} Metro`), `${id} English welcome`);
    }
  }
});

test('广州和深圳专属海报不会出现在其他城市线路', async () => {
  const { postersForCity } = await import('../src/view/posters');
  const { CITY_IDS } = await import('../src/logic/lines');
  for (const city of CITY_IDS.filter(city => city !== 'gz' && city !== 'sz')) {
    const posterText = postersForCity(city).map(poster => `${poster.title} ${poster.sub}`).join(' ');
    assert.ok(!posterText.includes('广州') && !posterText.includes('深圳'), `${city} should use general posters`);
  }
});

test('触屏虚拟按键支持持续按住加速/刹车，以及单次点击变道/鸣笛并与键盘合并', async () => {
  const { createTouchInput, mergeIntents } = await import('../src/logic/touchInput');
  const touch = createTouchInput();

  // 1) 长按开车：多帧保持 forward=true，松开后归零
  const world = createWorld(); startDriving(world);
  touch.setHold('forward', true);
  simulate(world, step, CLOSE_TIME + 1.5, () => mergeIntents(NO_INTENT, touch.consumeIntent()));
  assert.equal(world.phase, 'run');
  assert.ok(world.speed > 4);

  // 2) 长按刹车：持续减速
  touch.setHold('forward', false);
  touch.setHold('brake', true);
  const speedBeforeBrake = world.speed;
  simulate(world, step, 0.5, () => mergeIntents(NO_INTENT, touch.consumeIntent()));
  assert.ok(world.speed < speedBeforeBrake);
  touch.setHold('brake', false);

  // 3) 单次点击左变道/右变道/鸣笛：仅触发一帧（pressed 语义）
  touch.triggerTap('left');
  const first = mergeIntents(NO_INTENT, touch.consumeIntent());
  const second = mergeIntents(NO_INTENT, touch.consumeIntent());
  assert.equal(first.left, true);
  assert.equal(second.left, false);

  touch.triggerTap('right');
  touch.triggerTap('horn');
  const combined = mergeIntents({ ...NO_INTENT, forward: true, view: true }, touch.consumeIntent());
  assert.deepEqual(combined, { forward: true, brake: false, left: false, right: true, horn: true, view: true });

  // 4) clear() 清空按住与待消费点击
  touch.setHold('forward', true);
  touch.triggerTap('left');
  touch.clear();
  assert.deepEqual(touch.consumeIntent(), NO_INTENT);
});
