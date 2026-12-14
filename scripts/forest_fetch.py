"""Public forest cadastre attributes from Geoportal (data.gov.lt/datasets/3777/).
Store a source cache outside the repository. Rasterisation happens in upgrade_v5.py."""
import requests,sys,json,concurrent.futures
from pathlib import Path
out=Path(sys.argv[1]);out.mkdir(exist_ok=True)
url='https://www.geoportal.lt/mapproxy/vmt_mkd/MapServer/1/query'
base=dict(f='json',where='H>0',geometry='23.75,53.879,24.21,54.151',geometryType='esriGeometryEnvelope',inSR=4326)
def get(params):
 for i in range(3):
  try:
   d=requests.get(url,params=params,timeout=60).json()
   if 'error' not in d:return d
  except Exception:pass
 raise RuntimeError(params)
ids=get({**base,'returnIdsOnly':'true'})['objectIds'];print('forest IDs',len(ids),flush=True)
def fetch(part):
 i,ids=part;path=out/f'forest-{i:03}.json'
 if path.exists():return len(json.loads(path.read_text())['features'])
 d=get(dict(f='geojson',objectIds=','.join(map(str,ids)),outFields='OBJECTID,VMR,H,AMZ',returnGeometry='true',outSR=4326,geometryPrecision=6))
 assert len(d['features'])==len(ids),(i,len(ids),len(d['features']))
 path.write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False))
 print(i,len(ids),flush=True);return len(ids)
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
 print('total',sum(pool.map(fetch,enumerate([ids[i:i+200] for i in range(0,len(ids),200)]))),flush=True)
