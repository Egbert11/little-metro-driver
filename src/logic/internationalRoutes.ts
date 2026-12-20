import routeData from './data/international-routes.json';
import type { City, LineDef, Station } from './lines';

type RouteData = {
  id: string;
  city: City;
  name: string;
  badge: string;
  color: string;
  stations: { name: string; lat: number; lon: number }[];
  shape?: [number, number][];
};

const theme = (color: string): LineDef['theme'] => ({
  platform: '#e3e8eb', tile: '#f4f6f7', pillar: '#cbd5db', pillarRound: true,
  edge: color, lamp: '#f7fbff', sign: '#18334a',
});

function badgeFor(name: string): string {
  const inlineCode = /(?:METRO|METRÔ)\s*([A-Z]?\d+[A-Z]?)/i.exec(name)?.[1];
  if (inlineCode) return inlineCode.toUpperCase();
  const code = /^(?:line\s*)?([A-Z]?\d+[A-Z]?|[A-Z]{1,3})\b/i.exec(name)?.[1];
  return code ?? name.replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase();
}

export const INTERNATIONAL_ROUTES: LineDef[] = (routeData as RouteData[]).map(route => {
  const stations: Station[] = route.stations.map(station => ({
    zh: station.name,
    hk: station.name,
    en: station.name,
    transfer: [],
    ground: false,
    lat: station.lat,
    lon: station.lon,
  }));
  const color = /^#[0-9a-f]{6}$/i.test(route.color) ? route.color : '#2d8ab7';
  const id = route.id as LineDef['id'];
  return {
    id,
    city: route.city,
    name: route.name,
    badge: badgeFor(route.name) || route.badge.slice(0, 3).toUpperCase(),
    color,
    intro: route.city === 'hkg' ? `香港地铁${route.name}`
      : route.city === 'tpe' ? `台北捷运${route.name}`
        : `${route.name} metro service`,
    span: `${stations[0]?.en ?? ''} → ${stations.at(-1)?.en ?? ''} · ${stations.length} stations`,
    trainLower: color,
    trainBand: '#ffffff',
    cars: 6,
    speedScale: 1,
    theme: theme(color),
    stations,
    recorded: false,
    shape: route.shape?.length ? route.shape : stations.map(station => [station.lat, station.lon]),
  };
});
