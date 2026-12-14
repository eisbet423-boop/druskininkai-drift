"""Reproducibly download state open GRPK building parcels + LiDAR height statistics.
Source: State Data Agency, CC BY 4.0, GRPK Feb 2026; LiDAR 2019–2022.
"""
import json, concurrent.futures, urllib.request, urllib.parse, time, sys
from pathlib import Path
out=Path(sys.argv[1] if len(sys.argv)>1 else '../data');out.mkdir(exist_ok=True,parents=True)
base='https://services-eu1.arcgis.com/rHAjZpbf6qHK8UCL/arcgis/rest/services/p525_90_pastat/FeatureServer/0/query'
def get(**p):
 for retry in range(5):
  try:
   with urllib.request.urlopen(base+'?'+urllib.parse.urlencode(p),timeout=90) as r: v=json.load(r)
   if 'error' in v:raise RuntimeError(v['error'])
   return v
  except Exception as e:
   if retry==4:raise
   time.sleep(2**retry)
idsfile=out/'grpk-ids.json'
if not idsfile.exists():
 idsfile.write_text(json.dumps(get(f='json',geometry='23.725,53.865,24.235,54.165',geometryType='esriGeometryEnvelope',inSR=4326,spatialRel='esriSpatialRelIntersects',where='1=1',returnIdsOnly='true')))
ids=json.loads(idsfile.read_text())['objectIds']
fields='OBJECTID,TOP_ID,PASK,GKODAS,DtmZMedian,BhmMin,BhmMedian,BhmMax,BsmZPCT10,BsmZPCT25,BsmZPCT75,BsmZPCT90,BsmZIQR,CovRatio'
# Use modest request lengths and server pagination limits.
n=1000
def batch(i):
 p=out/f'grpk-part-{i:03}.json'
 if p.exists():
  try:
   v=json.loads(p.read_text())
   if len(v['features'])==len(ids[i*n:(i+1)*n]):return len(v['features'])
  except (ValueError, KeyError):pass
 v=get(f='geojson',geometry='23.725,53.865,24.235,54.165',geometryType='esriGeometryEnvelope',inSR=4326,spatialRel='esriSpatialRelIntersects',where='1=1',orderByFields='OBJECTID ASC',resultOffset=i*n,resultRecordCount=n,outFields=fields,returnGeometry='true',outSR=4326,geometryPrecision=7)
 if len(v['features'])!=len(ids[i*n:(i+1)*n]):raise RuntimeError((i,len(v['features'])))
 p.write_text(json.dumps(v,ensure_ascii=False,separators=(',',':')))
 print(i,len(v['features']),flush=True);return len(v['features'])
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
 print('Received',sum(pool.map(batch,range((len(ids)+n-1)//n))),'records',flush=True)
