"""Official data (data.gov.sg) -> docs/data/spots.json and zones.json. Needs: pip install shapely pyproj
usage: fetch_official.py [folder with already downloaded <dataset id>.geojson files]"""
import sys, os, csv, io, json, math, re, urllib.request, shapely
from pyproj import Transformer
from shapely.geometry import shape, mapping
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(ROOT, 'docs', 'data')
DSA, NSZ, PARKS = 'd_d0fa8f07ef80ab23feaa3b870323bf27', 'd_491641889c8add4c7835721bd72aa84a', 'd_3c8343c1efaeb05d4d1dbcdd0f599077'

CARPARKS = 'd_23f946fa557947f93a8043bbef41dd09'
def get_csv(i):
    if len(sys.argv) > 1: return list(csv.DictReader(open(f'{sys.argv[1]}/{i}.csv')))
    url = json.load(urllib.request.urlopen(f'https://api-open.data.gov.sg/v1/public/api/datasets/{i}/poll-download'))['data']['url']
    return list(csv.DictReader(io.TextIOWrapper(urllib.request.urlopen(url), 'utf-8')))
def get(i):
    if len(sys.argv) > 1: return json.load(open(f'{sys.argv[1]}/{i}.geojson'))['features']
    url = json.load(urllib.request.urlopen(f'https://api-open.data.gov.sg/v1/public/api/datasets/{i}/poll-download'))['data']['url']
    return json.load(urllib.request.urlopen(url))['features']

KO = {'Side of building': '건물 옆', 'Back of building': '건물 뒤', 'Front of building': '건물 앞', 'Along Kramat Lane': 'Kramat Lane 길가', 'Behind Lucky Plaza': 'Lucky Plaza 뒤',
      'Tower A Level 7 open carpark': '타워 A 7층 야외 주차장', 'Tower B Level 7 open carpark': '타워 B 7층 야외 주차장', 'Open space behind Somerset MRT exit A': 'Somerset MRT 역 A출구 뒤 공터',
      'Terrace Wing level 1': '테라스 윙 1층', 'Beside squash complex': '스쿼시장 옆'}
NAMES = {'BEHIND SOMERSET EXIT A': 'Somerset MRT Exit A', 'JEN SINGAPORE TANGLIN': 'JEN Singapore Tanglin', 'VOCO ORCHARD SINGAPORE': 'voco Orchard Singapore', 'ST. REGIS SINGAPORE': 'St. Regis Singapore'}
title = lambda s: NAMES.get(s) or re.sub(r'\b(And|The)\b(?!^)', lambda m: m[0].lower() if m.start() else m[0], s.title())
def metres(a, b): return math.hypot((a['lng'] - b['lng']) * math.cos(math.radians(1.3)), a['lat'] - b['lat']) * 111320

raw = get(DSA); spots = []
for f in raw:
    p, (lng, lat) = f['properties'], f['geometry']['coordinates'][:2]
    d = (p['DESCRIPTION'] or '').strip()
    if d not in KO: print('no Korean text for:', d)
    spots.append({'id': 'd-' + p['INC_CRC'], 'kind': 'official', 'name': title(p['BUILDING_N'].strip()), 'ko': KO.get(d, d), 'en': d, 'lat': round(lat, 6), 'lng': round(lng, 6), 'photo': p['PHOTOURL'] or ''})
def zone(k, i, tol):
    out = []
    for f in get(i):
        g = shapely.set_precision(shapely.make_valid(shape(f['geometry'])).simplify(tol), 1e-6)
        for p in getattr(g, 'geoms', [g]):
            if p.geom_type == 'Polygon' and not p.is_empty: out.append({'type': 'Feature', 'properties': {'k': k}, 'geometry': mapping(p)})
    return out
zs = zone('orchard', NSZ, 3e-6) + zone('park', PARKS, 2e-5)
rnd = lambda c: [rnd(x) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], 6), round(c[1], 6)]
for z in zs: z['geometry'] = {'type': 'Polygon', 'coordinates': rnd(z['geometry']['coordinates'])}
with open(f'{OUT}/zones.json', 'w') as fh: fh.write('{"type":"FeatureCollection","features":[\n' + ',\n'.join(json.dumps(z, separators=(',', ':')) for z in zs) + '\n]}')

ch = json.load(open(os.path.join(ROOT, 'scripts', 'changi.json')))
for t in ch['terminals']:
    items = [{'ko': k, 'en': e, 'a': a} for a in ('public', 'transit') for k, e in t[a]]
    spots.append({'id': t['id'], 'kind': 'official', 'name': t['name'], 'lat': t['lat'], 'lng': t['lng'], 'ko': f'공항 지정 흡연구역 {len(items)}곳', 'en': f'{len(items)} designated smoking areas', 'items': items, 'url': ch['url']})
ar = json.load(open(os.path.join(ROOT, 'scripts', 'areas.json'))); count = {}
# These lists describe places in words. The pins are put at the landmark they name, so the app marks them as approximate.
for g in ar['groups']:
    count[g['id']] = len(g['areas'])
    for i, (n, ko, en, lat, lng) in enumerate(g['areas'], 1): spots.append({'id': f"{g['id']}-{i}", 'kind': 'official', 'approx': 1, 'name': f"{g['place']}: {n}", 'ko': ko, 'en': en, 'lat': lat, 'lng': lng, 'url': g['url']})
count['parks'] = sum(p[1] for p in ar['parks']['list'])
for n, c, lat, lng in ar['parks']['list']:
    spots.append({'id': 'p-' + re.sub(r'\W+', '-', n.lower()), 'kind': 'official', 'approx': 2, 'name': n, 'ko': f'공원 지정 흡연구역 {c}곳', 'en': f"{c} designated smoking area{'s' * (c > 1)} in the park", 'lat': lat, 'lng': lng, 'url': ar['parks']['url']})
orchard = shapely.union_all([shape(z['geometry']) for z in zs if z['properties']['k'] == 'orchard'])
for r in json.load(open(os.path.join(ROOT, 'scripts', 'reported.json'))):
    if min(metres(r, s) for s in spots) > 60: spots.append({**r, 'kind': 'reported'})
# OpenStreetMap: not in the Orchard Road zone (only NEA's own list counts there) and not at the airport terminals (listed above).
near = json.load(open(f'{OUT}/places.json')); sure = [p for p in near if p[1] in ('mrt', 'mall', 'spot')]
for r in json.load(open(os.path.join(ROOT, 'scripts', 'osm_smoking.json'))):
    if orchard.contains(shapely.Point(r['lng'], r['lat'])) or min(metres(r, s) for s in spots if s['kind'] == 'official' and not s.get('approx')) < 60: continue
    if any(metres(r, s) < 600 for s in spots if s['id'].startswith('a-t')): continue
    by = min(sure, key=lambda p: metres(r, {'lat': p[2], 'lng': p[3]}))[0]
    ko, en = {'eat': ('흡연석이 있다고 등록된 식당', 'Eatery listed with a smoking corner'), 'hotel': ('흡연구역이 있다고 등록된 호텔', 'Hotel listed with a smoking area'), 'area': ('지도 사용자가 등록한 흡연구역', 'Smoking area added by map users')}[r['t']]
    spots.append({'id': r['id'], 'kind': 'reported', 'osm': r['t'], 'y': r['y'], 'name': r['name'] or f'Near {by}', 'ko': ko, 'en': en, 'lat': r['lat'], 'lng': r['lng']})
# NEA lists surface car parks and the uncovered top deck of multi-storey car parks, outside the Orchard Road zone, as places where smoking is allowed.
ban = shapely.union_all([shape(z['geometry']) for z in zs]); shapely.prepare(ban)
tf = Transformer.from_crs(3414, 4326, always_xy=True); seen = set(); skipped = 0
for r in get_csv(CARPARKS):
    t = {'MULTI-STOREY CAR PARK': 'roof', 'SURFACE CAR PARK': 'ground', 'SURFACE/MULTI-STOREY CAR PARK': 'both'}.get(r['car_park_type'])
    if not t: continue
    lng, lat = tf.transform(float(r['x_coord']), float(r['y_coord']))
    if not (103.6 < lng < 104.1 and 1.2 < lat < 1.48) or ban.contains(shapely.Point(lng, lat)): skipped += 1; continue
    name = re.sub(r'(\d)(St|Nd|Rd|Th)\b', lambda m: m[1] + m[2].lower(), re.sub(r'\s+', ' ', r['address']).strip().title())
    spots.append({'id': 'c-' + r['car_park_no'], 'kind': 'open', 't': t, 'name': name, 'lat': round(lat, 5), 'lng': round(lng, 5)})
u = max(f['properties']['FMEL_UPD_D'] for f in raw)
with open(f'{OUT}/spots.json', 'w') as fh: fh.write(json.dumps({'updated': f'{u[:4]}-{u[4:6]}-{u[6:8]}', 'dsa': len(raw), 'airport': sum(len(s.get('items', [])) for s in spots), **count})[:-1] + ', "spots": [\n' + ',\n'.join(json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in spots) + '\n]}')
print('car parks', sum(s['kind'] == 'open' for s in spots), 'skipped in zones', skipped)
print('spots', len(spots), 'official', len(raw), 'zones', len(zs), os.path.getsize(f'{OUT}/zones.json') // 1024, 'KB')
