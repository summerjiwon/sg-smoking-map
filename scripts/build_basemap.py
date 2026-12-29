"""Overture parquet (scripts/pull_overture.py) -> docs/data/*.json
usage: build_basemap.py <parquet dir> <docs/data dir>
Writes base.json, minor.json, places.json, bans.json, tiles/ (buildings, paths, covered walkways, bus stops, shops in 0.03 degree squares)
and adds public surface car parks from OpenStreetMap to spots.json. Run fetch_official.py first."""
import sys, os, re, json, math, shutil, collections, shapely
from shapely import STRtree
from shapely.geometry import box, mapping
from shapely.ops import linemerge, unary_union, substring
import pyarrow.parquet as pq
SRC, OUT = sys.argv[1:3]
VIEW = box(103.59, 1.15, 104.10, 1.48)
rd = lambda n, c: pq.read_table(f'{SRC}/{n}.parquet', columns=c).to_pylist()
G = lambda r: shapely.make_valid(shapely.from_wkb(r['geometry']))
nm = lambda r: ((dict((r['names'] or {}).get('common') or []).get('en')) or (r['names'] or {}).get('primary')) if r.get('names') else None

def fix(g, tol):
    g = shapely.set_precision(g.simplify(tol), 1e-5)
    return None if g.is_empty else g
def polys(g):
    ps = [p for p in getattr(g, 'geoms', [g]) if p.geom_type in ('Polygon', 'MultiPolygon')]
    return unary_union(ps) if ps else None
def rnd(c): return [rnd(x) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], 5), round(c[1], 5)]
def feat(g, **p):
    m = mapping(g); return {'type': 'Feature', 'properties': {k: v for k, v in p.items() if v}, 'geometry': {'type': m['type'], 'coordinates': rnd(m['coordinates'])}}
def save(name, fs):
    path = f'{OUT}/{name}.json'
    with open(path, 'w') as f: f.write('{"type":"FeatureCollection","features":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in fs) + '\n]}')
    print(name, len(fs), os.path.getsize(path) // 1024, 'KB')

div = rd('divarea', ['geometry', 'subtype', 'class', 'country'])
sg = unary_union([G(r) for r in div if r['country'] == 'SG' and r['subtype'] == 'country' and r['class'] == 'land'])
oth = unary_union([G(r).intersection(box(102.9, .7, 104.8, 2.0)) for r in div if r['country'] != 'SG' and r['subtype'] in ('country', 'region') and r['class'] == 'land'])
shapely.prepare(sg); near_sg = sg.buffer(0.003); shapely.prepare(near_sg)

base = [feat(fix(sg, 3e-5), k='land')]
if not oth.is_empty and polys(oth): base.append(feat(fix(polys(oth), 2e-4), k='other'))
def area_layer(n, classes, k, minarea, tol):
    gs = [polys(G(r)) for r in rd(n, ['geometry', 'class']) if r['class'] in classes]
    gs = [g for g in gs if g is not None and g.area > minarea and sg.intersects(g)]
    u = polys(unary_union(gs).intersection(sg)); base.append(feat(fix(u, tol), k=k))
area_layer('landuse', {'park', 'garden', 'nature_reserve', 'recreation_ground', 'golf_course', 'protected'}, 'park', 2e-7, 4e-5)
area_layer('land', {'forest', 'wood', 'scrub', 'wetland', 'grassland'}, 'wood', 1e-6, 8e-5)
area_layer('water', {'river', 'lake', 'reservoir', 'pond', 'water', 'canal', 'lagoon', 'basin'}, 'water', 1e-7, 3e-5)

groups = collections.defaultdict(list); paths = []; cover = []
MAJ = {'motorway': 1, 'trunk': 2, 'primary': 3, 'secondary': 4, 'tertiary': 5}
MIN = {'residential', 'unclassified', 'living_street', 'pedestrian'}
for r in rd('segment', ['geometry', 'subtype', 'class', 'names', 'road_flags']):
    c = r['class']; g = shapely.from_wkb(r['geometry'])
    if not near_sg.intersects(g): continue
    if r['subtype'] == 'rail' and c in ('subway', 'light_rail', 'monorail'): groups['rail', 0, None].append(g)
    elif c in MAJ: groups['road', MAJ[c], nm(r)].append(g)
    elif c in MIN: groups['minor', 6, nm(r)].append(g)
    elif c in ('service', 'footway', 'steps', 'path', 'cycleway'):
        fl = r['road_flags'] or []
        if any(v in ('is_under_construction', 'is_abandoned') for f in fl for v in f['values']): continue
        paths.append((c, g))
        # covered linkways, overhead bridges and underpasses: no smoking
        if c in ('footway', 'steps'):
            for f in fl:
                if {'is_covered', 'is_bridge', 'is_tunnel', 'is_indoor'} & set(f['values']): cover.append(substring(g, *f['between'], normalized=True) if f.get('between') else g)
minor = []
for (k, c, n), gs in groups.items():
    u = unary_union(gs); u = linemerge(u) if u.geom_type == 'MultiLineString' else u
    g = fix(u, 3e-5)
    if g is not None: (minor if k == 'minor' else base).append(feat(g, k=k, c=c, n=n))

places, seen = [], set()
for r in rd('infra', ['names', 'class', 'source_tags', 'geometry']):
    if r['class'] not in ('subway_station', 'railway_station') or not nm(r): continue
    t = dict(r['source_tags'] or []); n = nm(r).replace(' MRT station', '').replace(' MRT Station', '')
    refs = [x for x in t.get('ref', '').replace(',', ';').split(';') if x.strip()]
    # Jurong Region and Cross Island line stations are not open yet
    if t.get('station') != 'subway' or 'construction' in t or not refs or all(x.strip()[:1] == 'J' or x.strip()[:2] == 'CR' for x in refs) or n in seen: continue
    p = G(r).centroid
    if not sg.contains(p): continue
    seen.add(n); base.append(feat(p, k='mrt', n=n)); places.append([n, 'mrt', round(p.y, 5), round(p.x, 5)])
CAT = {'shopping_mall': 'mall', 'hotel': 'hotel'}
pk = []
for r in rd('place', ['names', 'basic_category', 'confidence', 'geometry']):
    k = CAT.get(r['basic_category']); n = nm(r)
    if not k or not n or (r['confidence'] or 0) < 0.93 or len(n) > 48: continue
    p = shapely.from_wkb(r['geometry'])
    if sg.contains(p): pk.append((n, k, p))
for n, k, p in sorted(pk, key=lambda x: x[0]):
    key = n.lower().replace('hotel', '').replace('singapore', '').strip(' ,')
    if key in seen: continue
    seen.add(key); places.append([n, k, round(p.y, 5), round(p.x, 5)])
for r in rd('divarea', ['geometry', 'subtype', 'class', 'country', 'names']):
    if r['country'] == 'SG' and r['subtype'] == 'county': p = G(r).representative_point(); base.append(feat(p, k='area', n=nm(r))); places += [] if nm(r) in seen else [[nm(r), 'area', round(p.y, 5), round(p.x, 5)]]
save('base', base); save('minor', minor)
# Korean names for the places visitors look for most
ALIAS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'korean_names.json')))
raw = [(nm(r), shapely.from_wkb(r['geometry']), r['confidence'] or 0) for r in rd('place', ['names', 'confidence', 'geometry']) if r.get('names')]
idx = {}
for n, p, c in raw:
    if near_sg.contains(p) and c > idx.get(n, (None, 0))[1]: idx[n] = (p, c)
for n, k, la, ln in places: idx[n] = (shapely.Point(ln, la), 1)
by = {p[0]: p for p in places}
for en, ko in ALIAS.items():
    if en not in idx: print('no place for', en); continue
    if en in by: by[en].append(ko)
    else: p = idx[en][0]; places.append([en, 'spot', round(p.y, 5), round(p.x, 5), ko])
# A place's point is often on the street or at a bus stop. Move it into its own building, so the app can colour that building.
# The building must carry the same name, hold the point, or be the nameless one right beside it. Otherwise the point stays.
blds = []
for r in rd('building', ['geometry', 'names']):
    g = shapely.from_wkb(r['geometry'])
    if sg.intersects(g): blds.append((max(getattr(g, 'geoms', [g]), key=lambda q: q.area), nm(r)))
bt = STRtree([g for g, _ in blds]); plain = lambda s: re.sub(r'singapore|hotel|[^a-z0-9]', '', (s or '').lower()); moved = collections.Counter()
for p in places:
    if p[1] not in ('hotel', 'mall', 'spot'): continue
    pt, me = shapely.Point(p[3], p[2]), plain(p[0]); near = sorted((blds[i][0].distance(pt), i) for i in bt.query(pt.buffer(.0023), 'intersects'))
    size = lambda i: blds[i][0].area * 1.236e10
    exact = [i for d, i in near if len(me) > 3 and plain(blds[i][1]) == me]; part = [i for d, i in near if d < .001 and len(plain(blds[i][1])) > 5 and (plain(blds[i][1]) in me or me in plain(blds[i][1]))]
    # the largest one, as sheds and entrances often carry the name too
    same = sorted([i for i in exact if size(i) > 300] or part or exact, key=size, reverse=True)
    hit = same or [i for d, i in near if d == 0] or [i for d, i in near[:1] if d < .00025 and not blds[i][1]]
    moved['name' if same else 'inside' if hit else 'left'] += 1
    if hit: q = blds[hit[0]][0].representative_point(); p[2:4] = [round(q.y, 5), round(q.x, 5)]
print('places moved into their building', dict(moved))
with open(f'{OUT}/places.json', 'w') as f: f.write('[\n' + ',\n'.join(json.dumps(p, ensure_ascii=False) for p in places) + '\n]')
print('places', collections.Counter(p[1] for p in places))


# ---- more places where smoking is banned, from OpenStreetMap ----
off = json.load(open(f'{OUT}/zones.json'))['features']
nparks = unary_union([shapely.geometry.shape(z['geometry']) for z in off if z['properties']['k'] == 'park']); orchard = unary_union([shapely.geometry.shape(z['geometry']) for z in off if z['properties']['k'] == 'orchard'])
shapely.prepare(nparks)
KIND = {'school': 'school', 'college': 'school', 'university': 'school', 'kindergarten': 'school', 'education': 'school', 'hospital': 'hospital', 'stadium': 'sport', 'playground': 'play', 'park': 'park', 'dog_park': 'park', 'nature_reserve': 'park', 'reservoir': 'water'}
bans = []
for n in ('landuse', 'water'):
    for r in rd(n, ['geometry', 'class', 'names']):
        k = KIND.get(r['class']); g = polys(G(r)) if k else None
        if g is None or g.is_empty or not sg.intersects(g) or (k == 'park' and nparks.intersection(g).area > .9 * g.area): continue
        g = fix(g, 2e-5)
        if g is not None and polys(g) is not None: bans.append(feat(polys(g), k=k, n=nm(r)))
# Petrol stations: 30 m around each. Not in NEA's list, but nobody should light up there.
# "Petrol stations" exactly on an HDB car park are its electric car chargers.
fuel, hdb = [], shapely.MultiPoint([(s['lng'], s['lat']) for s in json.load(open(f'{OUT}/spots.json'))['spots'] if s['kind'] == 'open'])
for r in rd('place', ['names', 'basic_category', 'confidence', 'geometry']):
    n = nm(r) or ''; p = shapely.from_wkb(r['geometry'])
    if re.match(r'(shell|esso|caltex|spc|sinopec|cnergy|smart energy)\b', n, re.I) and (r['confidence'] or 0) >= .75 and (r['basic_category'] in ('gas_station', 'fueling_station') or n == 'SPC') and sg.contains(p) and p.distance(hdb) > .0001 and all(p.distance(q) > .0005 for q, _ in fuel): fuel.append((p, n))
bans += [feat(p.buffer(.00027, quad_segs=4), k='fuel', n=n) for p, n in fuel]
save('bans', bans)
print(collections.Counter(b['properties']['k'] for b in bans))

# ---- public surface car parks that are not in the HDB list ----
doc = json.load(open(f'{OUT}/spots.json')); spots = [s for s in doc['spots'] if not s['id'].startswith('o-')]
banned = unary_union([nparks, orchard] + [shapely.make_valid(shapely.geometry.shape(b['geometry'])) for b in bans]); shapely.prepare(banned)
have = [s for s in spots if s['kind'] == 'open']; tree = STRtree([shapely.Point(s['lng'], s['lat']) for s in have])
rn = [(shapely.from_wkb(r['geometry']), nm(r)) for r in rd('segment', ['geometry', 'subtype', 'class', 'names']) if r['subtype'] == 'road' and nm(r)]; rt = STRtree([g for g, _ in rn])
add = []
for r in rd('infra', ['id', 'names', 'class', 'source_tags', 'geometry']):
    t = dict(r['source_tags'] or [])
    if r['class'] != 'parking' or t.get('parking') != 'surface' or t.get('access') not in ('yes', 'permissive') or t.get('covered') == 'yes': continue
    p = G(r).representative_point()
    if not sg.contains(p) or banned.contains(p) or tree.query(p.buffer(.0007), 'intersects').size: continue
    add.append({'id': 'o-' + r['id'][:12], 'kind': 'open', 't': 'ground', 'src': 'osm', 'name': nm(r) or rn[rt.nearest(p)][1], 'lat': round(p.y, 5), 'lng': round(p.x, 5)})
spots = [s for s in spots if s['kind'] != 'open' or not banned.contains(shapely.Point(s['lng'], s['lat']))]
print('HDB car parks', sum(s['kind'] == 'open' for s in spots), '+ OSM', len(add)); spots += add
head = {k: v for k, v in doc.items() if k != 'spots'}
with open(f'{OUT}/spots.json', 'w') as f: f.write(json.dumps(head)[:-1] + ', "spots": [\n' + ',\n'.join(json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in spots) + '\n]}')

# ---- detail squares ----
# Compact: coordinates are whole 1e-5 degree steps from the square's corner, the first point absolute and the rest as differences.
# {"b": [[name or 0, outer ring, holes...]], "s": service roads, "p": paths, "c": covered walkways and bridges, "t": bus stops [x, y, ...],
#  "m": convenience stores and supermarkets [[chain, x, y]]}
S, X0, Y0 = .03, 103.59, 1.15
cell = lambda x, y: (math.floor((x - X0) / S), math.floor((y - Y0) / S)); cells = collections.defaultdict(lambda: {k: [] for k in 'bspctm'})
def enc(cs, k):
    ox, oy, out, px, py = round((X0 + k[0] * S) * 1e5), round((Y0 + k[1] * S) * 1e5), [], 0, 0
    for c in cs:
        x, y = round(c[0] * 1e5) - ox, round(c[1] * 1e5) - oy
        if out and (x, y) == (px, py): continue
        out += [x - px, y - py]; px, py = x, y
    return out
for r in rd('building', ['geometry', 'names']):
    g = shapely.from_wkb(r['geometry'])
    if not sg.intersects(g): continue
    g2 = polys(shapely.make_valid(g)).simplify(1.2e-5); k = cell(g.centroid.x, g.centroid.y)
    for q in getattr(g2, 'geoms', [g2]):
        if q.area < 2e-9: continue
        cells[k]['b'].append([nm(r) or 0] + [e for e in (enc(ring.coords, k) for ring in [q.exterior, *q.interiors]) if len(e) >= 8])
def lines(gs, key):
    by = collections.defaultdict(list)
    for g in gs:
        a, b = cell(*g.bounds[:2]), cell(*g.bounds[2:])
        for x in range(a[0], b[0] + 1):
            for y in range(a[1], b[1] + 1): by[x, y].append(g if a == b else g.intersection(box(X0 + x * S, Y0 + y * S, X0 + (x + 1) * S, Y0 + (y + 1) * S)))
    for k, v in by.items():
        v = [q for g in v for q in getattr(g, 'geoms', [g]) if q.geom_type == 'LineString' and not q.is_empty]
        if not v: continue
        u = unary_union(v); u = (linemerge(u) if u.geom_type == 'MultiLineString' else u).simplify(1.5e-5)
        cells[k][key] += [e for e in (enc(q.coords, k) for q in getattr(u, 'geoms', [u])) if len(e) >= 4]
lines([g for c, g in paths if c == 'service'], 's'); lines([g for c, g in paths if c != 'service'], 'p'); lines(cover, 'c')
for r in rd('infra', ['class', 'geometry']):
    if r['class'] == 'bus_stop':
        p = G(r).centroid; k = cell(p.x, p.y)
        if sg.contains(p): cells[k]['t'] += [round((p.x - X0 - k[0] * S) * 1e5), round((p.y - Y0 - k[1] * S) * 1e5)]
# Shops: big chains only. The data still lists many restaurants and single shops that closed years ago.
CHAINS = {'7-Eleven': r'(7[- ]?eleven|7-11|seven-eleven)\b', 'Cheers': r'cheers$', 'Choices': r'choices\b', 'FairPrice': r'(ntuc )?fair ?price\b(?! (hub|travel))', 'CS Fresh': r'cs fresh\b', 'Cold Storage': r'cold storage\b',
          'Giant': r'giant( super| express| hyper| singapore| -|$)', 'Sheng Siong': r'sheng ?siong\b', 'Prime Supermarket': r'prime super', 'Don Don Donki': r'don don donki\b'}
found, shops = [], []
for r in rd('place', ['names', 'basic_category', 'confidence', 'geometry', 'operating_status', 'sources', 'addresses']):
    n = (r['names'] or {}).get('primary') or ''; c = next((c for c, x in CHAINS.items() if re.match(x, n, re.I)), None)
    if not c or (r['confidence'] or 0) < .75 or r['operating_status'] not in (None, 'open') or r['basic_category'] not in ('convenience_store', 'food_and_beverage_store', 'shopping', 'discount_store', 'department_store'): continue
    if 'jcube' in f"{n} {r['addresses']}".lower(): continue  # this mall closed in 2023
    p = shapely.from_wkb(r['geometry'])
    if sg.contains(p): found.append((r['sources'][0]['dataset'] != 'AllThePlaces', -r['confidence'], c, p.x, p.y))
# The same shop is often listed twice: keep the one from the chain's own store list, then the most certain one.
for _, _, c, x, y in sorted(found):
    near = .0004 if c in ('7-Eleven', 'Cheers', 'Choices') else .001
    if any(c == d and math.hypot(x - u, y - v) < near for d, u, v in shops): continue
    shops.append((c, x, y)); k = cell(x, y); cells[k]['m'].append([c, round((x - X0 - k[0] * S) * 1e5), round((y - Y0 - k[1] * S) * 1e5)])
print('shops', len(found), '->', len(shops), collections.Counter(s[0] for s in shops))
shutil.rmtree(f'{OUT}/tiles', ignore_errors=True); os.makedirs(f'{OUT}/tiles'); tot = []
for (x, y), c in cells.items():
    path = f'{OUT}/tiles/{x}_{y}.json'
    with open(path, 'w') as f: f.write('{' + ',\n'.join(f'"{k}":' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in c.items()) + '}')
    tot.append(os.path.getsize(path))
json.dump(sorted(f'{x}_{y}' for x, y in cells), open(f'{OUT}/tiles/index.json', 'w'))
print('tiles', len(cells), sum(tot) // 1024, 'KB, largest', max(tot) // 1024, 'KB; buildings', sum(len(c['b']) for c in cells.values()), 'bus stops', sum(len(c['t']) // 2 for c in cells.values()))
