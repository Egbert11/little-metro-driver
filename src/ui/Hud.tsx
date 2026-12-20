import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { GameHandle } from '@kit/app/game';
import { useGameEvent, useGameValue } from '@kit/app/useGameValue';
import { Corner, Hud, KeyHint } from '@kit/ui/components';
import { SoundButton } from '@kit/ui/sound';
import {
  LINES, LINE_IDS, WORDS, transferColor, cityOf, linesOfCity, CITY_IDS, CITY_NAMES, CITY_EN_NAMES, CITY_COUNTRY, COUNTRY_IDS, COUNTRY_NAMES, COUNTRY_FLAGS, TOTAL_STATIONS, type City, type CountryId, type LineId,
} from '../logic/lines';
import {
  canDepart, score, startDriving, lineProgress, nextView, setMinigame, switchLine, STATION_SPEED_LIMIT, MAX_SPEED, STAR_TOTAL,
  type GameEvent, type Medal, type World,
} from '../logic/world';
import { touchControls, type TouchHoldAction, type TouchTapAction } from '../logic/touchInput';
import { announcerState, subscribeAnnouncer } from '../audio/announcer';
import { MinigamePanel } from './MinigamePanel';
import { VIEW_NAMES } from '../view/scene';
import { pathOf } from '../logic/path';
import css from './hud.module.css';

const MEDALS: Record<Medal, { icon: string; name: string; text: string }> = {
  gold: { icon: '🥇', name: '金牌小司机', text: '太厉害啦！星星和单词都收集了好多！' },
  silver: { icon: '🥈', name: '银牌小司机', text: '真棒！下次多收集一些星星和单词，就能拿金牌！' },
  bronze: { icon: '🥉', name: '铜牌小司机', text: '安全开到终点啦！试试沿着星星开，收集更多奖励吧！' },
};

function Transfers({ lines, lineId }: { lines: number[]; lineId: LineId }) {
  if (!lines.length) return null;
  return (
    <span className={css.transfers}>
      换乘{lines.map(n => <b key={n} style={{ background: transferColor(lineId, n) }}>{n}</b>)}
    </span>
  );
}

function LineMap({ game }: { game: GameHandle<World, GameEvent> }) {
  const progress = useGameValue(game, w => Math.round(lineProgress(w) * 100) / 100);
  const station = useGameValue(game, w => w.station);
  const line = LINES[useGameValue(game, w => w.line)];
  const STATIONS = line.stations;
  const LAST_STATION = STATIONS.length - 1;
  return (
    <div className={css.lineMap}>
      <div className={css.track}>
        <div className={css.trackFill} style={{ width: `${(progress / LAST_STATION) * 100}%` }} />
        {STATIONS.map((s, i) => (
          <div key={s.zh} className={css.dot} data-passed={i <= station || undefined} data-next={i === station + 1 || undefined}
            style={{ left: `${(i / LAST_STATION) * 100}%` }}>
            <span>{s.zh}</span>
          </div>
        ))}
        <div className={css.trainMark} style={{ left: `${(progress / LAST_STATION) * 100}%` }}>🚇</div>
      </div>
    </div>
  );
}

/** 右上角的真实走向小地图 */
const ROUTES: Partial<Record<LineId, { d: string; stations: readonly (readonly [number, number])[]; map: (x: number, z: number) => readonly [number, number]; w: number; h: number }>> = {};
function routeOf(line: LineId) {
  const cached = ROUTES[line];
  if (cached) return cached;
  const path = pathOf(line);
  const pts: [number, number][] = [];
  for (let s = 0; s <= path.STATION_S[path.STATION_S.length - 1]; s += 40) { const f = path.frame(s); pts.push([f.x, f.z]); }
  const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const scale = 150 / Math.max(maxX - minX, maxZ - minZ);
  const map = (x: number, z: number) => [10 + (x - minX) * scale, 10 + (z - minZ) * scale] as const;
  const stations = path.STATION_S.map(s => { const f = path.frame(s); return map(f.x, f.z); });
  const route = {
    d: pts.map(([x, z], i) => (i ? 'L' : 'M') + map(x, z).map(v => v.toFixed(1)).join(' ')).join(' '),
    stations, map, w: 20 + (maxX - minX) * scale, h: 20 + (maxZ - minZ) * scale,
  };
  ROUTES[line] = route;
  return route;
}

function RouteMap({ game }: { game: GameHandle<World, GameEvent> }) {
  const z = useGameValue(game, w => Math.round(w.z / 10) * 10);
  const lineId = useGameValue(game, w => w.line);
  const ROUTE = routeOf(lineId);
  const f = pathOf(lineId).frame(z);
  const [tx, ty] = ROUTE.map(f.x, f.z);
  return (
    <div className={css.routeMap}>
      <svg width={ROUTE.w} height={ROUTE.h}>
        <path d={ROUTE.d} fill="none" stroke="#f3c623" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        {ROUTE.stations.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#fff" stroke="#8a7420" strokeWidth={1.5} />)}
        <circle cx={tx} cy={ty} r={6} fill="#e2574c" stroke="#fff" strokeWidth={2} />
      </svg>
      <span>{LINES[lineId].name}走向</span>
    </div>
  );
}

function StationCard({ game, touchOn }: { game: GameHandle<World, GameEvent>; touchOn: boolean }) {
  const phase = useGameValue(game, w => w.phase);
  const station = useGameValue(game, w => w.station);
  const ready = useGameValue(game, w => canDepart(w));
  const line = LINES[useGameValue(game, w => w.line)];
  const STATIONS = line.stations;
  const LAST_STATION = STATIONS.length - 1;
  const needTask = useGameValue(game, w => w.minigameOn && !w.stationDone && w.station < STATIONS.length - 1);
  const lang = useSyncExternalStore(subscribeAnnouncer, () => announcerState().lang);
  if (phase === 'dwell' || phase === 'done' || phase === 'closing') {
    const s = STATIONS[station];
    return (
      <div className={css.stationCard}>
        <div className={css.cardTag}>{station === 0 ? '始发站' : station === LAST_STATION ? '终点站' : '到站啦'}</div>
        <div className={css.lang} data-on={lang === 'm' || undefined}><i>普通话</i><b>{s.zh}站</b></div>
        <div className={css.lang} data-on={lang === 'c' || undefined}><i>粤语</i><b>{s.hk}站</b></div>
        <div className={css.lang} data-on={lang === 'e' || undefined}><i>English</i><b className={css.en}>{s.en}</b></div>
        <Transfers lines={s.transfer} lineId={line.id} />
        {ready && <div className={css.go}>{touchOn ? '按住 🚇 出发！' : <>按 <kbd>↑</kbd> 关门出发！</>}</div>}
        {needTask && !ready && phase === 'dwell' && <div className={css.closing}>🧩 先完成到站任务</div>}
        {phase === 'closing' && <div className={css.closing}>🚪 车门正在关闭…</div>}
      </div>
    );
  }
  const next = STATIONS[station + 1];
  const speaking = announcerState().kind === 'next' ? lang : null;
  return (
    <div className={css.nextCard}>
      <i>下一站 Next station</i>
      <b className={speaking === 'm' ? css.speaking : undefined}>{next.zh}</b>
      {speaking === 'c' && <b className={css.speaking}>{next.hk}</b>}
      <span className={speaking === 'e' ? css.speaking : undefined}>{next.en}</span>
      <Transfers lines={next.transfer} lineId={line.id} />
    </div>
  );
}

function Speedometer({ game }: { game: GameHandle<World, GameEvent> }) {
  const speed = useGameValue(game, w => Math.round(w.speed * 10) / 10);
  const phase = useGameValue(game, w => w.phase);
  const noticed = useGameValue(game, w => w.noticed);
  const kmh = Math.round(speed * 3.6);
  const limit = phase === 'run' && noticed;
  const over = limit && speed > STATION_SPEED_LIMIT;
  return (
    <div className={css.speedo} data-over={over || undefined}>
      <div className={css.speedNum}>{kmh}<small>km/h</small></div>
      <div className={css.speedBar}>
        <div style={{ width: `${(speed / MAX_SPEED) * 100}%` }} />
        {limit && <span className={css.limitMark} style={{ left: `${(STATION_SPEED_LIMIT / MAX_SPEED) * 100}%` }} />}
      </div>
      {phase === 'docking' && <div className={css.speedTip}>正在进站，慢慢停稳…</div>}
    </div>
  );
}

function ApproachBanner({ game, touchOn }: { game: GameHandle<World, GameEvent>; touchOn: boolean }) {
  const state = useGameValue(game, w => (w.phase === 'run' && w.noticed ? (w.speed > STATION_SPEED_LIMIT ? 'fast' : 'ok') : 'none'));
  const station = useGameValue(game, w => w.station);
  const STATIONS = LINES[useGameValue(game, w => w.line)].stations;
  if (state === 'none') return null;
  const next = STATIONS[station + 1];
  return (
    <div className={css.banner} data-fast={state === 'fast' || undefined}>
      {state === 'fast'
        ? (touchOn
          ? <>🚦 前方到站 <b>{next.zh}</b>，按住 <b>🛑 刹车</b> 减速！</>
          : <>🚦 前方到站 <b>{next.zh}</b>，按 <kbd>↓</kbd> 减速！</>)
        : <>👍 速度刚刚好，准备进站 <b>{next.zh}</b></>}
    </div>
  );
}

function WordPopup({ game, touchVisible }: { game: GameHandle<World, GameEvent>; touchVisible: boolean }) {
  const [word, setWord] = useState<{ index: number; key: number } | null>(null);
  useGameEvent(game, event => { if (event.type === 'word') setWord({ index: event.word, key: Date.now() }); });
  useEffect(() => { if (!word) return; const t = setTimeout(() => setWord(null), 2800); return () => clearTimeout(t); }, [word]);
  if (!word) return null;
  const w = WORDS[word.index];
  return (
    <div key={word.key} className={css.wordPop} data-touch={touchVisible || undefined}>
      <div className={css.wordEmoji}>{w.emoji}</div>
      <div className={css.wordLetter}>{w.letter} {w.letter.toLowerCase()}</div>
      <div className={css.wordEn}>{w.en}</div>
      <div className={css.wordZh}>{w.zh}</div>
    </div>
  );
}

function HowToList({ touchOn }: { touchOn: boolean }) {
  if (touchOn) {
    return (
      <ul className={css.howTo}>
        <li><span className={css.touchTag} data-kind="drive">🚇</span> 按住开车</li>
        <li><span className={css.touchTag} data-kind="brake">🛑</span> 按住刹车</li>
        <li><span className={css.touchTag} data-kind="lane">⬅️➡️</span> 点击变道</li>
        <li><span className={css.touchTag} data-kind="horn">🔊</span> 点击鸣笛</li>
      </ul>
    );
  }
  return (
    <ul className={css.howTo}>
      <li><kbd>↑</kbd> 按住开车</li>
      <li><kbd>↓</kbd> 刹车减速</li>
      <li><kbd>←</kbd><kbd>→</kbd> 换轨道</li>
      <li><kbd>空格</kbd> 鸣笛</li>
    </ul>
  );
}

/** 打开游戏时先选一条线路：线路卡展示颜色、起终点和站数 */
function LinePicker({ game, onPicked }: { game: GameHandle<World, GameEvent>; onPicked?: () => void }) {
  const current = useGameValue(game, w => w.line);
  const [selectedCountry, setSelectedCountry] = useState<CountryId | null>(null);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [search, setSearch] = useState('');
  const pick = (id: LineId) => {
    try { localStorage.setItem('gz-metro-line', id); localStorage.setItem('gz-metro-picked', '1'); } catch { /* 浏览器禁用存储时也能玩 */ }
    // 直接在当前页面换线，不刷新（刷新会受缓存和存档回写影响）
    game.act(w => switchLine(w, id));
    onPicked?.();
  };
  const query = search.trim().toLocaleLowerCase();
  const countryCities = selectedCountry ? CITY_IDS.filter(city => CITY_COUNTRY[city] === selectedCountry) : [];
  const visibleCities = countryCities.filter(city => !query || CITY_NAMES[city].toLocaleLowerCase().includes(query) || CITY_EN_NAMES[city].toLocaleLowerCase().includes(query));
  const visibleCountries = COUNTRY_IDS.filter(country => {
    const cities = CITY_IDS.filter(city => CITY_COUNTRY[city] === country);
    return cities.length > 0 && (!query || COUNTRY_NAMES[country].toLocaleLowerCase().includes(query) || cities.some(city => CITY_NAMES[city].toLocaleLowerCase().includes(query)));
  });
  const visibleLines = selectedCity ? linesOfCity(selectedCity).filter(id => {
    if (!query) return true;
    const line = LINES[id];
    return `${line.name} ${line.badge} ${line.span} ${line.stations.map(station => station.zh).join(' ')}`.toLocaleLowerCase().includes(query);
  }) : [];
  return (
    <div className={css.overlay}>
      <div className={css.pickBox}>
        <h1>开地铁啦！<br /><small>全球城市地铁 · Little Metro Driver</small></h1>
        <p className={css.pickHook}>{CITY_IDS.length} 个城市 · {LINE_IDS.length} 条线路 · {TOTAL_STATIONS} 个车站</p>
        <label className={css.pickSearch}>
          <span aria-hidden="true">⌕</span>
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder={selectedCity ? '搜索线路名或车站名' : selectedCountry ? '搜索城市' : '搜索国家或城市'} aria-label={selectedCity ? '搜索线路或车站' : selectedCountry ? '搜索城市' : '搜索国家或城市'} />
          {search && <button type="button" onClick={() => setSearch('')} aria-label="清空搜索">×</button>}
        </label>
        {selectedCity ? (
          <section className={css.pickGroup}>
            <div className={css.pickHeading}>
              <button className={css.pickBack} onClick={() => { setSelectedCity(null); setSearch(''); }}>← {COUNTRY_NAMES[selectedCountry!]}</button>
              <h2>{CITY_NAMES[selectedCity]}地铁 <span>{visibleLines.length}/{linesOfCity(selectedCity).length} 条线路</span></h2>
            </div>
            <div className={css.pickGrid}>
              {visibleLines.map(id => {
                const line = LINES[id];
                return (
                  <button key={id} className={css.pickCard} style={{ borderColor: line.color }} onClick={() => pick(id)} data-current={id === current || undefined}>
                    <span className={css.pickBadge} style={{ background: line.color }}>{line.badge}</span>
                    <span className={css.pickCardInfo}><b>{line.name}</b><i>{line.span}</i></span>
                    {line.recorded === false && <em>语音</em>}
                  </button>
                );
              })}
              {!visibleLines.length && <p className={css.pickEmpty}>没有匹配的线路或车站</p>}
            </div>
          </section>
        ) : selectedCountry ? (
          <div className={css.pickCities}>
            {visibleCities.map(city => (
              <button key={city} className={css.pickCity} onClick={() => { setSelectedCity(city); setSearch(''); }}>
                <b>{CITY_NAMES[city]}<small>{CITY_EN_NAMES[city]}</small></b><span>{linesOfCity(city).length} 条线路</span><i aria-hidden="true">›</i>
              </button>
            ))}
            {!visibleCities.length && <p className={css.pickEmpty}>没有匹配的城市</p>}
          </div>
        ) : (
          <>
            <div className={css.pickWorld}>
              <div className={css.pickGlobe} aria-hidden="true">
                <svg viewBox="0 0 180 180" role="presentation">
                  <circle cx="90" cy="90" r="82" />
                  <path d="M36 43 52 31l14 4 4 12-9 8 5 12-10 10-2 18-12 4-8-14-8-5 4-16-8-7zm43-18 12-8 18 4 7 12-6 9 12 8-2 12-14 4-4 11-11-6-8-15-13-6 2-13zm34 48 17-5 14 8 8 15-8 10-1 13-12 8-9-5-1-15-14-10zm-70 42 11-8 15 7 3 12-8 9-1 18-10 5-5-11-12-8z" />
                  <ellipse cx="90" cy="90" rx="38" ry="82" />
                  <ellipse cx="90" cy="90" rx="75" ry="28" />
                  <path d="M10 90h160M90 8v164" />
                </svg>
              </div>
              <div><b>下一站，世界</b><span>选择国家或地区</span></div>
            </div>
            <div className={css.pickCountries}>
              {visibleCountries.map(country => {
                const count = CITY_IDS.filter(city => CITY_COUNTRY[city] === country).length;
                return <button key={country} className={css.pickCountry} onClick={() => { setSelectedCountry(country); setSearch(''); }}>
                  <span className={css.pickFlag} aria-hidden="true">{COUNTRY_FLAGS[country]}</span>
                  <b>{COUNTRY_NAMES[country]}</b><small>{count} 个城市</small><i aria-hidden="true">›</i>
                </button>;
              })}
              {!visibleCountries.length && <p className={css.pickEmpty}>没有匹配的国家或地区</p>}
            </div>
          </>
        )}
        <p className={css.pickTip}>选好线路后从起点开往终点，进站前减速并完成到站任务。</p>
      </div>
    </div>
  );
}

function TitleScreen({ game, touchOn, onPick }: { game: GameHandle<World, GameEvent>; touchOn: boolean; onPick: () => void }) {
  const line = LINES[useGameValue(game, w => w.line)];
  return (
    <div className={css.overlay}>
      <div className={css.titleBox}>
        <div className={css.titleIcon}>🚇</div>
        <h1>{CITY_NAMES[cityOf(line.id)]}地铁{line.name}<br /><small>小小司机</small></h1>
        <p>从 <b>{line.stations[0].zh}</b> 开到 <b>{line.stations[line.stations.length - 1].zh}</b>，一共 {line.stations.length} 个车站！</p>
        <HowToList touchOn={touchOn} />
        <p className={css.tips}>收集星星、学习英语单词、进站前减速并完成到站任务。</p>
        <p className={css.tips}>🧩 还可以打开「到站任务」：每站玩一个小游戏才能继续（默认关闭）</p>
        <button className={css.bigButton} onClick={() => game.act((w, emit) => startDriving(w, emit))}>开始驾驶 ▶</button>
        <button className={css.bigButton} data-muted onClick={onPick}>换一条线路</button>
      </div>
    </div>
  );
}

function Results({ game }: { game: GameHandle<World, GameEvent> }) {
  const w = game.world;
  const { points, max, medal } = score(w);
  const m = MEDALS[medal];
  return (
    <div className={css.overlay}>
      <div className={css.titleBox}>
        <div className={css.medal}>{m.icon}</div>
        <h1>{m.name}</h1>
        <p>{m.text}</p>
        <div className={css.resultRow}>
          <span>⭐ 星星 <b>{w.stars}</b>/{STAR_TOTAL(w)}</span>
          <span>🔤 单词 <b>{w.words.length}</b>/{WORDS.length}</span>
          <span>🚦 安全停车 <b>{w.perfectStops}</b>/{LINES[w.line].stations.length - 1}</span>
        </div>
        <div className={css.points}>总分 {points} / {max}</div>
        {w.words.length > 0 && (
          <div className={css.learned}>
            {[...w.words].sort((a, b) => a - b).map(i => <span key={i}>{WORDS[i].emoji} {WORDS[i].en}</span>)}
          </div>
        )}
        <button className={css.bigButton} onClick={() => game.resetSave()}>再开一次 🔁</button>
      </div>
    </div>
  );
}

function detectTouchDefault(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = localStorage.getItem('gz-metro-touch');
    if (saved === '1') return true;
    if (saved === '0') return false;
  } catch { /* 浏览器禁用存储时忽略 */ }
  const hasTouch = 'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0;
  const coarseOrNarrow = window.innerWidth <= 1024 || Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  return hasTouch || coarseOrNarrow;
}

function TouchHoldButton({
  action,
  className,
  label,
  depart,
  children,
}: {
  action: TouchHoldAction;
  className: string;
  label: string;
  depart?: boolean;
  children: ReactNode;
}) {
  const pointers = useRef(new Set<number>());
  const [active, setActive] = useState(false);

  useEffect(() => () => {
    pointers.current.clear();
    touchControls.setHold(action, false);
  }, [action]);

  const sync = () => {
    const next = pointers.current.size > 0;
    setActive(next);
    touchControls.setHold(action, next);
  };

  const onDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.preventDefault();
    pointers.current.add(event.pointerId);
    try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { /* ignore */ }
    sync();
  };

  const release = (event: ReactPointerEvent<HTMLButtonElement>, fromLeave = false) => {
    event.stopPropagation();
    if (fromLeave && event.currentTarget.hasPointerCapture?.(event.pointerId)) return;
    if (pointers.current.delete(event.pointerId)) sync();
  };

  return (
    <button
      type="button"
      data-silent
      aria-label={label}
      aria-pressed={active}
      data-active={active || undefined}
      data-depart={depart || undefined}
      className={className}
      onPointerDown={onDown}
      onPointerUp={event => release(event)}
      onPointerCancel={event => release(event)}
      onLostPointerCapture={event => release(event)}
      onPointerLeave={event => release(event, true)}
      onContextMenu={event => event.preventDefault()}
    >
      {children}
    </button>
  );
}

function TouchTapButton({
  action,
  className,
  label,
  children,
}: {
  action: TouchTapAction;
  className: string;
  label: string;
  children: ReactNode;
}) {
  const pointers = useRef(new Set<number>());
  const [active, setActive] = useState(false);

  const onDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.preventDefault();
    if (!pointers.current.has(event.pointerId)) {
      pointers.current.add(event.pointerId);
      touchControls.triggerTap(action);
      setActive(true);
    }
    try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { /* ignore */ }
  };

  const release = (event: ReactPointerEvent<HTMLButtonElement>, fromLeave = false) => {
    event.stopPropagation();
    if (fromLeave && event.currentTarget.hasPointerCapture?.(event.pointerId)) return;
    if (pointers.current.delete(event.pointerId) && pointers.current.size === 0) setActive(false);
  };

  return (
    <button
      type="button"
      data-silent
      aria-label={label}
      data-active={active || undefined}
      className={className}
      onPointerDown={onDown}
      onPointerUp={event => release(event)}
      onPointerCancel={event => release(event)}
      onLostPointerCapture={event => release(event)}
      onPointerLeave={event => release(event, true)}
      onContextMenu={event => event.preventDefault()}
    >
      {children}
    </button>
  );
}

function TouchControls({ game }: { game: GameHandle<World, GameEvent> }) {
  const departReady = useGameValue(game, w => canDepart(w));

  useEffect(() => {
    const clear = () => touchControls.clear();
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('blur', clear);
      touchControls.clear();
    };
  }, []);

  return (
    <div className={css.touchLayer} aria-label="触屏驾驶按键">
      <div className={css.touchLeft}>
        <TouchTapButton action="left" label="左变道" className={`${css.touchBtn} ${css.touchLane}`}>
          <span>⬅️</span>
          <small>左变道</small>
        </TouchTapButton>
        <TouchTapButton action="right" label="右变道" className={`${css.touchBtn} ${css.touchLane}`}>
          <span>➡️</span>
          <small>右变道</small>
        </TouchTapButton>
      </div>
      <div className={css.touchRight}>
        <TouchTapButton action="horn" label="鸣笛" className={`${css.touchBtn} ${css.touchHorn}`}>
          <span>🔊</span>
          <small>鸣笛</small>
        </TouchTapButton>
        <TouchHoldButton action="brake" label="刹车" className={`${css.touchBtn} ${css.touchBrake}`}>
          <span>🛑</span>
          <small>刹车</small>
        </TouchHoldButton>
        <TouchHoldButton action="forward" label={departReady ? '出发' : '开车'} className={`${css.touchBtn} ${css.touchDrive}`} depart={departReady}>
          <span>🚇</span>
          <small>{departReady ? '出发!' : '开车'}</small>
        </TouchHoldButton>
      </div>
    </div>
  );
}

export function GameHud({ game }: { game: GameHandle<World, GameEvent> }) {
  const started = useGameValue(game, w => w.started);
  const phase = useGameValue(game, w => w.phase);
  const stars = useGameValue(game, w => w.stars);
  const words = useGameValue(game, w => w.words.length);
  const view = useGameValue(game, w => w.view);
  const minigameOn = useGameValue(game, w => w.minigameOn);
  const lineId = useGameValue(game, w => w.line);
  const stopCount = LINES[lineId].stations.length - 1;
  const needTask = useGameValue(game, w => w.minigameOn && w.phase === 'dwell' && w.station < stopCount && !w.stationDone && w.dwellTime > 1.2 && w.game !== '' ? w.station : -1);
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null);
  const [askReset, setAskReset] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [touchOn, setTouchOn] = useState(detectTouchDefault);
  const [picked, setPicked] = useState(() => { try { return localStorage.getItem('gz-metro-picked') === '1'; } catch { return false; } });
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2200); return () => clearTimeout(t); }, [toast]);
  const show = (text: string) => setToast({ text, key: Date.now() });
  const [pulse, setPulse] = useState(0);
  useGameEvent(game, event => {
    if (event.type === 'star') setPulse(p => p + 1);
    if (event.type === 'tooFast') show('🐢 进站太快啦，要提前减速哦');
    if (event.type === 'arrive' && event.perfect && event.station > 0) show('🚦 安全停车！+3 分');
    if (event.type === 'taskDone') show('🎉 任务完成，可以出发啦！');
  });

  const touchVisible = touchOn && started && phase !== 'done' && !pickerOpen && !askReset && needTask < 0;
  const toggleTouch = () => {
    setTouchOn(prev => {
      const next = !prev;
      try { localStorage.setItem('gz-metro-touch', next ? '1' : '0'); } catch { /* ignore */ }
      if (!next) touchControls.clear();
      return next;
    });
  };

  return (
    <Hud>
      {toast && <div key={toast.key} className={css.toast}>{toast.text}</div>}
      {started && <LineMap game={game} />}
      <Corner at="top-left">{started && phase !== 'done' && <StationCard game={game} touchOn={touchOn} />}</Corner>
      <div className={css.topRightBox}>
        <div className={css.topRightRow}>
          <SoundButton audio={game.engine.audio} />
          <div className={css.counter} key={pulse} data-pulse={pulse > 0 || undefined}>⭐ {stars}</div>
          <div className={css.counter}>🔤 {words}/{WORDS.length}</div>
        </div>
        {started && (
          <div className={css.mobileQuick}>
            <button className={css.mobileChip} onClick={() => { setToolsOpen(false); setPickerOpen(true); }} aria-label={`切换线路（当前 ${LINES[lineId].name}）`}>
              🚇 <span>{LINES[lineId].name}</span>
            </button>
            <button className={css.mobileChip} onClick={() => game.act((w, emit) => nextView(w, emit))} aria-label={`切换视角（当前 ${VIEW_NAMES[view]}）`} title={VIEW_NAMES[view]}>
              🎥
            </button>
            <button className={css.mobileChip} data-open={toolsOpen || undefined} onClick={() => setToolsOpen(v => !v)} aria-expanded={toolsOpen} aria-label="更多设置">
              ⚙️
            </button>
          </div>
        )}
        {started && toolsOpen && !pickerOpen && !askReset && needTask < 0 && (
          <div className={css.mobileMenu} role="menu">
            <button className={css.viewButton} onClick={() => { game.act((w, emit) => nextView(w, emit)); }}>🎥 {VIEW_NAMES[view]}</button>
            <button className={css.taskButton} data-off={!minigameOn || undefined}
              onClick={() => game.act(w => setMinigame(w, !w.minigameOn))}>🧩 到站任务：{minigameOn ? '开' : '关'}</button>
            <button className={css.taskButton} data-off={!touchOn || undefined}
              onClick={toggleTouch}>🎮 触屏键：{touchOn ? '开' : '关'}</button>
            {phase !== 'done' && (
              <button className={css.taskButton} data-off onClick={() => { setToolsOpen(false); setAskReset(true); }}>🔁 从起点重开</button>
            )}
          </div>
        )}
        <div className={css.desktopActions}>
          {started && (
            <button className={css.taskButton} data-off={!minigameOn || undefined}
              onClick={() => game.act(w => setMinigame(w, !w.minigameOn))}>🧩 到站任务：{minigameOn ? '开' : '关'}</button>
          )}
          {started && <button className={css.viewButton} onClick={() => game.act((w, emit) => nextView(w, emit))}>🎥 {VIEW_NAMES[view]}</button>}
          {started && (
            <button className={css.taskButton} data-off={!touchOn || undefined}
              onClick={toggleTouch}>🎮 触屏键：{touchOn ? '开' : '关'}</button>
          )}
          {started && <button className={css.taskButton} data-off onClick={() => setPickerOpen(true)}>🚇 {LINES[lineId].name}</button>}
          {started && phase !== 'done' && <button className={css.taskButton} data-off onClick={() => setAskReset(true)}>🔁 从起点重开</button>}
          {started && <RouteMap game={game} />}
        </div>
      </div>
      {started && phase !== 'done' && (
        <Corner at="bottom">
          <div className={css.bottomStack} data-touch={touchVisible || undefined}>
          <ApproachBanner game={game} touchOn={touchOn} />
          <Speedometer game={game} />
          {!touchVisible && (
            <div className={css.hints}>
              <KeyHint keys={['↑']}>开车</KeyHint>
              <KeyHint keys={['↓']}>刹车</KeyHint>
              <KeyHint keys={['←', '→']}>换轨道</KeyHint>
              <KeyHint keys={['空格']}>鸣笛</KeyHint>
              <KeyHint keys={['C']}>换视角</KeyHint>
            </div>
          )}
          </div>
        </Corner>
      )}
      {touchVisible && <TouchControls game={game} />}
      <WordPopup game={game} touchVisible={touchVisible} />
      {needTask >= 0 && <MinigamePanel key={needTask} game={game} onClose={() => {}} />}
      {askReset && (
        <div className={css.overlay}>
          <div className={css.titleBox}>
            <div className={css.titleIcon}>🔁</div>
            <h1>从头开始？</h1>
            <p>回到起点站重新出发，这次的星星和单词会重新收集。</p>
            <button className={css.bigButton} onClick={() => game.resetSave()}>好，从起点出发 ▶</button>
            <button className={css.bigButton} data-muted onClick={() => setAskReset(false)}>继续开</button>
          </div>
        </div>
      )}
      {(!started && !picked) || pickerOpen ? <LinePicker game={game} onPicked={() => { setPickerOpen(false); setPicked(true); }} /> : null}
      {!started && picked && !pickerOpen && <TitleScreen game={game} touchOn={touchOn} onPick={() => setPickerOpen(true)} />}
      {phase === 'done' && <Results game={game} />}
    </Hud>
  );
}
