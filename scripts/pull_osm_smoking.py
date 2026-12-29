"""OpenStreetMap smoking areas, and eateries and hotels with a smoking corner in Singapore -> scripts/osm_smoking.json
usage: pull_osm_smoking.py [folder]   The folder keeps the server's answers (now.json, 2015.txt, ...), so a second run asks nothing again.
"y" is the year the information was added: for a smoking area its last edit, for the others the year before the first
1 January on which the place carried the tag (2014 = 2014 or earlier)."""
import json, math, os, sys, time, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); BOX = '1.15,103.59,1.48,104.1'; FIRST = 2015; THIS = time.gmtime().tm_year
KEEP = sys.argv[1] if len(sys.argv) > 1 else None
def ask(name, q):
    path = KEEP and os.path.join(KEEP, name)
    if path and os.path.exists(path): return open(path, encoding='utf-8').read()
    with urllib.request.urlopen('https://overpass-api.de/api/interpreter?data=' + urllib.parse.quote(q), timeout=120) as r: s = r.read().decode('utf-8')
    if path: open(path, 'w', encoding='utf-8').write(s)
    time.sleep(2); return s
# 'outside' and 'yes' only say that people smoke there, not that there is an approved corner, so they are left out.
TAG = 'smoking~"^(separated|isolated|dedicated)$"'
rows = json.loads(ask('now.json', f'[out:json][timeout:90][bbox:{BOX}];(nwr[amenity=smoking_area];nwr[{TAG}];);out center meta;'))['elements']
had = {}
for y in range(FIRST, THIS + 1):
    for i in ask(f'{y}.txt', f'[out:csv(::id;false)][timeout:60][date:"{y}-01-01T00:00:00Z"][bbox:{BOX}];nwr[{TAG}];out ids;').split(): had.setdefault(i, y - 1)
FOOD = ('restaurant', 'cafe', 'food_court', 'fast_food', 'bar', 'pub', 'biergarten', 'marketplace'); keep = []
for r in rows:
    g = r.get('tags', {}); p = r.get('center') or r; name = g.get('name:en') or g.get('name') or ''
    t = 'area' if g.get('amenity') == 'smoking_area' else 'hotel' if g.get('tourism') in ('hotel', 'hostel', 'resort') else 'eat' if g.get('amenity') in FOOD else None
    # north of the strait is Malaysia
    if not t or t != 'area' and not name or g.get('addr:country') == 'MY' or p['lat'] > 1.4745: continue
    keep.append({'id': 'm-' + {'node': '', 'way': 'w', 'relation': 'r'}[r['type']] + str(r['id']), 't': t, 'name': name, 'lat': round(p['lat'], 5), 'lng': round(p['lon'], 5),
                 'y': int(r['timestamp'][:4]) if t == 'area' else had.get(str(r['id']), THIS)})
# A hotel is often there twice, as a point and as a building.
gap = lambda a, b: math.hypot(a['lat'] - b['lat'], a['lng'] - b['lng']) * 111320
keep = [r for i, r in enumerate(keep) if not any(r['name'] and r['name'] == q['name'] and gap(r, q) < 150 for q in keep[:i])]
keep.sort(key=lambda r: r['id'])
open(f'{HERE}/osm_smoking.json', 'w', encoding='utf-8').write('[\n' + ',\n'.join(json.dumps(k, ensure_ascii=False) for k in keep) + '\n]\n'); print(len(keep), 'places')
