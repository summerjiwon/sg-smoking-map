"""Singapore extract of the Overture Maps release named in `rel`, one parquet per theme in the current folder.
Overture keeps only the latest releases: update `rel` from https://docs.overturemaps.org/release/latest/ first."""
import os, sys, re, urllib.request, urllib.parse, concurrent.futures as cf, pyarrow as pa, pyarrow.parquet as pq, pyarrow.fs as fs, pyarrow.compute as pc, time
rel='release/2026-12-16.0/'; host='https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/'
s3=fs.S3FileSystem(anonymous=True,region='us-west-2',**({'proxy_options':os.environ['HTTPS_PROXY']} if os.environ.get('HTTPS_PROXY') else {}),**({'tls_ca_file_path':os.environ['SSL_CERT_FILE']} if os.environ.get('SSL_CERT_FILE') else {}))
B=(103.59,1.15,104.10,1.48)
def files(t):
    out=[];tok=''
    while True:
        x=urllib.request.urlopen(host+'?list-type=2&prefix='+rel+t+'/'+tok).read().decode()
        out+=re.findall('<Key>([^<]*)',x)
        m=re.search('<NextContinuationToken>([^<]*)',x)
        if not m: return out
        tok='&continuation-token='+urllib.parse.quote(m[1],safe='')
def one(k,cols):
    for a in range(4):
        try:
            f=pq.ParquetFile(s3.open_input_file('overturemaps-us-west-2/'+k)); md=f.metadata
            idx={md.schema.column(i).path:i for i in range(md.num_columns)}
            keep=[]
            for g in range(md.num_row_groups):
                rg=md.row_group(g); st=lambda c:rg.column(idx['bbox.'+c]).statistics
                if st('xmin').min<=B[2] and st('xmax').max>=B[0] and st('ymin').min<=B[3] and st('ymax').max>=B[1]: keep.append(g)
            if not keep: return None
            t=f.read_row_groups(keep,columns=[c for c in cols if c in f.schema_arrow.names])
            b=t['bbox'].combine_chunks()
            m=pc.and_(pc.and_(pc.less_equal(b.field('xmin'),B[2]),pc.greater_equal(b.field('xmax'),B[0])),pc.and_(pc.less_equal(b.field('ymin'),B[3]),pc.greater_equal(b.field('ymax'),B[1])))
            return t.filter(m)
        except OSError as e: err=e; time.sleep(2*(a+1))
    raise err
common=['id','geometry','bbox','names','subtype','class']
T={'divarea':('theme=divisions/type=division_area',['id','geometry','bbox','names','subtype','class','country','is_land','is_territorial']),'segment':('theme=transportation/type=segment',common+['road_flags']),'infra':('theme=base/type=infrastructure',common+['source_tags']),'water':('theme=base/type=water',common),'landuse':('theme=base/type=land_use',common),'land':('theme=base/type=land',common),'building':('theme=buildings/type=building',common),'place':('theme=places/type=place',['id','geometry','bbox','names','basic_category','confidence','operating_status','sources','addresses'])}
for n in sys.argv[1:]:
    t,cols=T[n]; t0=time.time(); ks=files(t)
    with cf.ThreadPoolExecutor(12) as ex: r=[x for x in ex.map(lambda k:one(k,cols),ks) if x is not None and x.num_rows]
    tb=pa.concat_tables(r,promote_options='default'); pq.write_table(tb,n+'.parquet'); print(n,len(ks),tb.num_rows,round(time.time()-t0),'s',flush=True)
