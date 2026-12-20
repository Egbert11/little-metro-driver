import type { LineDef, Station, City } from './lines';
import beijingLines from './data/beijing-line.json';
import beijingStations from './data/beijing-station.json';
import shanghaiLines from './data/shanghai-line.json';
import shanghaiStations from './data/shanghai-station.json';
import foshanLines from './data/foshan-line.json';
import foshanStations from './data/foshan-station.json';
import changshaLines from './data/changsha-line.json';
import changshaStations from './data/changsha-station.json';

type Feature = {
  geometry: { type: string; coordinates: number[] | number[][] };
  properties: { short: string; color: string; ls?: string; pshort?: string; name: string; en?: string };
};
type Collection = { features: Feature[] };
type AddedCity = 'bj' | 'sh' | 'fs' | 'cs';
const palette: Record<City, string> = { gz: '#f3c623', sz: '#00b140', bj: '#c52b35', sh: '#e3002a', fs: '#007a53', cs: '#005bac' };
const CITY_LABELS: Record<AddedCity, string> = { bj: '北京', sh: '上海', fs: '佛山', cs: '长沙' };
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
    const color = feature.properties.color ? `#${feature.properties.color.replace(/^#/, '')}` : palette[city];
    const id = `${city}-line-${index}` as LineDef['id'];
    return {
      id, city, name: feature.properties.short, badge: feature.properties.short.replace(/[^\dS]/g, ''), color,
      intro: `${CITY_LABELS[city]}地铁线路`,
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
