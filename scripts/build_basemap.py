"""Overture parquet (scripts/pull_overture.py) and official data (data.gov.sg) -> docs/data/*.json
usage: build_basemap.py <parquet dir> <docs/data dir> [folder with already downloaded <dataset id>.geojson files]
Writes base.json, minor.json, places.json, bans.json, tiles/ (buildings, paths, covered walkways, bus stops, shops, station exits in 0.03 degree squares)
and adds public surface car parks from OpenStreetMap to spots.json. Run fetch_official.py first."""
import sys, os, re, json, math, shutil, collections, multiprocessing, unicodedata, urllib.request, shapely
from shapely import STRtree
from shapely.geometry import box, mapping, shape
from shapely.ops import linemerge, unary_union, substring
import pyarrow.parquet as pq
SRC, OUT = sys.argv[1:3]
HAWKERS, EXITS, TRAILS = 'd_4a086da0a5553be1d89383cd90d07ecd', 'd_b39d3a0871985372d7e1637193335da5', 'd_a69ef89737379f231d2ae93fd1c5707f'
LANES, STOPS, NATIONAL = 'd_fa71cc0c433275f4d2b0133358cc4fbf', 'd_3f172c6feb3f4f92a2f47d93eed2908a', 'd_29f066d67df3eae91df8a42f443863c8'
def gov(i):
    if len(sys.argv) > 3: return json.load(open(f'{sys.argv[3]}/{i}.geojson'))['features']
    url = json.load(urllib.request.urlopen(f'https://api-open.data.gov.sg/v1/public/api/datasets/{i}/poll-download'))['data']['url']
    return json.load(urllib.request.urlopen(url))['features']
VIEW = box(103.59, 1.15, 104.10, 1.48)
rd = lambda n, c: pq.read_table(f'{SRC}/{n}.parquet', columns=c).to_pylist()
G = lambda r: shapely.make_valid(shapely.from_wkb(r['geometry']))
# Some names were stored in the wrong text encoding: Libert\xe3\u2030 is Libert\xe9.
MEND = {'\xc3\u2030': '\xc9', '\xe3\u2030': '\xe9', '\xe3\u0153': '\xfc', '\xc2\xb0': '\xb0'}
def nm(r):
    n = ((dict((r['names'] or {}).get('common') or []).get('en')) or (r['names'] or {}).get('primary')) if r.get('names') else None
    for a, b in MEND.items(): n = n and n.replace(a, b)
    return n and re.sub('\xc2\u20ac.', '\u2013', n)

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

def part(r, g, flag):
    """The stretches of the line g that carry the flag, and the rest."""
    on = [f.get('between') or [0, 1] for f in r['road_flags'] or [] if flag in f['values']]
    if not on: return None, g
    cut = sorted({0, 1, *(x for b in on for x in b)}); has, rest = [], []
    for a, b in zip(cut, cut[1:]): (has if any(x <= a and b <= y for x, y in on) else rest).append(substring(g, a, b, normalized=True))
    return (unary_union(has) if has else None), (unary_union(rest) if rest else None)
groups = collections.defaultdict(list); paths = []; cover = []
MAJ = {'motorway': 1, 'trunk': 2, 'primary': 3, 'secondary': 4, 'tertiary': 5}
MIN = {'residential', 'unclassified', 'living_street', 'pedestrian'}
for r in rd('segment', ['geometry', 'subtype', 'class', 'names', 'road_flags']):
    c = r['class']; g = shapely.from_wkb(r['geometry'])
    if not near_sg.intersects(g): continue
    if r['subtype'] == 'rail' and c in ('subway', 'light_rail', 'monorail'): groups['rail', 0, None, 0].append(g)
    elif c in MAJ or c in MIN:
        # Leave out what is still being built. Tunnels are marked (u), so the close-up map can leave them out.
        _, g = part(r, g, 'is_under_construction'); under, g = part(r, g, 'is_tunnel') if g else (None, None)
        for q, u in ((under, 1), (g, 0)):
            if q: groups[('road', MAJ[c]) + (nm(r), u) if c in MAJ else ('minor', 6, nm(r), u)].append(q)
    elif c in ('service', 'footway', 'steps', 'path', 'cycleway'):
        fl = r['road_flags'] or []
        if any(v in ('is_under_construction', 'is_abandoned') for f in fl for v in f['values']): continue
        paths.append((c, g))
        # covered linkways, overhead bridges and underpasses: no smoking
        if c in ('footway', 'steps'):
            for f in fl:
                if {'is_covered', 'is_bridge', 'is_tunnel', 'is_indoor'} & set(f['values']): cover.append(substring(g, *f['between'], normalized=True) if f.get('between') else g)
minor = []
for (k, c, n, under), gs in groups.items():
    u = unary_union(gs); u = linemerge(u) if u.geom_type == 'MultiLineString' else u
    g = fix(u, 3e-5)
    if g is not None: (minor if k == 'minor' else base).append(feat(g, k=k, c=c, n=n, u=under))

places, seen, exits = [], set(), gov(EXITS); doors = shapely.MultiPoint([f['geometry']['coordinates'][:2] for f in exits])
for r in rd('infra', ['names', 'class', 'source_tags', 'geometry']):
    if r['class'] not in ('subway_station', 'railway_station') or not nm(r): continue
    t = dict(r['source_tags'] or []); n = nm(r).replace(' MRT station', '').replace(' MRT Station', '')
    refs = [x for x in t.get('ref', '').replace(',', ';').split(';') if x.strip()]
    # Jurong Region and Cross Island line stations are not open yet, and neither are those without an exit on the list of the Land Transport Authority
    if t.get('station') != 'subway' or 'construction' in t or not refs or all(x.strip()[:1] == 'J' or x.strip()[:2] == 'CR' for x in refs) or n in seen: continue
    p = G(r).centroid
    if not sg.contains(p) or p.distance(doors) > .003: continue
    seen.add(n); base.append(feat(p, k='mrt', n=n)); places.append([n, 'mrt', round(p.y, 5), round(p.x, 5)])
# Opened on 26 December 2026 and not on that list yet. The positions are from OneMap.
for n, la, ln in (('Bedok South', 1.31668, 103.94932), ('Sungei Bedok', 1.3204, 103.95719), ('Xilin', 1.32891, 103.96491)):
    if n not in seen: seen.add(n); base.append(feat(shapely.Point(ln, la), k='mrt', n=n)); places.append([n, 'mrt', la, ln])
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
# Food centres of the National Environment Agency. Many are listed by address with the usual name in brackets.
FOOD = {'Changi Village Blk 2 and 3': 'Changi Village Hawker Centre', 'Whampoa Drive Blk 91/92 (Whampoa Drive Makan Place/Whampoa Market)': 'Whampoa Market', 'Smith Street Blk 335 (Chinatown Complex Market)': 'Chinatown Complex Food Centre',
        'Old Airport Road Blk 51 (51 Old Airport Road Food Centre and Shopping Mall)': 'Old Airport Road Food Centre'}
def food(n):
    out, _, ins = n.rstrip(')').partition(' ('); at = re.match(r'(.*) (Blk .*)', out)
    return FOOD.get(n) or (ins.split('/')[0] if at and ins else f'{at[1]} {at[2]} Food Centre' if at else out)
for f in gov(HAWKERS):
    if f['properties']['STATUS'] == 'Under Construction': continue
    (x, y), n = f['geometry']['coordinates'][:2], food(f['properties']['NAME'])
    if n not in seen: seen.add(n); places.append([n, 'food', round(y, 5), round(x, 5)])
for r in rd('divarea', ['geometry', 'subtype', 'class', 'country', 'names']):
    if r['country'] == 'SG' and r['subtype'] == 'county': p = G(r).representative_point(); base.append(feat(p, k='area', n=nm(r))); places += [] if nm(r) in seen else [[nm(r), 'area', round(p.y, 5), round(p.x, 5)]]
save('base', base); save('minor', minor)
# Korean names for the places visitors look for most
ALIAS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'korean_names.json')))
raw = [(nm(r), shapely.from_wkb(r['geometry']), r['confidence'] or 0) for r in rd('place', ['names', 'confidence', 'geometry']) if r.get('names')]
idx = {}
for n, p, c in raw:
    if near_sg.contains(p) and c > idx.get(n, (None, 0))[1]: idx[n] = (p, c)
# The building of that name is a better position than the listed point: some points are kilometres off.
blds = []
for r in rd('building', ['geometry', 'names']):
    g = shapely.from_wkb(r['geometry'])
    if sg.intersects(g): blds.append((max(getattr(g, 'geoms', [g]), key=lambda q: q.area), nm(r)))
size = lambda i: blds[i][0].area * 1.236e10
for i in sorted(range(len(blds)), key=size):
    if blds[i][1] and size(i) > 300: idx[blds[i][1]] = (blds[i][0].representative_point(), 1)
for n, k, la, ln in places: idx[n] = (shapely.Point(ln, la), 1)
by = collections.defaultdict(list)
for p in places: by[p[0]].append(p)
for en, ko in ALIAS.items():
    if en not in idx: print('no place for', en); continue
    for p in by.get(en, []): p.append(ko)  # a station and a mall can share a name
    if en not in by: p = idx[en][0]; places.append([en, 'spot', round(p.y, 5), round(p.x, 5), ko])
SHOWN = {'Haji Lane Back Lane': 'Haji Lane', 'Boat Quay in Singapore': 'Boat Quay', 'Alliance Francaise de Singapour': 'Alliance Fran\xe7aise de Singapour'}
# A place's point is often on the street or at a bus stop. Move it into its own building, so the app can colour that building.
# The building must carry the same name, hold the point, or be the nameless one right beside it. Otherwise the point stays.
fold = lambda s: ''.join(c for c in unicodedata.normalize('NFKD', s or '') if not unicodedata.combining(c)).lower()
bt = STRtree([g for g, _ in blds]); plain = lambda s: re.sub(r'singapore|hotel|[^a-z0-9]', '', fold(s)); moved = collections.Counter(); own = set()
for p in places:
    if p[1] not in ('hotel', 'mall', 'spot', 'food'): continue
    pt, me = shapely.Point(p[3], p[2]), plain(p[0]); near = sorted((blds[i][0].distance(pt), i) for i in bt.query(pt.buffer(.0023), 'intersects'))
    exact = [i for d, i in near if len(me) > 3 and plain(blds[i][1]) == me]; part = [i for d, i in near if d < .001 and len(plain(blds[i][1])) > 5 and (plain(blds[i][1]) in me or me in plain(blds[i][1]))]
    # the largest one, as sheds and entrances often carry the name too
    same = sorted([i for i in exact if size(i) > 300] or part or exact, key=size, reverse=True)
    hit = same or [i for d, i in near if d == 0] or [i for d, i in near[:1] if d < .00025 and not blds[i][1]]
    moved['name' if same else 'inside' if hit else 'left'] += 1
    if hit: q = blds[hit[0]][0].representative_point(); p[2:4] = [round(q.y, 5), round(q.x, 5)]
    # The app writes the names of these places itself, in Korean too, so their building does not need a second label.
    if hit and (len(p) > 4 or p[1] in ('spot', 'food')): own.update([hit[0], *same])
    p[0] = SHOWN.get(p[0], p[0])
CODES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mrt_codes.json')))  # from the search of OneMap, without the lines that are still being built
for p in places:
    if p[1] == 'mrt': p += [''] * (5 - len(p)) + [CODES[p[0]]]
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
        # the ban also covers 5 m around a school
        g = fix(g.buffer(4.5e-5, quad_segs=2) if k == 'school' else g, 2e-5)
        if g is not None and polys(g) is not None: bans.append(feat(polys(g), k=k, n=nm(r)))
# Schools and hospitals without outlined grounds in the data: their buildings and 15 m around. Small ones, such as a kindergarten in a row of shops, have no grounds.
known = unary_union([shape(b['geometry']) for b in bans if b['properties']['k'] in ('school', 'hospital')] + [nparks, orchard]); shapely.prepare(known); more = {'school': [], 'hospital': []}
for r in rd('building', ['geometry', 'names', 'class', 'subtype']):
    n = {'Connexion': 'Farrer Park Hospital'}.get(nm(r), nm(r) or ''); g = shapely.from_wkb(r['geometry'])
    if not sg.intersects(g) or known.intersects(g) or re.search(r'\b(former|driving|riding|swim|boating|animal|veterinary|table-tennis|archery|roastery|dunearn university)\b', n, re.I): continue
    k = 'hospital' if r['class'] == 'hospital' or re.search(r'\b(hospital|medicity)\b', n, re.I) else 'school' if r['class'] in ('school', 'college', 'university', 'kindergarten') or re.search(r'\b(school|college|polytechnic|university|madrasah|kindergarten|nafa|academy of fine arts)\b', n, re.I) else None
    if k: more[k].append((g, n))
for k, l in more.items():
    u = unary_union([g.buffer(1.35e-4, quad_segs=3) for g, _ in l]).buffer(1.8e-4, quad_segs=2).buffer(-1.8e-4, quad_segs=2)
    for q in getattr(u, 'geoms', [u]):
        own_ = [(g, n) for g, n in l if q.intersects(g)]
        if sum(g.area for g, _ in own_) * 1.236e10 > 600: bans.append(feat(fix(q, 2e-5), k=k, n=max(own_, key=lambda x: (bool(x[1]), x[0].area))[1] or None))
for r in rd('landuse', ['geometry', 'names']):
    if nm(r) == 'University Town': bans.append(feat(fix(polys(G(r)).buffer(4.5e-5, quad_segs=2), 2e-5), k='school', n='NUS University Town'))
# Parks on the official map of Singapore that are still missing. It also counts all of Pulau Ubin as one.
national = [(x['properties']['FOLDERPATH'][7:], (x['properties'].get('NAME') or '').strip(), shapely.make_valid(shapely.force_2d(shape(x['geometry'])))) for x in gov(NATIONAL) if x['geometry']]
have = unary_union([nparks] + [shapely.make_valid(shape(b['geometry'])) for b in bans if b['properties']['k'] in ('park', 'water')])
for k, n, g in national:
    if k == 'Parks_NaturalReserve' and g.area * 1.236e10 < 1e6 and n not in ('OPEN SPACE', 'CHANGI POINT FERRY TERMINAL') and sg.intersects(g) and g.difference(have).area > .4 * g.area: bans.append(feat(fix(polys(g), 2e-5), k='park', n=n.title()))
# Park connectors and the round-island route, from the National Parks Board: the paths between the parks are smoke-free too.
green = unary_union([nparks] + [shapely.make_valid(shape(b['geometry'])) for b in bans if b['properties']['k'] == 'park']).buffer(2e-5); shapely.prepare(green); trail = collections.defaultdict(list)
for f in gov(TRAILS): trail[re.sub(r'\s+', ' ', f['properties']['PARK']).strip()].append(shape(f['geometry']))
for n, gs in sorted(trail.items()):
    g = unary_union(gs).difference(green); g = linemerge(g) if g.geom_type == 'MultiLineString' else g
    g = fix(unary_union([q for q in getattr(g, 'geoms', [g]) if q.length > 1e-4]), 1.5e-5)
    if g is not None: bans.append(feat(g, k='pcn', n=n))
# The ten smoke-free beaches: three on Sentosa, the others belong to a park. Their edges at low tide are not in the data, so the shape is a little too small.
sand = [(polys(G(r)), nm(r) or '') for r in rd('land', ['geometry', 'class', 'names']) if r['class'] == 'beach' and polys(G(r)) is not None]
known = unary_union([green.buffer(6e-4)] + [g.buffer(3e-3) for g, n in sand if re.match('(Siloso|Palawan|Tanjong) Beach', n)]).difference(unary_union([box(103.94, 1.397, 104.02, 1.44), box(103.6, 1.1, 104.1, 1.237)])); shapely.prepare(known)  # not Pulau Ubin and the southern islands
bans += [feat(fix(g, 1e-5), k='beach', n=n) for g, n in sand if sg.buffer(1e-3).intersects(g) and known.intersects(g) and green.intersection(g).area < .9 * g.area]
# Rivers and canals on the ABC Waters list that no park or park connector covers
MORE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'abc_waters.json')))
for n, l in MORE['sites']: bans.append(feat(fix(shapely.LineString(l).buffer(1.3e-4, quad_segs=2), 1e-5), k='water', n=n))
for n, k, l in MORE['shapes']: bans.append(feat(shapely.make_valid(shapely.Polygon(l)), k=k, n=n))
# Bus interchanges, and the ferry terminals that NEA names
for r in rd('infra', ['geometry', 'class', 'names']):
    g = polys(G(r)) if r['class'] in ('bus_station', 'ferry_terminal') else None
    if g is None or not sg.intersects(g) or g.area * 1.236e10 < 800 or r['class'] == 'ferry_terminal' and not re.search('West Coast|Cruise Centre|Tanah Merah|Changi|Pasir Panjang', nm(r) or ''): continue
    bans.append(feat(fix(g, 1e-5), k='term', n=nm(r)))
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
banned = unary_union([nparks, orchard] + [shapely.make_valid(shape(b['geometry'])) for b in bans if b['properties']['k'] != 'pcn']); shapely.prepare(banned)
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
# {"b": [[name or 0, outer ring, holes...]], "s": service roads, "p": paths, "c": covered walkways and bridges, "t": bus stops [[x, y, stop code, name, bus numbers, and x, y of the second place if the sources disagree]],
#  "m": convenience stores and supermarkets [[chain, x, y]], "x": station exits [[letter, x, y]], "y": the yellow ground, where smoking in the open is generally allowed [[outer ring, holes...]]}
S, X0, Y0 = .03, 103.59, 1.15
cell = lambda x, y: (math.floor((x - X0) / S), math.floor((y - Y0) / S)); cells = collections.defaultdict(lambda: {k: [] for k in 'bspctmxy'})
def enc(cs, k):
    ox, oy, out, px, py = round((X0 + k[0] * S) * 1e5), round((Y0 + k[1] * S) * 1e5), [], 0, 0
    for c in cs:
        x, y = round(c[0] * 1e5) - ox, round(c[1] * 1e5) - oy
        if out and (x, y) == (px, py): continue
        out += [x - px, y - py]; px, py = x, y
    return out
# One label for each group of buildings with the same name: on the largest of them. No labels that a visitor could not read.
LATIN = {'\u5c0f\u5370\u5ea6\u62f1\u5eca': 'Little India Arcade', '\u8d22\u52a1\u5927\u53a6': 'The Treasury'}
sign, group = {}, collections.defaultdict(list)
for i, (g, n) in enumerate(blds):
    if n and i not in own and re.search('[A-Za-z0-9]', LATIN.get(n, n)) and not re.search('site office', n, re.I): group[fold(LATIN.get(n, n))].append(i)
mine = collections.defaultdict(list)
for i in own: mine[fold(blds[i][1])].append(blds[i][0].centroid)
for n, ids in group.items():
    kept = list(mine[n])
    for i in sorted(ids, key=size, reverse=True):
        c = blds[i][0].centroid
        if all(c.distance(q) > (.004 if len(n) > 9 else .0015) for q in kept): kept.append(c); sign[i] = re.sub(r"(['\u2019])S\b", r'\1s', LATIN.get(blds[i][1], blds[i][1]))
print('building labels', len(sign), 'left out as repeats', sum(map(len, group.values())) - len(sign), 'written by the app', len(own))
i = -1
for r in rd('building', ['geometry']):
    g = shapely.from_wkb(r['geometry'])
    if not sg.intersects(g): continue
    i += 1; g2 = polys(shapely.make_valid(g)).simplify(1.2e-5); k = cell(g.centroid.x, g.centroid.y)
    for q in getattr(g2, 'geoms', [g2]):
        if q.area < 2e-9: continue
        cells[k]['b'].append([sign.get(i, 0) if q is max(getattr(g2, 'geoms', [g2]), key=lambda z: z.area) else 0] + [e for e in (enc(ring.coords, k) for ring in [q.exterior, *q.interiors]) if len(e) >= 8])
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
M = 1 / 111000  # one metre
# Bus stops: the place from the official list, the name and the buses from OpenStreetMap. Stops without a code are private ones.
# OneMap draws the stops where the official list has them. Where OpenStreetMap has one more than 8 m away, that place is kept as well, only to keep smokers away from it.
stops, known, private = [], {}, []
for r in rd('infra', ['class', 'geometry', 'names', 'source_tags']):
    if r['class'] == 'bus_stop':
        t = dict(r['source_tags'] or []); nos = [n for n in re.split(r'[;,\s]+', t.get('route_ref', '')) if n]; old = known.get(t.get('ref'), ('', []))
        if t.get('ref'): known[t['ref']] = (nm(r) or old[0], list({*old[1], *nos}), G(r).centroid)
        else: private.append((G(r).centroid, '', nm(r) or '', nos, None))
for f in gov(STOPS):
    c = f['properties']['BUS_STOP_NUM']; p = shapely.Point(f['geometry']['coordinates'][:2]); n, nos, q = known.get(c, ('', [], p)); stops.append((p, c, n, nos, q if 8 * M < p.distance(q) < 150 * M else None))
lta = shapely.MultiPoint([p for p, *_ in stops]); stops = [s for s in stops + [s for s in private if s[0].distance(lta) > 1.5e-4] if sg.contains(s[0])]
for p, c, n, nos, q in stops:
    k = cell(p.x, p.y); cells[k]['t'].append([round((p.x - X0 - k[0] * S) * 1e5), round((p.y - Y0 - k[1] * S) * 1e5), c, n, ','.join(sorted(nos, key=lambda n: (int(re.sub(r'\D', '', n) or 0), n))), *([round((q.x - X0 - k[0] * S) * 1e5), round((q.y - Y0 - k[1] * S) * 1e5)] if q else [])])
for f in exits:
    (x, y), k = f['geometry']['coordinates'][:2], None; k = cell(x, y)
    cells[k]['x'].append([re.sub(r'^Exit\s*', '', f['properties']['EXIT_CODE'], flags=re.I), round((x - X0 - k[0] * S) * 1e5), round((y - Y0 - k[1] * S) * 1e5)])
# No "generally allowed" colour on building sites, barracks, golf courses, sports pitches, temple grounds and beaches, within 5 m of pools and 12 m of rivers and canals,
# and on the smaller islands: Jurong Island and Tekong are closed, and the rules for the others are not clear.
main = unary_union([p for p in sg.geoms if p.area > .03 or p.contains(shapely.Point(103.8303, 1.2494))])
SHUT = {'construction', 'brownfield', 'military', 'base', 'airfield', 'danger_area', 'training_area', 'range', 'obstacle_course', 'golf_course', 'driving_range', 'railway', 'zoo', 'theme_park', 'water_park', 'landfill', 'quarry', 'works', 'farmyard', 'farmland',
        'plant_nursery', 'aquaculture', 'animal_keeping', 'greenhouse_horticulture', 'allotments', 'cemetery', 'grave_yard', 'religious', 'pitch', 'track', 'recreation_ground', 'camp_site', 'garden'}
shut = [polys(G(r)) for r in rd('landuse', ['geometry', 'class']) if r['class'] in SHUT] + [polys(G(r)).buffer(4.5e-5, quad_segs=2) for r in rd('water', ['geometry', 'class']) if r['class'] == 'swimming_pool' and polys(G(r)) is not None]
shut += [g for g, _ in sand] + [polys(G(r)).buffer(1.1e-4, quad_segs=2) for r in rd('water', ['geometry', 'class']) if r['class'] in ('river', 'canal', 'water', 'stream', 'reservoir') and polys(G(r)) is not None]
shut += [polys(G(r)) for r in rd('infra', ['geometry', 'class']) if r['class'] in ('ferry_terminal', 'airport', 'international_airport', 'military_airport', 'regional_airport', 'heliport', 'runway', 'apron', 'taxiway')]
# small gaps between no-smoking areas
shut += [shapely.Polygon(h) for p in getattr(banned.buffer(4e-5), 'geoms', [banned.buffer(4e-5)]) for h in p.interiors if shapely.Polygon(h).area < 2.5e-7]
# Also none on parks, woods and water, in no-smoking areas, 5 m (6 m here, because the shapes are rounded afterwards) around buildings and station exits, 10 m around the point of a bus stop (its shelter is about 10 m long), under covered walkways, on park connectors and on the roads themselves.
WIDE = {1: 15, 2: 13, 3: 13, 4: 10, 5: 9, 6: 6.5}  # metres
shut += [shapely.make_valid(shape(f['geometry'])) for f in base if f['properties']['k'] in ('park', 'wood', 'water')] + [shapely.make_valid(shape(f['geometry'])) for f in off + bans if f['properties']['k'] != 'pcn']
shut += [shape(f['geometry']).buffer(3 * M, quad_segs=2) for f in bans if f['properties']['k'] == 'pcn'] + [g.buffer(2.5 * M, cap_style='flat') for g in cover]
shut += [g.buffer(2 * M, quad_segs=2) for k, _, g in national if k in ('Hydrographic', 'Airport_Runway')] + [g for k, _, g in national if k == 'Parks_NaturalReserve' and g.area * 1.236e10 < 1e6]
shut += [p.buffer(10 * M, quad_segs=2) for s in stops for p in (s[0], s[4]) if p] + [p.buffer(6 * M, quad_segs=2) for p in doors.geoms] + [g.buffer(6 * M, quad_segs=2) for g, _ in blds]
# The road surface: the official lane markings, and the roads of the map for streets without any. Markings in tunnels do not count.
streets = [(q, f['properties']) for f in base + minor if f['properties']['k'] in ('road', 'minor') for g in [shape(f['geometry'])] for q in getattr(g, 'geoms', [g])]
marks = shapely.simplify(shapely.get_parts([shape(f['geometry']) for f in gov(LANES) if f['geometry']]), 4e-6); marks = marks[shapely.get_type_id(marks) == 1]
beside = lambda under: set(STRtree([g for g, p in streets if bool(p.get('u')) == under]).query(shapely.line_interpolate_point(marks, .5, normalized=True), 'dwithin', 9e-5)[0].tolist())
hidden = beside(True) - beside(False); print('lane markings', len(marks), 'in tunnels', len(hidden))
lane = [g.buffer(WIDE[p['c']] / 2 * M, quad_segs=2) for g, p in streets if not p.get('u')] + list(shapely.buffer(marks[[i for i in range(len(marks)) if i not in hidden]], 1.8 * M, quad_segs=1, cap_style='square'))
shut = [g for g in shut if g is not None and g.area > 4e-9 and sg.intersects(g)]; st = STRtree(shut); lt = STRtree(lane)
def yellow(xy):
    x, y = xy; b = box(X0 + x * S, Y0 + y * S, X0 + (x + 1) * S, Y0 + (y + 1) * S); wide = b.buffer(3e-4); land = main.intersection(b)
    if land.is_empty: return xy, []
    # strips up to 14 m wide between roads are road too, like the middle between the two directions
    road = unary_union([lane[i] for i in lt.query(wide, 'intersects')]).buffer(7 * M, quad_segs=2).buffer(-7 * M, quad_segs=2)
    u = land.difference(unary_union([shapely.make_valid(shut[i].intersection(wide)) for i in st.query(b, 'intersects')] + [road]))
    # nothing narrower than 2 m
    u = fix(u.buffer(-1 * M).buffer(1 * M, quad_segs=1), 1.2e-5)
    return xy, [[e for e in (enc(ring.coords, xy) for ring in [q.exterior, *q.interiors]) if len(e) >= 8] for q in getattr(u, 'geoms', [u]) if q.geom_type == 'Polygon' and q.area * 1.236e10 > 20] if u is not None else []
for k in [k for k, c in cells.items() if not any(c.values())]: del cells[k]
with multiprocessing.get_context('fork').Pool() as pool:
    for k, v in pool.imap_unordered(yellow, sorted(cells, key=lambda k: -len(cells[k]['b']))): cells[k]['y'] = v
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
print('tiles', len(cells), sum(tot) // 1024, 'KB, largest', max(tot) // 1024, 'KB; buildings', sum(len(c['b']) for c in cells.values()), 'bus stops', sum(len(c['t']) for c in cells.values()))
