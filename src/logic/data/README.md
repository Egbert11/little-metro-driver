# Beijing and Shanghai metro data

The route and station GeoJSON files in this directory were generated from Amap's public subway map service:

`http://map.amap.com/service/subway?srhdata={city-code}_drw_{city}.json`

Beijing uses city code `1100`; Shanghai uses `3100`. The files contain station order, Chinese and English names, coordinates, route colors, and line identifiers. Stations may appear more than once when they serve multiple lines.

The in-game route adapter is in `src/logic/cityRoutes.ts`.
