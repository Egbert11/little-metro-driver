# Metro route data

Route and station GeoJSON files are generated from Amap's public subway map service:

`http://map.amap.com/service/subway?srhdata={city-code}_drw_{city}.json`

City codes: Beijing `1100`, Shanghai `3100`, Foshan `4406`, Changsha `4301`. The files contain station order, Chinese and English names, coordinates, route colors, and line identifiers. Interchange stations can appear once for each line they serve.

The in-game route adapter is in `src/logic/cityRoutes.ts`.
