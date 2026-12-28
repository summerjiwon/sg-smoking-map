"""OpenStreetMap smoking areas and eateries with a smoking corner in Singapore -> scripts/osm_smoking.json. Needs: pip install pyarrow
Reads the tagged nodes of Daylight v1.58 (OpenStreetMap as of 2024, about 21 GB scanned, 6 minutes). Pass a day.jsonl file to skip the scan."""
import os, sys, json, time, threading, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__)); B = (103.59, 1.15, 104.10, 1.48)
def scan():
    import pyarrow.parquet as pq, pyarrow.fs as fs, pyarrow.compute as pc
    e = os.environ; s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', **({'proxy_options': e['HTTPS_PROXY']} if e.get('HTTPS_PROXY') else {}), **({'tls_ca_file_path': e['SSL_CERT_FILE']} if e.get('SSL_CERT_FILE') else {}))
    files = [f.path for f in s3.get_file_info(fs.FileSelector('daylight-openstreetmap/parquet/osm_features/release=v1.58/type=node', recursive=True)) if f.size]
    out, lock = [], threading.Lock()
    def job(p):
        f = pq.ParquetFile(s3.open_input_file(p), pre_buffer=True)
        for g in range(f.metadata.num_row_groups):
            for a in range(4):
                try: t = f.read_row_group(g, columns=['id', 'min_lon', 'min_lat', 'tags'], use_threads=False); break
                except OSError:
                    if a == 3: raise
                    time.sleep(2 * (a + 1))
            x, y = t['min_lon'], t['min_lat']
            rows = t.filter(pc.and_(pc.and_(pc.greater(y, B[1]), pc.less(y, B[3])), pc.and_(pc.greater(x, B[0]), pc.less(x, B[2])))).to_pylist(); del t
            with lock: out.extend({'id': r['id'], 'lat': r['min_lat'], 'lng': r['min_lon'], **dict(r['tags'])} for r in rows if any('smok' in k or 'smok' in str(v) for k, v in r['tags']))
    with cf.ThreadPoolExecutor(5) as ex: list(ex.map(job, files))
    return out
rows = [json.loads(l) for l in open(sys.argv[1])] if len(sys.argv) > 1 else scan()
# 'outside' and 'yes' say people smoke there, not that there is an approved smoking corner, so they are left out.
FOOD = ('restaurant', 'cafe', 'food_court', 'fast_food', 'bar', 'pub', 'biergarten'); keep = []
for r in rows:
    if r.get('addr:country') == 'MY': continue
    name = r.get('name:en') or r.get('name') or ''
    if r.get('amenity') == 'smoking_area': keep.append({'id': 'm-%d' % r['id'], 't': 'area', 'name': name, 'lat': round(r['lat'], 6), 'lng': round(r['lng'], 6)})
    elif r.get('amenity') in FOOD and r.get('smoking') in ('separated', 'isolated', 'dedicated') and name: keep.append({'id': 'm-%d' % r['id'], 't': 'eat', 'name': name, 'lat': round(r['lat'], 6), 'lng': round(r['lng'], 6)})
keep.sort(key=lambda r: r['id'])
open(f'{HERE}/osm_smoking.json', 'w').write('[\n' + ',\n'.join(json.dumps(k, ensure_ascii=False) for k in keep) + '\n]\n'); print(len(keep), 'places')
