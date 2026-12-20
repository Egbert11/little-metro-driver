"""Build the checked-in international metro route snapshot."""
import csv
import io
import json
import math
import re
import urllib.request
import zipfile

from unidecode import unidecode

CITYLINES = {
    "cities": "jebekjcluccqocceiptedgqkozzd",
    "systems": "qhywjbvyydeavbdhjxmwujjnbrhd",
    "lines": "otnctkgbjkbzeoldkyvidokyeoan",
    "stations": "jbidyazpowvbwiswtglhdknebmvp",
    "station_lines": "atetlpcsnccpbzphyigybilqowlh",
}

CITY_SYSTEMS = {
    "tok": ("Tokyo", {"Tokyo Metro"}),
    "osa": ("Osaka", {"Osaka Metro"}),
    "sel": ("Seoul", {"Seoul Metropolitan Subway", "Seoul Light Rail Transit", "Incheon Subway"}),
    "hkg": ("Hong Kong", {"MTR", "KCR", "Light Rail (MTR)"}),
    "tpe": ("Taipei", {"Taipei Metro", "New Taipei Metro"}),
    "lon": ("London", {"(TfL) Underground"}),
    "par": ("Paris", {"Métro de Paris"}),
    "tor": ("Toronto", {"Toronto Transit Commission Subway"}),
    "mex": ("Mexico City", {"Sistema de Transporte Colectivo (STC)"}),
    "msc": ("Moscow", {"Moscow Metro"}),
    "ist": ("Istanbul", {"Metro İstanbul", "UAB"}),
    "bkk": ("Bangkok", {"MRT", "BTS Skytrain"}),
    "del": ("New Delhi", {"Delhi Metro", "Noida Metro", "Rapid Metro Gurgaon"}),
    "jkt": ("Jakarta", {"Jakarta MRT", "Greater Jakarta LRT", "Jakarta LRT"}),
}

YEAR = 2026
GTFS_ROUTE_NAMES = {
    "tok": {"三田線": "Mita Line", "大江戸線": "Oedo Line", "新宿線": "Shinjuku Line", "浅草線": "Asakusa Line"},
}

EXCLUDED_LINES = {
    "hkg": {"Hong Kong International Airport Automated People Mover"},
    "nyc": {"T"},
    "tor": {"Line 3 Ontario", "Line 5 Eglinton"},
    "msc": {"Line 13 - Moscow Monorail"},
    "bkk": {"Orange Line"},
    "del": {"10 - Golden", "11 - Golden Line Spur"},
    "jkt": {"Line 2", "Line 4"},
}


def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": "LittleMetroDriver/1.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def clip(name):
    payload = json.loads(download(f"https://data.heroku.com/dataclips/{CITYLINES[name]}.json"))
    return payload["values"]


def romanized(name):
    if re.search(r"[\u2e80-\u9fff\uac00-\ud7af]", name):
        candidates = [part.strip(" ,;()[]") for part in re.split(r"[\u2e80-\u9fff\uac00-\ud7af]+", name)
                      if re.search(r"[A-Za-z]", part)]
        latin_name = max(candidates, key=len) if candidates else ""
    else:
        latin_name = name
    value = unidecode(latin_name or name).strip()
    value = re.sub(r"\s+", " ", value)
    value = value.strip(" ,;()[]")
    return value or unidecode(name).strip() or name


def distance(a, b):
    lat1, lon1 = map(math.radians, a)
    lat2, lon2 = map(math.radians, b)
    dlat, dlon = lat2 - lat1, lon2 - lon1
    h = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def route_order(stations):
    points = [(station["lat"], station["lon"]) for station in stations]
    matrix = [[distance(a, b) for b in points] for a in points]
    anchors = {0, len(points) - 1}
    for axis in (0, 1):
        anchors.add(min(range(len(points)), key=lambda index: points[index][axis]))
        anchors.add(max(range(len(points)), key=lambda index: points[index][axis]))
    while len(anchors) < min(10, len(points)):
        anchors.add(max(range(len(points)), key=lambda index: min(matrix[index][anchor] for anchor in anchors)))
    best = None
    for start in anchors:
        remaining = set(range(len(points)))
        order, current = [start], start
        remaining.remove(start)
        while remaining:
            current = min(remaining, key=lambda index: matrix[current][index])
            order.append(current)
            remaining.remove(current)
        changed = True
        while changed:
            changed = False
            for i in range(1, len(order) - 1):
                for j in range(i + 1, len(order)):
                    old = matrix[order[i - 1]][order[i]]
                    new = matrix[order[i - 1]][order[j]]
                    if j < len(order) - 1:
                        old += matrix[order[j]][order[j + 1]]
                        new += matrix[order[i]][order[j + 1]]
                    if new + 0.01 < old:
                        order[i:j + 1] = reversed(order[i:j + 1])
                        changed = True
        cost = sum(matrix[order[i - 1]][order[i]] for i in range(1, len(order)))
        if best is None or cost < best[0]:
            best = cost, order
    return [stations[index] for index in best[1]]


def from_citylines():
    cities = clip("cities")
    systems = {row[0]: row[2] for row in clip("systems")}
    lines = clip("lines")
    stations = {row[0]: row for row in clip("stations")}
    memberships = clip("station_lines")
    output = []

    for city_code, (city_name, accepted_systems) in CITY_SYSTEMS.items():
        city = next(row for row in cities if row[1] == city_name and row[5] in (
            "United States" if city_code in ("nyc", "was") else
            "England" if city_code == "lon" else
            "South Korea" if city_code == "sel" else
            "United Arab Emirates" if city_code == "dxb" else
            "India" if city_code == "del" else
            "Indonesia" if city_code == "jkt" else
            "Taiwan" if city_code == "tpe" else
            "China" if city_code == "hkg" else
            "Japan" if city_code in ("tok", "osa") else
            "France" if city_code == "par" else
            "Germany" if city_code == "ber" else
            "Canada" if city_code == "tor" else
            "Mexico" if city_code == "mex" else
            "Russia" if city_code == "msc" else
            "Turkey" if city_code == "ist" else
            "Thailand" if city_code == "bkk" else
            "Singapore" if city_code == "sin" else "")
        )
        candidate_lines = [line for line in lines if line[1] == city[0] and systems.get(line[5]) in accepted_systems]
        for line in candidate_lines:
            if line[2] in EXCLUDED_LINES.get(city_code, set()):
                continue
            if city_code == "ist" and not re.match(r"^M\d", line[2]):
                continue
            members = [row for row in memberships if row[2] == line[0]
                       and (row[6] is None or row[6] <= YEAR)
                       and (row[7] is None or row[7] >= YEAR)]
            stops = []
            seen = set()
            for member in members:
                source = stations.get(member[1])
                if not source or source[4] and source[4] > YEAR or source[5] and source[5] <= YEAR:
                    continue
                match = re.search(r"POINT\(([-\d.]+) ([-\d.]+)\)", source[2] or "")
                if not match:
                    continue
                lon, lat = map(float, match.groups())
                name = romanized(source[1])
                if not name and city_code == "lon":
                    known_names = {(-0.16301, 51.52220): "Marylebone", (-0.11277, 51.48189): "Oval"}
                    name = min(known_names, key=lambda point: (point[0] - lon) ** 2 + (point[1] - lat) ** 2)
                    name = known_names[name]
                key = (name.casefold(), round(lat, 5), round(lon, 5))
                if key in seen:
                    continue
                seen.add(key)
                stops.append({"name": name, "lat": lat, "lon": lon})
            if len(stops) < 2:
                continue
            stops = route_order(stops)
            output.append({
                "city": city_code,
                "name": line[2],
                "badge": line[2],
                "color": line[4] if re.fullmatch(r"#[0-9a-fA-F]{6}", line[4] or "") else "#2d8ab7",
                "stations": stops,
            })
    return output


def gtfs_table(archive, filename):
    member = next((name for name in archive.namelist() if name.lower().endswith("/" + filename.lower()) or name.lower() == filename.lower()), None)
    if not member:
        return []
    return list(csv.DictReader(io.TextIOWrapper(archive.open(member), encoding="utf-8-sig")))


def from_gtfs(city, url, accept_route):
    archive = zipfile.ZipFile(io.BytesIO(download(url)))
    routes = gtfs_table(archive, "routes.txt")
    trips = gtfs_table(archive, "trips.txt")
    stop_times = gtfs_table(archive, "stop_times.txt")
    stops = {row["stop_id"]: row for row in gtfs_table(archive, "stops.txt")}
    translations = {}
    for row in gtfs_table(archive, "translations.txt"):
        if row.get("table_name") == "stops" and row.get("field_name") == "stop_name" and row.get("language", "").lower().startswith("en"):
            translations[row.get("record_id", "")] = row.get("translation", "")
    shapes = {}
    for row in gtfs_table(archive, "shapes.txt"):
        shapes.setdefault(row["shape_id"], []).append((int(row["shape_pt_sequence"]), float(row["shape_pt_lat"]), float(row["shape_pt_lon"])))
    trips_by_route = {}
    for trip in trips:
        trips_by_route.setdefault(trip["route_id"], []).append(trip)
    stops_by_trip = {}
    for row in stop_times:
        stops_by_trip.setdefault(row["trip_id"], []).append(row)
    output = []
    for route in routes:
        short = route.get("route_short_name", "").strip()
        accepted_types = ("0", "1", "400") if city == "tor" else ("1", "400")
        if route.get("route_type") not in accepted_types or not accept_route(route, short):
            continue
        candidates = trips_by_route.get(route["route_id"], [])
        trip = max(candidates, key=lambda item: len(stops_by_trip.get(item["trip_id"], [])), default=None)
        if not trip:
            continue
        ordered = sorted(stops_by_trip.get(trip["trip_id"], []), key=lambda item: int(item["stop_sequence"]))
        trip_stops, seen = [], set()
        for item in ordered:
            stop = stops.get(item["stop_id"])
            if not stop:
                continue
            station_id = stop.get("parent_station") or stop["stop_id"]
            stop = stops.get(station_id) or stop
            key = station_id
            if key in seen:
                continue
            seen.add(key)
            try:
                lat, lon = float(stop["stop_lat"]), float(stop["stop_lon"])
            except (ValueError, KeyError):
                continue
            name = translations.get(station_id) or translations.get(item["stop_id"]) or stop["stop_name"]
            trip_stops.append({"name": romanized(name), "lat": lat, "lon": lon})
        if len(trip_stops) < 2:
            continue
        route_name = short or route.get("route_long_name", "").strip()
        route_name = GTFS_ROUTE_NAMES.get(city, {}).get(route_name, romanized(route_name))
        shape = sorted(shapes.get(trip.get("shape_id", ""), []))
        color = route.get("route_color") or "2d8ab7"
        badge = short.replace("METRÔ ", "")
        if city == "sao":
            code = re.search(r"\d+[A-Z]?", short)
            badge = code.group(0) if code else badge
        output.append({"city": city, "name": route_name, "badge": badge,
                       "color": "#" + color, "stations": trip_stops,
                       "shape": [[lat, lon] for _, lat, lon in shape]})
    return output


def from_sao_paulo():
    return from_gtfs("sao", "https://files.mobilitydatabase.org/mdb-8/latest.zip",
                     lambda route, short: short.startswith("METRÔ"))


def from_official_gtfs():
    feeds = [
        ("tok", "https://files.mobilitydatabase.org/mdb-3176/latest.zip", lambda route, short: True),
        ("sin", "https://files.mobilitydatabase.org/mdb-1076/latest.zip", lambda route, short: True),
        ("nyc", "https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip", lambda route, short: True),
        ("was", "https://files.mobilitydatabase.org/mdb-1847/latest.zip", lambda route, short: True),
        ("tor", "https://files.mobilitydatabase.org/mdb-732/latest.zip", lambda route, short: short in {"5", "6"} or any(name in route.get("route_long_name", "").lower() for name in ("eglinton", "finch"))),
        ("dxb", "https://files.mobilitydatabase.org/mdb-904/latest.zip", lambda route, short: short in {"MRed", "MGrn"}),
    ]
    return [line for city, url, predicate in feeds for line in from_gtfs(city, url, predicate)]


def npm_json(package, filename):
    metadata = json.loads(download(f"https://registry.npmjs.org/{package}/latest"))
    import tarfile
    payload = download(metadata["dist"]["tarball"])
    with tarfile.open(fileobj=io.BytesIO(payload), mode="r:gz") as bundle:
        member = bundle.extractfile(f"package/{filename}")
        if not member:
            raise RuntimeError(f"{package} is missing {filename}")
        return json.load(member)


def from_berlin_vbb():
    lines = npm_json("vbb-lines", "data.json")
    stations = {row[0]: row for row in npm_json("vbb-stations", "data.json")}
    colors = {
        "U1": "#7bbd45", "U2": "#c52c39", "U3": "#008b6a", "U4": "#f6ce13",
        "U5": "#795548", "U6": "#8a1b87", "U7": "#3d9fc4", "U8": "#183b73", "U9": "#f39a1e",
    }
    output = []
    for line in lines:
        if line.get("product") != "subway" or not re.fullmatch(r"U[1-9]", line.get("name", "")):
            continue
        variants = line.get("variants", [])
        variant = max(variants, key=lambda value: len(value.get("stops", [])), default=None)
        if not variant:
            continue
        route_stations, seen = [], set()
        for stop_id in variant["stops"]:
            station_key = stop_id.split("::", 1)[0]
            station = stations.get(stop_id) or stations.get(station_key)
            if not station or station_key in seen:
                continue
            seen.add(station_key)
            station_name = romanized(station[1])
            station_name = re.sub(r"^(?:S\+U|U|S)\s+", "", station_name)
            route_stations.append({"name": station_name, "lat": station[3], "lon": station[4]})
        if len(route_stations) < 3:
            continue
        output.append({"city": "ber", "name": line["name"], "badge": line["name"],
                       "color": colors.get(line["name"], "#2d8ab7"), "stations": route_stations})
    u4_names = ["Nollendorfplatz", "Viktoria-Luise-Platz", "Bayerischer Platz", "Rathaus Schöneberg", "Innsbrucker Platz"]
    u4_stations = []
    for name in u4_names:
        station = next(row for row in stations.values() if "::" not in row[0] and name.casefold() in row[1].casefold())
        u4_stations.append({"name": name, "lat": station[3], "lon": station[4]})
    output.append({"city": "ber", "name": "U4", "badge": "U4", "color": colors["U4"], "stations": u4_stations})
    return output


def main():
    routes = from_citylines() + from_sao_paulo() + from_official_gtfs() + from_berlin_vbb()
    routes.sort(key=lambda row: (row["city"], row["name"].casefold()))
    for index, route in enumerate(routes):
        route["id"] = f'{route["city"]}-line-{index}'
    destination = "src/logic/data/international-routes.json"
    with open(destination, "w", encoding="utf-8") as file:
        json.dump(routes, file, ensure_ascii=False, separators=(",", ":"))
    print(f"Wrote {len(routes)} routes ({sum(len(route['stations']) for route in routes)} station entries) to {destination}")
    for city in sorted({route["city"] for route in routes}):
        selected = [route for route in routes if route["city"] == city]
        print(city, len(selected), "routes", sum(len(route["stations"]) for route in selected), "stops")


if __name__ == "__main__":
    main()
