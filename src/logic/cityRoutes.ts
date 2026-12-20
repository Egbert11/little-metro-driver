import type { LineDef, Station, City } from './lines';
import beijingLines from './data/beijing-line.json';
import beijingStations from './data/beijing-station.json';
import shanghaiLines from './data/shanghai-line.json';
import shanghaiStations from './data/shanghai-station.json';
import foshanLines from './data/foshan-line.json';
import foshanStations from './data/foshan-station.json';
import changshaLines from './data/changsha-line.json';
import changshaStations from './data/changsha-station.json';
import chengduLines from './data/cd-line.json';
import chengduStations from './data/cd-station.json';
import hangzhouLines from './data/hz-line.json';
import hangzhouStations from './data/hz-station.json';
import chongqingLines from './data/cq-line.json';
import chongqingStations from './data/cq-station.json';
import wuhanLines from './data/wh-line.json';
import wuhanStations from './data/wh-station.json';
import suzhouLines from './data/su-line.json';
import suzhouStations from './data/su-station.json';
import xianLines from './data/xa-line.json';
import xianStations from './data/xa-station.json';
import nanjingLines from './data/nj-line.json';
import nanjingStations from './data/nj-station.json';
import zhengzhouLines from './data/zz-line.json';
import zhengzhouStations from './data/zz-station.json';
import tianjinLines from './data/tj-line.json';
import tianjinStations from './data/tj-station.json';
import hefeiLines from './data/hf-line.json';
import hefeiStations from './data/hf-station.json';
import qingdaoLines from './data/qd-line.json';
import qingdaoStations from './data/qd-station.json';
import dongguanLines from './data/dg-line.json';
import dongguanStations from './data/dg-station.json';
import ningboLines from './data/nb-line.json';
import ningboStations from './data/nb-station.json';

const DOMESTIC_CITY_NAMES: Partial<Record<City, string>> = {
  bj: '北京', sh: '上海', fs: '佛山', cs: '长沙', cd: '成都', hz: '杭州', cq: '重庆', wh: '武汉',
  su: '苏州', xa: '西安', nj: '南京', zz: '郑州', tj: '天津', hf: '合肥', qd: '青岛', dg: '东莞', nb: '宁波',
};

type Feature = {
  geometry: { type: string; coordinates: number[] | number[][] };
  properties: { short: string; color: string; ls?: string; pshort?: string; name: string; en?: string };
};
type Collection = { features: Feature[] };
type AddedCity = 'bj' | 'sh' | 'fs' | 'cs' | 'cd' | 'hz' | 'cq' | 'wh' | 'su' | 'xa' | 'nj' | 'zz' | 'tj' | 'hf' | 'qd' | 'dg' | 'nb';
const palette: Partial<Record<City, string>> = {
  gz: '#f3c623', sz: '#00b140', bj: '#c52b35', sh: '#e3002a', fs: '#007a53', cs: '#005bac',
  cd: '#00a74a', hz: '#008c95', cq: '#0072bc', wh: '#6b3c91', su: '#d71920', xa: '#009b77',
  nj: '#8a1538', zz: '#008eaa', tj: '#00529b', hf: '#e5007d', qd: '#009fe3', dg: '#f08c00', nb: '#6b9b37',
};
const theme = (color: string): LineDef['theme'] => ({ platform: '#e3e8eb', tile: '#f4f6f7', pillar: '#cbd5db', pillarRound: true, edge: color, lamp: '#f7fbff', sign: '#18334a' });

function routeLines(city: AddedCity, lines: Collection, stationData: Collection): LineDef[] {
  const stationByLine = new Map<string, Feature[]>();
  for (const station of stationData.features) {
    const key = station.properties.ls ?? station.properties.pshort ?? '';
    const list = stationByLine.get(key) ?? [];
    list.push(station);
    stationByLine.set(key, list);
  }

  return lines.features.map((feature, index) => {
    const route = feature.geometry.coordinates as number[][];
    const sourceStations = stationByLine.get(feature.properties.ls ?? feature.properties.short) ?? [];
    const ordered = sourceStations.map(station => {
      const [lon, lat] = station.geometry.coordinates as number[];
      let best = 0, distance = Number.POSITIVE_INFINITY;
      route.forEach(([x, y], pointIndex) => {
        const candidate = (x - lon) ** 2 + (y - lat) ** 2;
        if (candidate < distance) { distance = candidate; best = pointIndex; }
      });
      return { station, best };
    }).sort((a, b) => a.best - b.best);
    const stations: Station[] = ordered.map(({ station }) => {
      const [lon, lat] = station.geometry.coordinates as number[];
      return { zh: station.properties.name, hk: station.properties.name, en: station.properties.en || station.properties.name, transfer: [], ground: false, lat, lon };
    });
    const color = feature.properties.color ? `#${feature.properties.color.replace(/^#/, '')}` : palette[city] ?? '#2d8ab7';
    const id = `${city}-line-${index}` as LineDef['id'];
    return {
      id, city, name: feature.properties.short, badge: feature.properties.short.replace(/[^\dS]/g, ''), color,
      intro: `${DOMESTIC_CITY_NAMES[city] ?? '城市'}地铁线路`,
      span: `${stations[0]?.zh ?? ''} → ${stations.at(-1)?.zh ?? ''} · ${stations.length} 站`,
      trainLower: color, trainBand: '#ffffff', cars: 6, speedScale: 1,
      theme: theme(color), stations, recorded: false,
      shape: route.map(([lon, lat]) => [lat, lon]) as [number, number][],
    } as LineDef;
  }).filter(line => line.stations.length > 1);
}

const cityRoutes: LineDef[] = [
  ...routeLines('bj', beijingLines as unknown as Collection, beijingStations as unknown as Collection),
  ...routeLines('sh', shanghaiLines as unknown as Collection, shanghaiStations as unknown as Collection),
  ...routeLines('fs', foshanLines as unknown as Collection, foshanStations as unknown as Collection),
  ...routeLines('cs', changshaLines as unknown as Collection, changshaStations as unknown as Collection),
  ...routeLines('cd', chengduLines as unknown as Collection, chengduStations as unknown as Collection),
  ...routeLines('hz', hangzhouLines as unknown as Collection, hangzhouStations as unknown as Collection),
  ...routeLines('cq', chongqingLines as unknown as Collection, chongqingStations as unknown as Collection),
  ...routeLines('wh', wuhanLines as unknown as Collection, wuhanStations as unknown as Collection),
  ...routeLines('su', suzhouLines as unknown as Collection, suzhouStations as unknown as Collection),
  ...routeLines('xa', xianLines as unknown as Collection, xianStations as unknown as Collection),
  ...routeLines('nj', nanjingLines as unknown as Collection, nanjingStations as unknown as Collection),
  ...routeLines('zz', zhengzhouLines as unknown as Collection, zhengzhouStations as unknown as Collection),
  ...routeLines('tj', tianjinLines as unknown as Collection, tianjinStations as unknown as Collection),
  ...routeLines('hf', hefeiLines as unknown as Collection, hefeiStations as unknown as Collection),
  ...routeLines('qd', qingdaoLines as unknown as Collection, qingdaoStations as unknown as Collection),
  ...routeLines('dg', dongguanLines as unknown as Collection, dongguanStations as unknown as Collection),
  ...routeLines('nb', ningboLines as unknown as Collection, ningboStations as unknown as Collection),
];

for (const line of cityRoutes) {
  line.stations = line.stations.map(station => ({
    ...station,
    transfer: cityRoutes
      .filter(other => other.city === line.city && other.id !== line.id && other.stations.some(candidate => candidate.zh === station.zh))
      .map(other => Number(other.badge))
      .filter(Number.isFinite)
      .filter((badge, index, all) => all.indexOf(badge) === index),
  }));
}

export const CITY_ROUTES = cityRoutes;
